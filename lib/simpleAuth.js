// Simple session storage for Keycloak integration
let sessions = {};

export const simpleAuth = {
  // Create session from Keycloak user info
  createSession: (userInfo) => {
    const sessionId = Date.now().toString();
    sessions[sessionId] = {
      userId: userInfo.sub,
      username: userInfo.preferred_username || userInfo.username,
      name: userInfo.name || userInfo.preferred_username,
      email: userInfo.email,
      createdAt: new Date()
    };

    return { 
      success: true, 
      sessionId,
      user: { 
        id: userInfo.sub, 
        username: userInfo.preferred_username || userInfo.username, 
        name: userInfo.name || userInfo.preferred_username, 
        email: userInfo.email 
      }
    };
  },

  // Check if session is valid
  checkSession: (sessionId) => {
    const session = sessions[sessionId];
    if (!session) {
      return { valid: false };
    }

    // Check if session is expired (24 hours)
    const now = new Date();
    const sessionAge = now - session.createdAt;
    if (sessionAge > 24 * 60 * 60 * 1000) {
      delete sessions[sessionId];
      return { valid: false };
    }

    return { valid: true, user: session };
  },

  // Logout user
  logout: (sessionId) => {
    if (sessions[sessionId]) {
      delete sessions[sessionId];
    }
    return { success: true };
  }
};