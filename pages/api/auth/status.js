import { jwtUtils } from '../../../lib/keycloak';
import { sessionUtils } from '../../../lib/session';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const token = req.cookies.authToken || req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(200).json({ 
        authenticated: false, 
        message: 'No token found' 
      });
    }

    // Verify the token
    const user = jwtUtils.getUserFromToken(token);
    if (!user) {
      return res.status(200).json({ 
        authenticated: false, 
        message: 'Invalid token' 
      });
    }

    // Check if session exists
    const session = await sessionUtils.getSession(user.id);
    if (!session) {
      return res.status(200).json({ 
        authenticated: false, 
        message: 'Session expired' 
      });
    }

    res.status(200).json({
      authenticated: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        username: user.username,
      },
      message: 'User is authenticated'
    });
  } catch (error) {
    console.error('Auth status check error:', error);
    res.status(200).json({ 
      authenticated: false, 
      message: 'Error checking authentication',
      error: error.message 
    });
  }
} 