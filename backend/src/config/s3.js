const { S3Client, PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const multer = require('multer');
const multerS3 = require('multer-s3');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const sharp = require('sharp');
const fs = require('fs');

// Initialize S3 client
const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// Function to convert HEIC to JPEG
async function convertHeicToJpeg(buffer) {
  try {
    console.log('Converting HEIC/HEIF to JPEG using Sharp...');
    const processedBuffer = await sharp(buffer, { failOn: 'none' })
      .rotate() // Auto-rotate based on EXIF data
      .jpeg({
        quality: 90,
        progressive: true,
        chromaSubsampling: '4:4:4' // Better quality
      })
      .toBuffer();
    console.log('HEIC/HEIF conversion successful');
    return processedBuffer;
  } catch (error) {
    console.error('Error converting HEIC to JPEG:', {
      error: error.message,
      stack: error.stack
    });
    throw new Error(`HEIC conversion failed: ${error.message}`);
  }
}

// Function to process image before upload
async function processImage(buffer, mimetype) {
  try {
    console.log('Processing image:', { mimetype, bufferSize: buffer.length });
    
    // If it's a HEIC/HEIF image, convert it to JPEG first
    if (mimetype === 'image/heic' || mimetype === 'image/heif') {
      console.log('Detected HEIC/HEIF image, converting...');
      buffer = await convertHeicToJpeg(buffer);
    }

    // Optimize the image using sharp
    console.log('Optimizing image with sharp...');
    const processedBuffer = await sharp(buffer)
      .rotate() // Auto-rotate based on EXIF data
      .resize(2000, 2000, {
        fit: 'inside',
        withoutEnlargement: true,
        position: 'centre'
      })
      .jpeg({
        quality: 85,
        progressive: true,
        force: false, // Don't force JPEG if input is PNG
        chromaSubsampling: '4:4:4' // Better quality
      })
      .toBuffer();

    console.log('Image processing complete:', {
      originalSize: buffer.length,
      processedSize: processedBuffer.length,
      compressionRatio: (processedBuffer.length / buffer.length * 100).toFixed(2) + '%'
    });

    return processedBuffer;
  } catch (error) {
    console.error('Error processing image:', {
      error: error.message,
      stack: error.stack,
      mimetype
    });
    throw new Error(`Image processing failed: ${error.message}`);
  }
}

// Configure multer to always use S3
const storage = multerS3({
  s3: s3Client,
  bucket: process.env.AWS_BUCKET_NAME || 'sublease-image',
  contentType: multerS3.AUTO_CONTENT_TYPE,
  metadata: function (req, file, cb) {
    cb(null, { fieldName: file.fieldname });
  },
  key: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}${ext}`);
  },
  shouldTransform: true,
  transforms: [{
    id: 'original',
    key: function(req, file, cb) {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, `${uniqueSuffix}.jpg`);
    },
    transform: function(req, file, cb) {
      cb(null, sharp()
        .rotate()
        .resize(2000, 2000, {
          fit: 'inside',
          withoutEnlargement: true
        })
        .jpeg({
          quality: 85,
          progressive: true,
          chromaSubsampling: '4:4:4'
        }));
    }
  }]
});

// Configure multer with S3 storage
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB limit
    files: 8
  },
  fileFilter: async (req, file, cb) => {
    const allowedMimeTypes = [
      'image/jpeg',
      'image/png',
      'image/heic',
      'image/heif',
      'image/jpg',
      'image/webp'
    ];
    
    console.log('Received file for upload:', {
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      fieldname: file.fieldname
    });
    
    if (allowedMimeTypes.includes(file.mimetype)) {
      try {
        if (file.mimetype === 'image/heic' || file.mimetype === 'image/heif') {
          console.log('Converting HEIC/HEIF to JPEG before upload...');
          const buffer = await convertHeicToJpeg(file.buffer);
          file.buffer = buffer;
          file.mimetype = 'image/jpeg';
        }
        cb(null, true);
      } catch (error) {
        console.error('File processing error:', {
          error: error.message,
          stack: error.stack,
          file: file.originalname
        });
        cb(new Error(`Image processing failed: ${error.message}`));
      }
    } else {
      console.warn('Invalid file type rejected:', {
        mimetype: file.mimetype,
        originalname: file.originalname
      });
      cb(new Error(`Only JPEG, PNG, HEIC, HEIF, and WebP images are allowed. Received: ${file.mimetype}`));
    }
  }
});

const uploadToS3 = async (file, key) => {
  try {
    // Process the image before uploading to S3
    const processedBuffer = await processImage(file.buffer, file.mimetype);
    
    const command = new PutObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: key,
      Body: processedBuffer,
      ContentType: 'image/jpeg', // Always set as JPEG
    });

    await s3Client.send(command);
    return `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
  } catch (error) {
    console.error('Error uploading to S3:', error);
    throw error;
  }
};

const deleteFromS3 = async (key) => {
  const command = new DeleteObjectCommand({
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: key,
  });

  await s3Client.send(command);
};

const generatePresignedUrl = async (key, expiresIn = 3600) => {
  const command = new PutObjectCommand({
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: key,
  });

  return getSignedUrl(s3Client, command, { expiresIn });
};

module.exports = {
  upload,
  uploadToS3,
  deleteFromS3,
  generatePresignedUrl,
  s3Client
};