const https = require('https');

const NEON_API_TOKEN = 'napi_xyp0h22zhidprltvp41wjim3207mwd9bvhj6ygck7a68z3iztpz50av9gxvhit14';
const PROJECT_NAME = 'hotel-m';

function request(options, body) {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        let parsed; try { parsed = JSON.parse(data); } catch (e) { parsed = data; }
        resolve({ status: res.statusCode, data: parsed });
      });
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function main() {
  console.log('--- Creating Neon Project ---');

  // 1. Create Project
  const createRes = await request({
    hostname: 'console.neon.tech',
    path: '/api/v2/projects',
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${NEON_API_TOKEN}`,
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    }
  }, {
    project: {
      name: PROJECT_NAME,
      region_id: 'aws-us-east-2' // Defaulting to US East 2
    }
  });

  if (createRes.status === 201) {
    console.log(`Project "${PROJECT_NAME}" created successfully!`);
    const project = createRes.data.project;
    const connectionUri = createRes.data.connection_uris[0].connection_uri;
    console.log(`Connection URI: ${connectionUri}`);
    // Return the result for further processing
    return connectionUri;
  } else if (createRes.status === 400 && JSON.stringify(createRes.data).includes('is already taken')) {
     console.log(`Project name "${PROJECT_NAME}" is already taken or project exists.`);
     // Try to find the project to get the URI
     const listRes = await request({
        hostname: 'console.neon.tech',
        path: '/api/v2/projects',
        method: 'GET',
        headers: { 'Authorization': `Bearer ${NEON_API_TOKEN}`, 'Accept': 'application/json' }
     });
     if (listRes.status === 200) {
        const p = listRes.data.projects.find(p => p.name === PROJECT_NAME);
        if (p) {
            console.log(`Found existing project: ${p.id}`);
            // Still need the connection URI, which usually requires fetching endpoints
            const endpointRes = await request({
                hostname: 'console.neon.tech',
                path: `/api/v2/projects/${p.id}/endpoints`,
                method: 'GET',
                headers: { 'Authorization': `Bearer ${NEON_API_TOKEN}`, 'Accept': 'application/json' }
            });
            if (endpointRes.status === 200 && endpointRes.data.endpoints.length > 0) {
                const ep = endpointRes.data.endpoints[0];
                console.log(`Host: ${ep.host}`);
                // Note: password is NOT returned in GET endpoints, only on creation.
                // If it exists, user must have it.
            }
        }
     }
  } else {
    console.error('Failed to create project:', createRes.status, createRes.data);
  }
}

main().catch(console.error);
