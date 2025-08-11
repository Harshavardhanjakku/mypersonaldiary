export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Test Keycloak connectivity
    const keycloakUrl = process.env.KEYCLOAK_URL || 'http://localhost:8080';
    const realm = process.env.KEYCLOAK_REALM || 'diary-realm';
    
    console.log('Testing Keycloak configuration:');
    console.log('Keycloak URL:', keycloakUrl);
    console.log('Realm:', realm);
    console.log('Client ID:', process.env.KEYCLOAK_CLIENT_ID);

    // Test if Keycloak is accessible
    const response = await fetch(`${keycloakUrl}/realms/${realm}/.well-known/openid_configuration`);
    
    if (response.ok) {
      const config = await response.json();
      res.status(200).json({
        success: true,
        message: 'Keycloak is accessible',
        config: {
          authorization_endpoint: config.authorization_endpoint,
          token_endpoint: config.token_endpoint,
          userinfo_endpoint: config.userinfo_endpoint,
        }
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Keycloak is not accessible',
        error: await response.text()
      });
    }
  } catch (error) {
    console.error('Keycloak test error:', error);
    res.status(500).json({
      success: false,
      message: 'Keycloak test failed',
      error: error.message
    });
  }
} 