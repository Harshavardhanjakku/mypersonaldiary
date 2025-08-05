import multer from 'multer';
import { withAuth } from '../../lib/session';
import { getGridFSBucket } from '../../lib/mongodb';
import { ObjectId } from 'mongodb';

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = (process.env.ALLOWED_FILE_TYPES || 'image/jpeg,image/png,image/webp').split(',');
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, and WebP images are allowed.'), false);
    }
  },
});

// Helper function to handle multer
const runMiddleware = (req, res, fn) => {
  return new Promise((resolve, reject) => {
    fn(req, res, (result) => {
      if (result instanceof Error) {
        return reject(result);
      }
      return resolve(result);
    });
  });
};

async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Run multer middleware
    await runMiddleware(req, res, upload.single('image'));

    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    const { file } = req;
    const { user } = req;

    // Validate file
    if (!file.mimetype.startsWith('image/')) {
      return res.status(400).json({ error: 'File must be an image' });
    }

    // Get GridFS bucket
    const bucket = await getGridFSBucket();

    // Generate unique filename
    const fileId = new ObjectId();
    const filename = `${user.id}_${fileId}_${Date.now()}_${file.originalname}`;

    // Create upload stream
    const uploadStream = bucket.openUploadStream(filename, {
      metadata: {
        userId: user.id,
        originalName: file.originalname,
        contentType: file.mimetype,
        uploadedAt: new Date(),
      },
    });

    // Write file to GridFS
    uploadStream.write(file.buffer);
    uploadStream.end();

    // Wait for upload to complete
    await new Promise((resolve, reject) => {
      uploadStream.on('finish', resolve);
      uploadStream.on('error', reject);
    });

    res.status(200).json({
      success: true,
      fileId: uploadStream.id.toString(),
      filename: filename,
      size: file.size,
      contentType: file.mimetype,
    });
  } catch (error) {
    console.error('Upload error:', error);
    
    if (error.message.includes('Invalid file type')) {
      return res.status(400).json({ error: error.message });
    }
    
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File size too large. Maximum size is 5MB.' });
    }

    res.status(500).json({ error: 'Upload failed' });
  }
}

export default withAuth(handler); 