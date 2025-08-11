import { simpleAuth } from '../../../lib/simpleAuth';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const sessionId = req.cookies.sessionId;

    if (!sessionId) {
      return res.status(200).json({ 
        authenticated: false, 
        message: 'No session found' 
      });
    }

    const result = simpleAuth.checkSession(sessionId);

    if (result.valid) {
      res.status(200).json({
        authenticated: true,
        user: result.user,
        message: 'User is authenticated'
      });
    } else {
      res.status(200).json({
        authenticated: false,
        message: 'Session expired or invalid'
      });
    }
  } catch (error) {
    console.error('Session check error:', error);
    res.status(200).json({ 
      authenticated: false, 
      message: 'Error checking session',
      error: error.message 
    });
  }
} 