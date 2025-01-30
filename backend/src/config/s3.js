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

// Function to process image (handles all image types including HEIC)
async function processImage(buffer, originalName) {
  try {
    console.log('Processing image:', { originalName, bufferSize: buffer.length });

    // Use sharp to process the image
    const processedBuffer = await sharp(buffer, { failOn: 'none' })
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

// Memory storage for temporary file handling
const memoryStorage = multer.memoryStorage();

// Configure multer with memory storage
const upload = multer({
  storage: memoryStorage,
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
}).array('images', 8);

// Middleware to process and upload images to S3
const processAndUpload = async (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    return next();
  }

  try {
    const uploadPromises = req.files.map(async (file) => {
      const processedBuffer = await processImage(file.buffer, file.originalname);
      const key = `${uuidv4()}.jpg`;
      
      const command = new PutObjectCommand({
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: key,
        Body: processedBuffer,
        ContentType: 'image/jpeg',
      });

      await s3Client.send(command);
      return `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
    });

    const imageUrls = await Promise.all(uploadPromises);
    req.processedImages = imageUrls;
    next();
  } catch (error) {
    console.error('Error in processAndUpload:', error);
    next(error);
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
  processAndUpload,
  deleteFromS3,
  generatePresignedUrl,
  s3Client
};