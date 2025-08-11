import { simpleAuth } from '../../../lib/simpleAuth';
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
      const errorText = await tokenResponse.text();
      console.error('Keycloak token exchange failed:', errorText);
      return res.redirect('/login?error=token_exchange_failed');
    }

    const tokenData = await tokenResponse.json();
    const { access_token } = tokenData;

    // Get user info from JWT token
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
      return res.redirect('/login?error=token_parse_failed');
    }

    // Create or update user in database
    const users = await getCollection('users');
    const user = {
      id: userInfo.sub,
      email: userInfo.email,
      name: userInfo.name,
      username: userInfo.preferred_username,
      email_verified: userInfo.email_verified,
    };

    await users.updateOne(
      { id: user.id },
      { $set: user, $setOnInsert: { createdAt: new Date() } },
      { upsert: true }
    );

    // Create session
    const sessionResult = simpleAuth.createSession(userInfo);

    // Set session cookie
    res.setHeader('Set-Cookie', [
      `sessionId=${sessionResult.sessionId}; HttpOnly; Path=/; Max-Age=86400`,
    ]);

    // Redirect to dashboard
    res.redirect('/dashboard?auth=success');
  } catch (error) {
    console.error('Callback error:', error);
    res.redirect('/login?error=auth_failed');
  }
} 