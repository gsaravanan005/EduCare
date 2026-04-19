const http = require('http');

const data = JSON.stringify({ pass_id: 'GP-UF73MH' });

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/security/verify-qr',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, (res) => {
  let body = '';
  res.on('data', d => body += d);
  res.on('end', () => console.log('Response:', res.statusCode, body));
});

req.on('error', (e) => console.error('Error:', e));
req.write(data);
req.end();
