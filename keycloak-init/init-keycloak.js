const axios = require('axios');

async function initKeycloak() {
  const keycloakUrl = 'http://localhost:8080';
  const adminUsername = 'admin';
  const adminPassword = 'admin';
  const realmName = 'diary-realm';
  const clientId = 'diary-client';

  try {
    // Get admin token
    console.log('Getting admin token...');
    const tokenResponse = await axios.post(`${keycloakUrl}/realms/master/protocol/openid-connect/token`, 
      new URLSearchParams({
        grant_type: 'password',
        client_id: 'admin-cli',
        username: adminUsername,
        password: adminPassword,
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );

    const adminToken = tokenResponse.data.access_token;

    // Create realm (skip if exists)
    console.log('Creating realm...');
    try {
      await axios.post(
        `${keycloakUrl}/admin/realms`,
        {
          realm: realmName,
          enabled: true,
          displayName: 'Diary Realm',
        },
        {
          headers: {
            'Authorization': `Bearer ${adminToken}`,
            'Content-Type': 'application/json',
          },
        }
      );
      console.log('Realm created successfully');
    } catch (error) {
      if (error.response?.status === 409) {
        console.log('Realm already exists, continuing...');
      } else {
        throw error;
      }
    }

    // Create client (skip if exists)
    console.log('Creating client...');
    let clientResponse;
    try {
      clientResponse = await axios.post(
        `${keycloakUrl}/admin/realms/${realmName}/clients`,
        {
          clientId: clientId,
          name: 'Diary Client',
          enabled: true,
          publicClient: true,
          redirectUris: [
          'http://localhost:3000/api/auth/callback', 
          'http://localhost:3001/api/auth/callback',
          'http://localhost:3000/login',
          'http://localhost:3001/login'
        ],
          webOrigins: ['http://localhost:3000', 'http://localhost:3001'],
          standardFlowEnabled: true,
          directAccessGrantsEnabled: true,
          serviceAccountsEnabled: false,
          authorizationServicesEnabled: false,
        },
        {
          headers: {
            'Authorization': `Bearer ${adminToken}`,
            'Content-Type': 'application/json',
          },
        }
      );
      console.log('Client created successfully');
    } catch (error) {
      if (error.response?.status === 409) {
        console.log('Client already exists, updating client configuration...');
        // Get existing client
        const clientsResponse = await axios.get(
          `${keycloakUrl}/admin/realms/${realmName}/clients?clientId=${clientId}`,
          {
            headers: {
              'Authorization': `Bearer ${adminToken}`,
            },
          }
        );
        const existingClient = clientsResponse.data[0];
        
        // Update client to be public and add both ports
        await axios.put(
          `${keycloakUrl}/admin/realms/${realmName}/clients/${existingClient.id}`,
          {
            ...existingClient,
            publicClient: true,
            redirectUris: [
              'http://localhost:3000/api/auth/callback', 
              'http://localhost:3001/api/auth/callback',
              'http://localhost:3000/login',
              'http://localhost:3001/login'
            ],
            webOrigins: ['http://localhost:3000', 'http://localhost:3001'],
            serviceAccountsEnabled: false,
          },
          {
            headers: {
              'Authorization': `Bearer ${adminToken}`,
              'Content-Type': 'application/json',
            },
          }
        );
        clientResponse = { data: existingClient };
        console.log('Client updated successfully');
      } else {
        throw error;
      }
    }

    // For public client, no secret is needed
    console.log('Public client configured - no secret needed');
    const clientSecret = null;

    // Create user (skip if exists)
    console.log('Creating test user...');
    try {
      await axios.post(
        `${keycloakUrl}/admin/realms/${realmName}/users`,
        {
          username: 'testuser',
          email: 'test@example.com',
          firstName: 'Test',
          lastName: 'User',
          enabled: true,
          emailVerified: true,
          credentials: [
            {
              type: 'password',
              value: 'password',
              temporary: false,
            },
          ],
        },
        {
          headers: {
            'Authorization': `Bearer ${adminToken}`,
            'Content-Type': 'application/json',
          },
        }
      );
      console.log('Test user created successfully');
    } catch (error) {
      if (error.response?.status === 409) {
        console.log('Test user already exists');
      } else {
        console.error('Error creating test user:', error.response?.data || error.message);
      }
    }

    console.log('Keycloak initialization completed successfully!');
    console.log('Public client configured - no secret needed');
    console.log('Update your .env file to remove KEYCLOAK_CLIENT_SECRET');

  } catch (error) {
    console.error('Error initializing Keycloak:', error.response?.data || error.message);
  }
}

initKeycloak(); 