import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { query } = await req.json();
    if (!query)
      return NextResponse.json({ error: "Query missing" }, { status: 400 });

    const apiKey = process.env.NEXT_PUBLIC_YOUTUBE_API_KEY;
    if (!apiKey) throw new Error("YouTube API key missing");

    // Search YouTube
    const ytRes = await fetch(
      `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=1&q=${encodeURIComponent(
        query
      )}&key=${apiKey}`
    );

    if (!ytRes.ok) throw new Error("Failed to fetch YouTube");

    const ytData = await ytRes.json();
    const videoId = ytData.items?.[0]?.id?.videoId;

    if (!videoId)
      return NextResponse.json({ error: "No video found" }, { status: 404 });

    return NextResponse.json({ videoId });
  } catch (err: unknown) {
    console.error(err);
    if (err instanceof Error)
      return NextResponse.json(
        { error: err.message || "Something went wrong" },
        { status: 500 }
      );
  }
}
