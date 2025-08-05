import { sessionUtils } from '../../../lib/session';
import { jwtUtils } from '../../../lib/keycloak';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const token = req.cookies.authToken || req.headers.authorization?.replace('Bearer ', '');
    
    if (token) {
      // Get user from token
      const user = jwtUtils.getUserFromToken(token);
      
      if (user) {
        // Delete session from database
        await sessionUtils.deleteSession(user.id);
      }
    }

    // Clear the auth cookie
    res.setHeader('Set-Cookie', [
      'authToken=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT',
    ]);

    res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
} 