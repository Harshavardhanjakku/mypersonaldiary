import { withAuth } from '../../lib/session';
import { getCollection } from '../../lib/mongodb';

async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { user } = req;
    const { q = '', tag = '', page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const entries = await getCollection('entries');
    
    // Build search query
    let query = { userId: user.id };
    
    if (q) {
      query.$text = { $search: q };
    }
    
    if (tag) {
      query.tag = tag;
    }

    // Get total count
    const total = await entries.countDocuments(query);
    
    // Get search results with pagination
    const results = await entries
      .find(query)
      .sort({ 
        score: q ? { $meta: 'textScore' } : undefined,
        createdAt: -1 
      })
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
      search: {
        query: q,
        tag,
        resultsCount: results.length,
      },
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Search failed' });
  }
}

export default withAuth(handler); 