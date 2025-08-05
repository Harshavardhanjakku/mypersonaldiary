import { jwtUtils } from '../../../lib/keycloak';
import { sessionUtils } from '../../../lib/session';
import { getCollection } from '../../../lib/mongodb';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { code, state, error } = req.query;

    // Check for Keycloak errors
    if (error) {
      console.error('Keycloak error:', error);
      return res.redirect('/login?error=' + error);
    }

    if (!code) {
      console.error('No authorization code provided');
      return res.redirect('/login?error=no_code');
    }

    // Exchange code for token with Keycloak (public client)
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
      const errorText = await tokenResponse.text();
      console.error('Keycloak token exchange failed:', errorText);
      return res.redirect('/login?error=token_exchange_failed');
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
      console.error('Failed to get user info from Keycloak');
      return res.redirect('/login?error=user_info_failed');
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
      `authToken=${jwtToken}; HttpOnly; Path=/; Max-Age=${process.env.SESSION_MAX_AGE || 86400}`,
    ]);

    // Redirect to dashboard
    res.redirect('/dashboard');
  } catch (error) {
    console.error('Callback error:', error);
    res.redirect('/login?error=auth_failed');
  }
} 