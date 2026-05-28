async function testSupabase() {
  const url = "https://vtmfkiuiuzrcmycsacln.supabase.co/rest/v1/?limit=1";
  const key = "sb_publishable_pVZoOiGn2CbyixcxnXWUlw_G00DswrW";
  
  console.log("Fetching:", url);
  try {
    const res = await fetch(url, {
      headers: {
        "apikey": key,
        "Authorization": `Bearer ${key}`
      }
    });
    console.log("Status:", res.status, res.statusText);
    const data = await res.text();
    console.log("Response:", data);
  } catch (err) {
    console.error("Error:", err);
  }
}

testSupabase();
