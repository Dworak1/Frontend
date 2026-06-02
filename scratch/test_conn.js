
async function test() {
  try {
    const res = await fetch('http://localhost:3000/health');
    const data = await res.json();
    console.log('Backend health:', data);
  } catch (err) {
    console.error('Backend unreachable:', err.message);
  }
}
test();
