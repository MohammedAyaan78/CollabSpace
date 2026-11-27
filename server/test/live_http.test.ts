import http from 'http';
import app from '../src/index';

async function testLiveHttp() {
  console.log('📡 Testing Live HTTP Server & Health Check in-process...');

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(4001, resolve));

  try {
    const res = await fetch('http://localhost:4001/api/health');
    const data = await res.json();
    console.log('✅ Response from /api/health:', data);

    // Test demo users endpoint
    const demoRes = await fetch('http://localhost:4001/api/auth/demo-users');
    const demoData = await demoRes.json();
    console.log(`✅ Response from /api/auth/demo-users: ${demoData.demoUsers.length} demo users returned`);

    // Test demo login endpoint
    const loginRes = await fetch('http://localhost:4001/api/auth/demo-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'alex@nexvia.io' }),
    });
    const loginData = await loginRes.json();
    console.log(`✅ Response from /api/auth/demo-login: Logged in as ${loginData.user.name}, token length: ${loginData.token.length}`);

    console.log('🎉 IN-PROCESS LIVE HTTP AND AUTH VERIFICATION COMPLETE!');
  } finally {
    server.close();
  }
}

testLiveHttp().catch((err) => {
  console.error('Test error:', err);
  process.exit(1);
});

