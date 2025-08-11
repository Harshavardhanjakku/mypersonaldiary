import { simpleAuth } from '../../../lib/simpleAuth';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const sessionId = req.cookies.sessionId;

    if (sessionId) {
      simpleAuth.logout(sessionId);
    }

    // Clear the session cookie
    res.setHeader('Set-Cookie', [
      'sessionId=; HttpOnly; Path=/; Max-Age=0',
    ]);

    res.status(200).json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
} 