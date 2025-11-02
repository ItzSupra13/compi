const BASE_URL = "http://localhost:3000"

async function testHealthEndpoint() {
  console.log("\n[TEST] Health Endpoint")
  try {
    const response = await fetch(`${BASE_URL}/api/health`)
    const data = await response.json()
    console.log("✓ Status:", response.status)
    console.log("✓ Response:", data)
  } catch (error) {
    console.error("✗ Error:", error.message)
  }
}

async function testContestsEndpoint() {
  console.log("\n[TEST] Contests Endpoint")
  try {
    const response = await fetch(`${BASE_URL}/api/contests`)
    const data = await response.json()
    console.log("✓ Status:", response.status)
    console.log(`✓ Contests fetched: ${data.count}`)
    if (data.contests.length > 0) {
      console.log("✓ Sample contest:", {
        name: data.contests[0].name,
        platform: data.contests[0].platform,
        startTime: data.contests[0].startTime,
      })
    }
  } catch (error) {
    console.error("✗ Error:", error.message)
  }
}

async function testAuthStart() {
  console.log("\n[TEST] Auth Start Endpoint")
  try {
    const response = await fetch(`${BASE_URL}/api/auth/google/start`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ extensionId: "test-extension-123" }),
    })
    const data = await response.json()
    console.log("✓ Status:", response.status)
    if (data.authUrl) {
      console.log("✓ Auth URL generated:", data.authUrl.substring(0, 50) + "...")
      console.log("✓ CSRF Token:", data.csrfToken.substring(0, 20) + "...")
    }
  } catch (error) {
    console.error("✗ Error:", error.message)
  }
}

async function runAllTests() {
  console.log("========================================")
  console.log("Contest Reminder Backend - API Tests")
  console.log("========================================")

  await testHealthEndpoint()
  await testContestsEndpoint()
  await testAuthStart()

  console.log("\n========================================")
  console.log("Tests complete!")
  console.log("========================================\n")
}

runAllTests().catch(console.error)
