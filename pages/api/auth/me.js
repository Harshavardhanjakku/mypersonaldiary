import { jwtUtils } from '../../../lib/keycloak';
import { sessionUtils } from '../../../lib/session';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const token = req.cookies.authToken || req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    // Verify the token
    const user = jwtUtils.getUserFromToken(token);
    if (!user) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    // Check if session exists
    const session = await sessionUtils.getSession(user.id);
    if (!session) {
      return res.status(401).json({ error: 'Session expired' });
    }

    // Update session activity
    await sessionUtils.updateSessionActivity(user.id);

    res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        username: user.username,
      },
      token,
    });
  } catch (error) {
    console.error('Auth check error:', error);
    res.status(500).json({ error: 'Authentication check failed' });
  }
} 