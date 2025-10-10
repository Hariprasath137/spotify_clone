let cache: { token: string; expires: number } | null = null;

export async function getAccess() {
  if (cache && cache.expires > Date.now()) {
    console.log("✅ Returning cached token:", cache);
    return cache.token;
  }

  console.log("🆕 Fetching new token...");
  const basic = Buffer.from(
    `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
  ).toString("base64");

  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to get Token");

  cache = {
    token: data.access_token,
    expires: Date.now() + data.expires_in * 1000 - 60000,
  };
  console.log("🔐 New token cached:", cache);
  return cache.token;
}
