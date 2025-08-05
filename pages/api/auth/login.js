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

    // Exchange code for token with Keycloak
    const tokenResponse = await fetch(`${process.env.KEYCLOAK_URL}/realms/${process.env.KEYCLOAK_REALM}/protocol/openid-connect/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: process.env.KEYCLOAK_CLIENT_ID,
        client_secret: process.env.KEYCLOAK_CLIENT_SECRET,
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

    if (!userResponse.ok) {
      return res.status(401).json({ error: 'Failed to get user info' });
    }

    const userInfo = await userResponse.json();

    // Create or update user in database
    const users = await getCollection('users');
    const user = {
      id: userInfo.sub,
      email: userInfo.email,
      name: userInfo.name || userInfo.preferred_username,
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
        picture: user.picture,
      },
      token: jwtToken,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
} 