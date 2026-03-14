async function checkAPI() {
  const month = new Date().toISOString().slice(0, 7);
  console.log(`Checking API for month: ${month}`);
  
  try {
    const urls = [
      `http://localhost:3001/api/insights?month=${month}`,
      `http://localhost:3001/api/expenses?month=${month}`
    ];
    
    for (const url of urls) {
      console.log(`Fetching ${url}...`);
      const res = await fetch(url);
      console.log(`Status: ${res.status}`);
      if (!res.ok) {
        const text = await res.text();
        console.error(`Error body: ${text}`);
      }
    }
  } catch (error) {
    console.error("API check failed (is the server running?):", error);
  }
}

checkAPI();
