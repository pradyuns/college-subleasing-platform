const { S3Client, PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const multer = require('multer');
const multerS3 = require('multer-s3');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const sharp = require('sharp');
const heicConvert = require('heic-convert');

// Initialize S3 client
const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// Memory storage for temporary file handling
const memoryStorage = multer.memoryStorage();

// Configure multer with memory storage first
const uploadMiddleware = multer({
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

// Function to convert HEIC to JPEG
async function convertHeicToJpeg(buffer) {
  try {
    console.log('Converting HEIC to JPEG...', { bufferSize: buffer.length });
    const jpegBuffer = await heicConvert({
      buffer: buffer,
      format: 'JPEG',
      quality: 0.85
    });
    console.log('HEIC conversion successful', { outputSize: jpegBuffer.length });
    return jpegBuffer;
  } catch (error) {
    console.error('Error converting HEIC to JPEG:', {
      error: error.message,
      stack: error.stack,
      bufferSize: buffer.length
    });
    throw new Error(`HEIC conversion failed: ${error.message}`);
  }
}

// Function to process images
async function processImage(buffer, mimetype, originalName) {
  try {
    console.log('Processing image:', { 
      originalName, 
      mimetype, 
      bufferSize: buffer.length,
      isHeic: mimetype.includes('heic') || mimetype.includes('heif') || originalName.toLowerCase().endsWith('.heic') || originalName.toLowerCase().endsWith('.heif')
    });
    
    let processedBuffer;
    
    // Handle HEIC/HEIF images
    if (mimetype.includes('heic') || mimetype.includes('heif') || 
        originalName.toLowerCase().endsWith('.heic') || originalName.toLowerCase().endsWith('.heif')) {
      console.log('Converting HEIC/HEIF image to JPEG:', originalName);
      processedBuffer = await convertHeicToJpeg(buffer);
      mimetype = 'image/jpeg';
    } else {
      // Process other image types with sharp
      console.log('Processing with Sharp:', {
        originalName,
        originalSize: buffer.length,
        mimetype
      });
      
      processedBuffer = await sharp(buffer)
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
    }

    console.log('Image processing complete:', {
      originalName,
      originalSize: buffer.length,
      processedSize: processedBuffer.length,
      finalMimeType: mimetype,
      compressionRatio: (processedBuffer.length / buffer.length * 100).toFixed(2) + '%'
    });

    return { buffer: processedBuffer, mimetype };
  } catch (error) {
    console.error('Error processing image:', {
      error: error.message,
      stack: error.stack,
      originalName,
      mimetype,
      bufferSize: buffer.length,
      errorName: error.name,
      errorCode: error.code,
      errorType: error.type
    });
    throw new Error(`Image processing failed for ${originalName}: ${error.message}`);
  }
}

// Function to upload file to S3
async function uploadToS3(file) {
  try {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    
    // Process the image before uploading
    const processed = await processImage(file.buffer, file.mimetype, file.originalname);
    
    // Always use .jpg extension since we're converting everything to JPEG
    const key = `${uniqueSuffix}.jpg`;

    const command = new PutObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: key,
      Body: processed.buffer,
      ContentType: processed.mimetype,
      CacheControl: 'public, max-age=31536000', // Cache for 1 year
    });

    await s3Client.send(command);
    const url = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
    
    console.log('Successfully uploaded to S3:', {
      originalName: file.originalname,
      key,
      url,
      size: processed.buffer.length
    });
    
    return url;
  } catch (error) {
    console.error('Error uploading to S3:', {
      filename: file.originalname,
      error: error.message,
      stack: error.stack
    });
    throw error;
  }
}

// Middleware to handle file upload and S3 storage
const processAndUpload = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return next();
    }

    console.log(`Processing ${req.files.length} files for upload...`);
    const uploadPromises = req.files.map(file => uploadToS3(file));
    const locations = await Promise.all(uploadPromises);
    
    // Add the S3 URLs to the request object
    req.fileLocations = locations;
    console.log('All files processed and uploaded successfully:', locations);
    next();
  } catch (error) {
    console.error('Error in processAndUpload:', error);
    return res.status(500).json({
      message: 'Error processing images',
      error: error.message
    });
  }
};

// Combined upload middleware
const upload = {
  array: (fieldName, maxCount) => {
    return [
      uploadMiddleware.array(fieldName, maxCount),
      processAndUpload
    ];
  },
  single: (fieldName) => {
    return [
      uploadMiddleware.single(fieldName),
      processAndUpload
    ];
  }
};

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