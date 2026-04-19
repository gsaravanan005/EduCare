async function test() {
  try {
    const res = await fetch('http://localhost:5000/api/security/verify-qr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pass_id: 'GP-UF73MH' })
    });
    const text = await res.text();
    console.log('Status:', res.status);
    console.log('Response:', text);
  } catch(e) { console.error('Error hitting API:', e); }
}
test();
