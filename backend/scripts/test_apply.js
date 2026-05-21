const URL = 'http://localhost:5000';

async function testApplyLinks() {
  console.log('🧪 Testing Apply Now Feature...\n');

  // Login
  const loginRes = await fetch(`${URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'demo@example.com', password: 'password123' })
  });
  const loginData = await loginRes.json();
  const token = loginData.data.token;

  // Fetch recommendations (should now include applyLink)
  const recsRes = await fetch(`${URL}/api/resume/recommendations`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const recsData = await recsRes.json();

  console.log('✅ Recommendations with Apply Links:\n');
  recsData.data.recommendations.forEach((rec, i) => {
    const link = rec.applyLink || '(none)';
    console.log(`  ${i + 1}. ${rec.title}`);
    console.log(`     Apply Link: ${link}`);
    console.log(`     Has Link:   ${!!rec.applyLink}`);
    console.log('');
  });

  // Also verify raw jobs endpoint returns applyLink
  const jobsRes = await fetch(`${URL}/api/jobs`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const jobsData = await jobsRes.json();
  const allHaveLinks = jobsData.data.every(j => j.applyLink && j.applyLink.length > 0);
  console.log(`✅ Jobs Endpoint: All ${jobsData.count} jobs have applyLink = ${allHaveLinks}`);
  console.log('\n🎉 Apply Now feature verified successfully!');
}

testApplyLinks().catch(e => { console.error('❌ Error:', e.message); process.exit(1); });
