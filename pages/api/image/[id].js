import { getGridFSBucket } from '../../../lib/mongodb';
import { ObjectId } from 'mongodb';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { id } = req.query;

    if (!id || !ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid image ID' });
    }

    const bucket = await getGridFSBucket();
    const fileId = new ObjectId(id);

    // Find the file in GridFS
    const files = bucket.find({ _id: fileId });
    const file = await files.next();

    if (!file) {
      return res.status(404).json({ error: 'Image not found' });
    }

    // Set appropriate headers
    res.setHeader('Content-Type', file.metadata?.contentType || 'image/jpeg');
    res.setHeader('Content-Length', file.length);
    res.setHeader('Cache-Control', 'public, max-age=31536000'); // Cache for 1 year

    // Create download stream
    const downloadStream = bucket.openDownloadStream(fileId);

    // Pipe the file to response
    downloadStream.pipe(res);

    // Handle errors
    downloadStream.on('error', (error) => {
      console.error('Image download error:', error);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Failed to retrieve image' });
      }
    });

  } catch (error) {
    console.error('Image retrieval error:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
} 