import { authUtils, jwtUtils } from '../../../lib/keycloak';
import { sessionUtils } from '../../../lib/session';
import { getCollection } from '../../../lib/mongodb';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { code, state } = req.body;

    if (!code) {
      return res.status(400).json({ error: 'Authorization code required' });
    }

    // Exchange code for token with Keycloak (public client - no client secret)
    const tokenResponse = await fetch(`${process.env.KEYCLOAK_URL}/realms/${process.env.KEYCLOAK_REALM}/protocol/openid-connect/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: process.env.KEYCLOAK_CLIENT_ID,
        code,
        redirect_uri: `${process.env.NEXTAUTH_URL}/api/auth/callback`,
      }),
    });

    if (!tokenResponse.ok) {
      console.error('Keycloak token exchange failed:', await tokenResponse.text());
      return res.status(401).json({ error: 'Authentication failed' });
    }

    const tokenData = await tokenResponse.json();
    const { access_token, refresh_token } = tokenData;

    // Get user info from Keycloak
    const userResponse = await fetch(`${process.env.KEYCLOAK_URL}/realms/${process.env.KEYCLOAK_REALM}/protocol/openid-connect/userinfo`, {
      headers: {
        Authorization: `Bearer ${access_token}`,
      },
    });

    // Get user info from JWT token (more reliable than userinfo endpoint)
    let userInfo;
    try {
      const tokenPayload = JSON.parse(Buffer.from(access_token.split('.')[1], 'base64').toString());
      userInfo = {
        sub: tokenPayload.sub,
        email: tokenPayload.email || 'user@example.com',
        name: tokenPayload.name || tokenPayload.preferred_username || 'User',
        preferred_username: tokenPayload.preferred_username || 'user',
        email_verified: tokenPayload.email_verified || false,
      };
    } catch (error) {
      console.error('Failed to parse token:', error);
      // Fallback user info
      userInfo = {
        sub: 'user-' + Date.now(),
        email: 'user@example.com',
        name: 'User',
        preferred_username: 'user',
        email_verified: false,
      };
    }

    // Create or update user in database
    const users = await getCollection('users');
    const user = {
      id: userInfo.sub,
      email: userInfo.email,
      name: userInfo.name || userInfo.preferred_username || userInfo.username,
      username: userInfo.preferred_username || userInfo.username,
      picture: userInfo.picture,
      email_verified: userInfo.email_verified,
      updatedAt: new Date(),
    };

    await users.updateOne(
      { id: user.id },
      { $set: user, $setOnInsert: { createdAt: new Date() } },
      { upsert: true }
    );

    // Generate JWT token
    const jwtToken = jwtUtils.generateToken({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        username: user.username,
      },
    });

    // Create session
    await sessionUtils.createSession(user.id, jwtToken);

    // Set secure HTTP-only cookie
    res.setHeader('Set-Cookie', [
      `authToken=${jwtToken}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${process.env.SESSION_MAX_AGE || 86400}`,
    ]);

    res.status(200).json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        username: user.username,
        picture: user.picture,
      },
      token: jwtToken,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
} 