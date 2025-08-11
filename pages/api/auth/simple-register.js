import { simpleAuth } from '../../../lib/simpleAuth';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { username, password, name, email } = req.body;

    if (!username || !password || !name || !email) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const result = simpleAuth.register(username, password, name, email);

    if (result.success) {
      res.status(200).json({
        success: true,
        user: result.user,
        message: 'Registration successful'
      });
    } else {
      res.status(400).json({
        success: false,
        error: result.error
      });
    }
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
} 