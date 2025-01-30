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
    acl: 'public-read',
    contentType: multerS3.AUTO_CONTENT_TYPE,
    metadata: function (req, file, cb) {
      cb(null, { fieldName: file.fieldname });
    },
    key: function (req, file, cb) {
      // Generate unique filename
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
      cb(null, `${uniqueSuffix}${ext}`);
    }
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
      size: file.size,
      fieldname: file.fieldname
    });
    
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      const error = new Error(`Only JPEG, PNG, HEIC, HEIF, and WebP images are allowed. Received: ${file.mimetype}`);
      console.warn('Invalid file type rejected:', {
        mimetype: file.mimetype,
        originalname: file.originalname,
        error: error.message
      });
      cb(error);
    }
  }
});

const deleteFromS3 = async (key) => {
  try {
    const command = new DeleteObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: key,
    });

    await s3Client.send(command);
    console.log('Successfully deleted file from S3:', key);
  } catch (error) {
    console.error('Error deleting file from S3:', {
      key,
      error: error.message,
      stack: error.stack
    });
    throw error;
  }
};

const generatePresignedUrl = async (key, expiresIn = 3600) => {
  try {
    const command = new PutObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: key,
    });

    return await getSignedUrl(s3Client, command, { expiresIn });
  } catch (error) {
    console.error('Error generating presigned URL:', {
      key,
      error: error.message,
      stack: error.stack
    });
    throw error;
  }
};

module.exports = {
  upload,
  deleteFromS3,
  generatePresignedUrl,
  s3Client
};