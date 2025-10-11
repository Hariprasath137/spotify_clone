import { getAccess } from "@/lib/spotify";
import { Track } from "@/types/type";
import axios from "axios";
import { NextResponse } from "next/server";

// let cache: { token: string; expires: number } | null = null;

interface list {
  id: string;
  name: string;
  artists: { name: string }[];
  album: { name: string; images: { url: string }[] };
  preview_url?: string;
  external_urls: { spotify: string };
}

// export async function getAccess() {
//   if (cache && cache.expires > Date.now()) {
//     console.log(`returning cached token`, cache);

//     return cache.token;
//   }

//   const basic = Buffer.from(
//     `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
//   ).toString("base64");

//   console.log("fetching new token");
//   const res = await fetch("https://accounts.spotify.com/api/token", {
//     method: "POST",
//     headers: {
//       Authorization: `Basic ${basic}`,
//       "Content-Type": "application/x-www-form-urlencoded",
//     },
//     body: "grant_type=client_credentials",
//   });
//   const data = await res.json();
//   if (!res.ok) throw new Error(data.error || "Failed to get Token");
//   cache = {
//     token: data.access_token,
//     expires: Date.now() + data.expires_in * 1000 - 60000,
//   };
//   return cache.token;
// }

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = url.searchParams.get("q") || "rock";
  try {
    const token = await getAccess();
    console.log(token);
    const searchRes = await axios.get(
      `https://api.spotify.com/v1/search?${new URLSearchParams({
        q,
        type: "track",
        limit: "30",
      })}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const json = await searchRes.data;
    const tracks: Track[] = (json.tracks?.items || []).map((h: list) => ({
      id: h.id,
      name: h.name,
      artists: h.artists,
      album: h.album,
      preview_url: h.preview_url,
      external_urls: h.external_urls,
    }));
    return NextResponse.json({ tracks });
  } catch (err: unknown) {
    console.error("Error in /api/search:", err);
    let message = "Server error";
    if (err instanceof Error) {
      message = err.message;
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
