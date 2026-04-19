const testApi = async () => {
  try {
    console.log("1. Testing Registration...");
    const regRes = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Admin User',
        email: 'admin@educare.com',
        password: 'password123',
        role: 'admin'
      })
    });
    const regData = await regRes.json();
    console.log('Register Response:', regData);

    console.log("\n2. Testing Login...");
    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@educare.com',
        password: 'password123'
      })
    });
    const loginData = await loginRes.json();
    console.log('Login Response:', loginData);
    
    if(loginData.token) {
       console.log("\nSUCCESS: Endpoints are working and returning a JWT token.");
    }
  } catch (err) {
    console.error(err);
  }
};

testApi();
