import { simpleAuth } from '../../../lib/simpleAuth';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const result = simpleAuth.login(username, password);

    if (result.success) {
      // Set session cookie
      res.setHeader('Set-Cookie', [
        `sessionId=${result.sessionId}; HttpOnly; Path=/; Max-Age=86400`,
      ]);

      res.status(200).json({
        success: true,
        user: result.user,
        message: 'Login successful'
      });
    } else {
      res.status(401).json({
        success: false,
        error: result.error
      });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
} 