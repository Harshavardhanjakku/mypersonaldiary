import { getCollection } from './mongodb';
import { jwtUtils } from './keycloak';

// Session management (server-side only)
export const sessionUtils = {
  // Create session
  async createSession(userId, token) {
    const sessions = await getCollection('sessions');
    const expiresAt = new Date(Date.now() + (parseInt(process.env.SESSION_MAX_AGE) || 86400) * 1000);
    
    await sessions.insertOne({
      userId,
      token,
      createdAt: new Date(),
      expiresAt,
      lastActivity: new Date(),
    });
  },

  // Get session
  async getSession(userId) {
    const sessions = await getCollection('sessions');
    return await sessions.findOne({ 
      userId, 
      expiresAt: { $gt: new Date() } 
    });
  },

  // Update session activity
  async updateSessionActivity(userId) {
    const sessions = await getCollection('sessions');
    await sessions.updateOne(
      { userId, expiresAt: { $gt: new Date() } },
      { $set: { lastActivity: new Date() } }
    );
  },

  // Delete session
  async deleteSession(userId) {
    const sessions = await getCollection('sessions');
    await sessions.deleteOne({ userId });
  },

  // Clean up expired sessions
  async cleanupExpiredSessions() {
    const sessions = await getCollection('sessions');
    await sessions.deleteMany({ expiresAt: { $lt: new Date() } });
  },
};

// Middleware for protecting API routes
export const withAuth = (handler) => {
  return async (req, res) => {
    try {
      const token = req.cookies.authToken || req.headers.authorization?.replace('Bearer ', '');
      
      if (!token) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      const user = jwtUtils.getUserFromToken(token);
      if (!user) {
        return res.status(401).json({ error: 'Invalid token' });
      }

      // Update session activity
      await sessionUtils.updateSessionActivity(user.id);
      
      req.user = user;
      return handler(req, res);
    } catch (error) {
      console.error('Auth middleware error:', error);
      return res.status(500).json({ error: 'Authentication failed' });
    }
  };
}; 