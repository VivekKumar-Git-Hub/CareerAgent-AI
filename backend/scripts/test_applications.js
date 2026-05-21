const URL = 'http://localhost:5000';

async function testApplications() {
  console.log('🧪 Testing Applications System...\n');

  // 1. Login demo user
  console.log('🔑 1. Logging in demo user...');
  const loginRes = await fetch(`${URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'demo@example.com', password: 'password123' })
  });
  const loginData = await loginRes.json();
  const token = loginData.data.token;
  console.log('   Token acquired successfully!');

  // 2. Fetch jobs recommendations to get job IDs
  console.log('\n💼 2. Fetching job recommendations...');
  const recsRes = await fetch(`${URL}/api/resume/recommendations`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const recsData = await recsRes.json();
  const recs = recsData.data.recommendations;
  
  if (recs.length === 0) {
    console.error('❌ No jobs found to apply to!');
    return;
  }
  
  const targetJob = recs[0];
  console.log(`   Selected Target Job: "${targetJob.title}" at "${targetJob.company}"`);
  console.log(`   Job ID: ${targetJob._id}`);

  // Let's clear any old applications first to allow a clean test run (if we run it multiple times)
  // We can't clear easily without writing a route, but MongoDB unique index prevents duplicates,
  // so let's try to apply. If it fails due to "already applied", that's also valid, but let's see.
  
  // 3. Apply Internally
  console.log('\n🚀 3. Applying Internally...');
  const applyRes = await fetch(`${URL}/api/applications/apply`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ jobId: targetJob._id })
  });
  const applyData = await applyRes.json();
  
  if (applyRes.status === 400 && applyData.message.includes('already applied')) {
    console.log(`   ℹ️ Already applied to this job previously. Message: "${applyData.message}"`);
  } else {
    console.log('   Response Status:', applyRes.status);
    console.log('   Response Body:', JSON.stringify(applyData, null, 2));
    if (applyRes.status === 201) {
      console.log('   ✅ Internal Apply Success!');
    } else {
      console.log('   ❌ Internal Apply Failed!');
    }
  }

  // 4. Test duplicate prevention
  console.log('\n🔒 4. Testing Duplicate Application Prevention...');
  const dupRes = await fetch(`${URL}/api/applications/apply`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ jobId: targetJob._id })
  });
  const dupData = await dupRes.json();
  console.log('   Duplicate Apply Status:', dupRes.status);
  console.log('   Duplicate Apply Message:', dupData.message);
  if (dupRes.status === 400 && dupData.message.includes('already applied')) {
    console.log('   ✅ Duplicate prevention is working flawlessly!');
  } else {
    console.log('   ❌ Duplicate prevention check failed!');
  }

  // 5. Retrieve My Applications
  console.log('\n📋 5. Retrieving My Applications...');
  const listRes = await fetch(`${URL}/api/applications/my-applications`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const listData = await listRes.json();
  console.log(`   User has applied to ${listData.count} jobs internally.`);
  console.log('   Sample application details:');
  if (listData.data.length > 0) {
    const app = listData.data[0];
    console.log(`     - Job: ${app.jobId.title} (${app.jobId.company})`);
    console.log(`     - Match Score: ${app.matchScore}%`);
    console.log(`     - Status: ${app.status}`);
    console.log(`     - AI Reason: "${app.aiReason}"`);
    console.log(`     - Applied At: ${app.appliedAt}`);
    console.log('   ✅ Fetch applications list works perfectly!');
  } else {
    console.log('   ❌ No applications found in the list!');
  }
}

testApplications().catch(err => {
  console.error('❌ Test script execution failed:', err);
});
