import { jwtUtils } from '../../../lib/keycloak';
import { sessionUtils } from '../../../lib/session';
import { getCollection } from '../../../lib/mongodb';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { id, email, name, username } = req.body;

    // Create or update demo user in database
    const users = await getCollection('users');
    const user = {
      id: id || 'demo-user-123',
      email: email || 'demo@example.com',
      name: name || 'Demo User',
      username: username || 'demo_user',
      email_verified: true,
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
      `authToken=${jwtToken}; HttpOnly; Path=/; Max-Age=${process.env.SESSION_MAX_AGE || 86400}`,
    ]);

    res.status(200).json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        username: user.username,
      },
      token: jwtToken,
      redirect: '/dashboard?auth=success',
    });
  } catch (error) {
    console.error('Demo login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
} 