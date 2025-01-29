const { S3Client, PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const multer = require('multer');
const multerS3 = require('multer-s3');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const heicConvert = require('heic-convert');
const sharp = require('sharp');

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
    const jpegBuffer = await heicConvert({
      buffer: buffer,
      format: 'JPEG',
      quality: 0.9
    });
    return jpegBuffer;
  } catch (error) {
    console.error('Error converting HEIC to JPEG:', error);
    throw error;
  }
}

// Function to process image before upload
async function processImage(buffer, mimetype) {
  try {
    // If it's a HEIC image, convert it to JPEG first
    if (mimetype === 'image/heic' || mimetype === 'image/heif') {
      buffer = await convertHeicToJpeg(buffer);
    }

    // Optimize the image using sharp
    const processedBuffer = await sharp(buffer)
      .resize(2000, 2000, { // Max dimensions
        fit: 'inside',
        withoutEnlargement: true
      })
      .jpeg({ quality: 85 }) // Convert to JPEG with good quality
      .toBuffer();

    return processedBuffer;
  } catch (error) {
    console.error('Error processing image:', error);
    throw error;
  }
}

// Local storage configuration for development
const localStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '.jpg'); // Always save as jpg
  }
});

// Configure multer based on environment
const storage = process.env.NODE_ENV === 'production' 
  ? multerS3({
      s3: s3Client,
      bucket: process.env.AWS_BUCKET_NAME || 'sublease-image',
      contentType: multerS3.AUTO_CONTENT_TYPE,
      metadata: function (req, file, cb) {
        cb(null, { fieldName: file.fieldname });
      },
      key: function (req, file, cb) {
        const key = `${uuidv4()}.jpg`; // Always use .jpg extension
        cb(null, key);
      }
    })
  : localStorage;

// Configure multer with appropriate storage
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // Increased to 10MB to handle HEIC files
    files: 8 // Maximum 8 files
  },
  fileFilter: async (req, file, cb) => {
    const allowedMimeTypes = [
      'image/jpeg',
      'image/png',
      'image/heic',
      'image/heif',
      'image/jpg'
    ];
    
    if (allowedMimeTypes.includes(file.mimetype)) {
      try {
        // Process the file before it reaches storage
        if (file.buffer) {
          const processedBuffer = await processImage(file.buffer, file.mimetype);
          file.buffer = processedBuffer;
        }
        cb(null, true);
      } catch (error) {
        cb(new Error('Error processing image: ' + error.message));
      }
    } else {
      cb(new Error('Only JPEG, PNG, and HEIC images are allowed'));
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