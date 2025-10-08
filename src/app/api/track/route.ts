import { Track } from "@/types/type";
import { NextResponse } from "next/server";
import { getAccess } from "../search/route";

interface list {
  id: string;
  name: string;
  artists: { name: string }[];
  album: { name: string; images: { url: string }[] };
  preview_url?: string;
  external_urls: { spotify: string };
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id");

  if (!id)
    return NextResponse.json(
      { error: "Track id is required" },
      { status: 400 }
    );

  try {
    const token = await getAccess();
    const res = await fetch(`https://api.spotify.com/v1/tracks/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error?.message || "Failed to fetch track");
    }

    const h: list = await res.json();
    const track: Track = {
      id: h.id,
      name: h.name,
      artists: h.artists,
      album: h.album,
      preview_url: h.preview_url,
      external_urls: h.external_urls,
    };

    return NextResponse.json({ track });
  } catch (err: unknown) {
    let message = "Server error";
    if (err instanceof Error) message = err.message;
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
