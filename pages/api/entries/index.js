import { withAuth } from '../../../lib/session';
import { getCollection } from '../../../lib/mongodb';

async function handler(req, res) {
  const { user } = req;

  switch (req.method) {
    case 'GET':
      try {
        const { page = 1, limit = 10, search = '', tag = '' } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const entries = await getCollection('entries');
        
        // Build query
        let query = { userId: user.id };
        
        if (search) {
          query.$text = { $search: search };
        }
        
        if (tag) {
          query.tag = tag;
        }

        // Get total count
        const total = await entries.countDocuments(query);
        
        // Get entries with pagination
        const results = await entries
          .find(query)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(parseInt(limit))
          .toArray();

        // Add image URLs
        const entriesWithImages = results.map(entry => ({
          ...entry,
          imageUrl: entry.imageId ? `/api/image/${entry.imageId}` : null,
        }));

        res.status(200).json({
          entries: entriesWithImages,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / parseInt(limit)),
          },
        });
      } catch (error) {
        console.error('Get entries error:', error);
        res.status(500).json({ error: 'Failed to fetch entries' });
      }
      break;

    case 'POST':
      try {
        const { title, description, tag, imageId } = req.body;

        if (!title || !description || !tag) {
          return res.status(400).json({ error: 'Title, description, and tag are required' });
        }

        const entries = await getCollection('entries');
        
        const newEntry = {
          userId: user.id,
          title: title.trim(),
          description: description.trim(),
          tag,
          imageId: imageId || null,
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        const result = await entries.insertOne(newEntry);
        
        const createdEntry = {
          ...newEntry,
          _id: result.insertedId,
          imageUrl: imageId ? `/api/image/${imageId}` : null,
        };

        res.status(201).json({
          success: true,
          entry: createdEntry,
        });
      } catch (error) {
        console.error('Create entry error:', error);
        res.status(500).json({ error: 'Failed to create entry' });
      }
      break;

    default:
      res.status(405).json({ error: 'Method not allowed' });
  }
}

export default withAuth(handler); 