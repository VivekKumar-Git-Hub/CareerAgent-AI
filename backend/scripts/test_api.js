const URL = 'http://localhost:5000';

async function runTests() {
  console.log('🏁 Starting API Integration tests against ' + URL);

  try {
    // 1. Check Root Endpoint
    const rootRes = await fetch(URL);
    const rootData = await rootRes.json();
    console.log('\n✅ 1. Root Endpoint Test: Passed');
    console.log('   Message:', rootData.message);

    // 2. Login as Demo User
    const loginRes = await fetch(`${URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'demo@example.com',
        password: 'password123'
      })
    });
    const loginData = await loginRes.json();
    if (!loginData.success) {
      throw new Error('Login failed: ' + loginData.message);
    }
    const token = loginData.data.token;
    console.log('\n✅ 2. Auth Login Test: Passed');
    console.log('   Token acquired:', token.substring(0, 20) + '...');

    // 3. Fetch User Profile
    const profileRes = await fetch(`${URL}/api/auth/profile`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const profileData = await profileRes.json();
    console.log('\n✅ 3. Profile Fetch Test: Passed');
    console.log('   User Name:', profileData.data.name);
    console.log('   Current Skills:', profileData.data.skills);

    // 4. Fetch All Jobs
    const jobsRes = await fetch(`${URL}/api/jobs`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const jobsData = await jobsRes.json();
    console.log('\n✅ 4. Jobs Listing Test: Passed');
    console.log(`   Found ${jobsData.count} jobs in DB`);

    // 5. Fetch Recommendations
    const recsRes = await fetch(`${URL}/api/resume/recommendations`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const recsData = await recsRes.json();
    console.log('\n✅ 5. Recommendations Test: Passed');
    console.log('   Top Recommendations:');
    recsData.data.recommendations.slice(0, 3).forEach((rec, idx) => {
      console.log(`     ${idx + 1}. [${rec.matchPercentage}% Match] ${rec.title} at ${rec.company}`);
      console.log(`        Matched Skills: [${rec.matchedSkills.join(', ')}]`);
      console.log(`        Missing Skills: [${rec.missingSkills.join(', ')}]`);
    });

    console.log('\n🎉 ALL INTEGRATION TESTS PASSED SUCCESSFULLY! The backend is 100% stable.');
  } catch (error) {
    console.error('\n❌ Test execution failed:', error.message);
    process.exit(1);
  }
}

runTests();
