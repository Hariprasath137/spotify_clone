import axios from "axios";

let cache: { token: string; expires: number } | null = null;

export async function getAccess() {
  if (cache && cache.expires > Date.now()) {
    console.log("Returning cached token:", cache);
    return cache.token;
  }

  console.log("Fetching new token");
  const basic = Buffer.from(
    `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
  ).toString("base64");

  try {
    const res = await axios.post(
      "https://accounts.spotify.com/api/token",
      "grant_type=client_credentials",
      {
        headers: {
          Authorization: `Basic ${basic}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    const data = res.data;

    cache = {
      token: data.access_token,
      expires: Date.now() + data.expires_in * 1000 - 60000,
    };
    console.log("New token cached", cache);
    return cache.token;
  } catch (err: unknown) {
    if (err instanceof Error)
      console.error("Error fetching token:", err.message);
    throw new Error("Failed to get Token");
  }
}
