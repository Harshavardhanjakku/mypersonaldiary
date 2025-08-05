import Keycloak from 'keycloak-js';
import jwt from 'jsonwebtoken';

// Keycloak client configuration
const keycloakConfig = {
  url: process.env.KEYCLOAK_URL || 'http://localhost:8080',
  realm: process.env.KEYCLOAK_REALM || 'diary-realm',
  clientId: process.env.KEYCLOAK_CLIENT_ID || 'diary-client',
};

// Initialize Keycloak client
let keycloak = null;

if (typeof window !== 'undefined') {
  keycloak = new Keycloak(keycloakConfig);
}

// Authentication utilities (client-side)
export const authUtils = {
  // Initialize Keycloak
  async initKeycloak() {
    if (!keycloak) return null;
    
    try {
      const authenticated = await keycloak.init({
        onLoad: 'check-sso',
        silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
        checkLoginIframe: false,
      });
      
      return authenticated;
    } catch (error) {
      console.error('Keycloak initialization failed:', error);
      return false;
    }
  },

  // Login
  async login() {
    if (!keycloak) return;
    await keycloak.login();
  },

  // Logout
  async logout() {
    if (!keycloak) return;
    await keycloak.logout();
  },

  // Get current token
  getToken() {
    if (!keycloak) return null;
    return keycloak.token;
  },

  // Get user info
  getUserInfo() {
    if (!keycloak) return null;
    return keycloak.tokenParsed;
  },

  // Check if user is authenticated
  isAuthenticated() {
    if (!keycloak) return false;
    return !!keycloak.authenticated;
  },

  // Refresh token
  async refreshToken() {
    if (!keycloak) return false;
    try {
      await keycloak.updateToken(70);
      return true;
    } catch (error) {
      console.error('Token refresh failed:', error);
      return false;
    }
  },
};

// JWT utilities (server-side only)
export const jwtUtils = {
  // Verify JWT token
  verifyToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return null;
    }
  },

  // Generate JWT token
  generateToken(payload) {
    return jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    });
  },

  // Extract user from token
  getUserFromToken(token) {
    const decoded = this.verifyToken(token);
    return decoded ? decoded.user : null;
  },
};

export default keycloak; 