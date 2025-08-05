import { withAuth } from '../../../lib/session';
import { getCollection, getGridFSBucket } from '../../../lib/mongodb';
import { ObjectId } from 'mongodb';

async function handler(req, res) {
  const { user } = req;
  const { id } = req.query;

  if (!id || !ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid entry ID' });
  }

  const entryId = new ObjectId(id);

  switch (req.method) {
    case 'GET':
      try {
        const entries = await getCollection('entries');
        
        const entry = await entries.findOne({
          _id: entryId,
          userId: user.id,
        });

        if (!entry) {
          return res.status(404).json({ error: 'Entry not found' });
        }

        // Add image URL
        const entryWithImage = {
          ...entry,
          imageUrl: entry.imageId ? `/api/image/${entry.imageId}` : null,
        };

        res.status(200).json({ entry: entryWithImage });
      } catch (error) {
        console.error('Get entry error:', error);
        res.status(500).json({ error: 'Failed to fetch entry' });
      }
      break;

    case 'PUT':
      try {
        const { title, description, tag, imageId } = req.body;

        if (!title || !description || !tag) {
          return res.status(400).json({ error: 'Title, description, and tag are required' });
        }

        const entries = await getCollection('entries');
        
        // Check if entry exists and belongs to user
        const existingEntry = await entries.findOne({
          _id: entryId,
          userId: user.id,
        });

        if (!existingEntry) {
          return res.status(404).json({ error: 'Entry not found' });
        }

        // If there's a new image and old image exists, delete the old one
        if (imageId && existingEntry.imageId && imageId !== existingEntry.imageId) {
          try {
            const bucket = await getGridFSBucket();
            await bucket.delete(new ObjectId(existingEntry.imageId));
          } catch (error) {
            console.error('Error deleting old image:', error);
            // Continue with update even if image deletion fails
          }
        }

        // Update entry
        const updateData = {
          title: title.trim(),
          description: description.trim(),
          tag,
          imageId: imageId || null,
          updatedAt: new Date(),
        };

        const result = await entries.updateOne(
          { _id: entryId, userId: user.id },
          { $set: updateData }
        );

        if (result.matchedCount === 0) {
          return res.status(404).json({ error: 'Entry not found' });
        }

        // Get updated entry
        const updatedEntry = await entries.findOne({ _id: entryId });
        const entryWithImage = {
          ...updatedEntry,
          imageUrl: updatedEntry.imageId ? `/api/image/${updatedEntry.imageId}` : null,
        };

        res.status(200).json({
          success: true,
          entry: entryWithImage,
        });
      } catch (error) {
        console.error('Update entry error:', error);
        res.status(500).json({ error: 'Failed to update entry' });
      }
      break;

    case 'DELETE':
      try {
        const entries = await getCollection('entries');
        
        // Get entry before deletion to check image
        const entry = await entries.findOne({
          _id: entryId,
          userId: user.id,
        });

        if (!entry) {
          return res.status(404).json({ error: 'Entry not found' });
        }

        // Delete associated image if exists
        if (entry.imageId) {
          try {
            const bucket = await getGridFSBucket();
            await bucket.delete(new ObjectId(entry.imageId));
          } catch (error) {
            console.error('Error deleting image:', error);
            // Continue with entry deletion even if image deletion fails
          }
        }

        // Delete entry
        const result = await entries.deleteOne({
          _id: entryId,
          userId: user.id,
        });

        if (result.deletedCount === 0) {
          return res.status(404).json({ error: 'Entry not found' });
        }

        res.status(200).json({
          success: true,
          message: 'Entry deleted successfully',
        });
      } catch (error) {
        console.error('Delete entry error:', error);
        res.status(500).json({ error: 'Failed to delete entry' });
      }
      break;

    default:
      res.status(405).json({ error: 'Method not allowed' });
  }
}

export default withAuth(handler); 