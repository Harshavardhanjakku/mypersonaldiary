import { simpleAuth } from './simpleAuth';
import { getCollection } from './mongodb';

export const withAuth = (handler) => {
  return async (req, res) => {
    try {
      const sessionId = req.cookies.sessionId;

      if (!sessionId) {
        return res.status(401).json({ error: 'No session found' });
      }

      const sessionResult = simpleAuth.checkSession(sessionId);

      if (!sessionResult.valid) {
        return res.status(401).json({ error: 'Session expired or invalid' });
      }

      // Get user from database
      const users = await getCollection('users');
      const user = await users.findOne({ id: sessionResult.user.userId });

      if (!user) {
        return res.status(401).json({ error: 'User not found' });
      }

      req.user = {
        id: user.id,
        username: user.username,
        name: user.name,
        email: user.email,
      };

      return handler(req, res);
    } catch (error) {
      console.error('Auth middleware error:', error);
      return res.status(401).json({ error: 'Authentication failed' });
    }
  };
}; 