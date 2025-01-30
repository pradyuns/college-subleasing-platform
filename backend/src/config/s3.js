const { S3Client, PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const multer = require('multer');
const multerS3 = require('multer-s3');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const sharp = require('sharp');

// Initialize S3 client
const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// Function to process non-HEIC images
async function processImage(buffer, mimetype, originalName) {
  try {
    // If it's a HEIC/HEIF image, return the original buffer
    if (mimetype === 'image/heic' || mimetype === 'image/heif') {
      console.log('HEIC/HEIF image detected, skipping processing:', originalName);
      return buffer;
    }

    console.log('Processing image:', { originalName, bufferSize: buffer.length });

    // Process non-HEIC images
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
        chromaSubsampling: '4:4:4'
      })
      .toBuffer();

    console.log('Image processing complete:', {
      originalName,
      originalSize: buffer.length,
      processedSize: processedBuffer.length,
      compressionRatio: (processedBuffer.length / buffer.length * 100).toFixed(2) + '%'
    });

    return processedBuffer;
  } catch (error) {
    console.error('Error processing image:', {
      error: error.message,
      stack: error.stack,
      originalName
    });
    throw new Error(`Image processing failed: ${error.message}`);
  }
}

// Configure multer with S3 storage
const upload = multer({
  storage: multerS3({
    s3: s3Client,
    bucket: process.env.AWS_BUCKET_NAME,
    contentType: multerS3.AUTO_CONTENT_TYPE,
    key: function (req, file, cb) {
      const ext = file.mimetype === 'image/heic' || file.mimetype === 'image/heif' 
        ? '.heic' 
        : '.jpg';
      const key = `${uuidv4()}${ext}`;
      cb(null, key);
    },
    shouldTransform: function(req, file, cb) {
      // Only transform non-HEIC images
      cb(null, file.mimetype !== 'image/heic' && file.mimetype !== 'image/heif');
    },
    transforms: [{
      id: 'original',
      transform: function(req, file, cb) {
        cb(null, sharp()
          .resize(2000, 2000, {
            fit: 'inside',
            withoutEnlargement: true
          })
          .jpeg({
            quality: 85,
            progressive: true
          }));
      }
    }]
  }),
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB limit
    files: 8
  },
  fileFilter: (req, file, cb) => {
    const allowedMimeTypes = [
      'image/jpeg',
      'image/png',
      'image/heic',
      'image/heif',
      'image/jpg',
      'image/webp'
    ];
    
    console.log('Received file:', {
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size
    });
    
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      console.warn('Invalid file type rejected:', {
        mimetype: file.mimetype,
        originalname: file.originalname
      });
      cb(new Error(`Only JPEG, PNG, HEIC, HEIF, and WebP images are allowed. Received: ${file.mimetype}`));
    }
  }
});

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
  deleteFromS3,
  generatePresignedUrl,
  s3Client
};