"use client";

import Sidebar from "@/components/Sidebar";
import { Track } from "@/types/type"; // make sure this points to your Sidebar component

import Image from "next/image";
import { useParams } from "next/navigation";
import { useState, useEffect } from "react";

export default function SongPage() {
  const params = useParams();
  const id = params?.id;

  const [track, setTrack] = useState<Track | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [videoId, setVideoId] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  useEffect(() => {
    const fetchTrack = async () => {
      try {
        if (!id) return;
        const baseUrl =
          process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
        const res = await fetch(`${baseUrl}/api/track?id=${id}`);
        if (!res.ok) throw new Error("Failed to fetch track");
        const data: { track: Track } = await res.json();
        setTrack(data.track);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTrack();
  }, [id]);

  const searchYoutube = async () => {
    if (!track) return;

    const query = `${track.name} ${track.artists[0]?.name}`;
    const apiKey = process.env.NEXT_PUBLIC_YOUTUBE_API_KEY;

    try {
      const ytRes = await fetch(
        `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=1&q=${encodeURIComponent(
          query
        )}&key=${apiKey}`
      );
      const ytData = await ytRes.json();
      const foundId = ytData.items?.[0]?.id?.videoId;
      if (!foundId) return alert("No YouTube video found");
      setVideoId(foundId);

      const backendUrl =
        process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000";
      const audioResp = await fetch(`${backendUrl}/api/download`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          videoUrl: `https://www.youtube.com/watch?v=${foundId}`,
        }),
      });
      const audioData = await audioResp.json();
      if (!audioData.audioPath) throw new Error("Audio not available");
      setAudioUrl(`${backendUrl}${audioData.audioPath}`);
    } catch (err) {
      console.error("Error fetching audio:", err);
      alert("Something went wrong!");
    }
  };

  if (isLoading)
    return <p className="text-white text-center mt-10">Loading...</p>;
  if (!track)
    return <p className="text-white text-center mt-10">Track not found</p>;

  return (
    <div className="flex min-h-screen bg-black text-white">
      {/* Sidebar */}
      {/* <Sidebar /> */}

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center py-10">
        <h1 className="text-4xl font-bold mb-4">{track.name}</h1>
        <p className="text-lg text-gray-200 mb-4">
          Artists: {track.artists.map((a) => a.name).join(", ")}
        </p>

        <Image
          src={track.album.images[0]?.url}
          alt={track.name}
          width={400}
          height={400}
          className="rounded-xl mb-6"
        />

        {!videoId ? (
          <button
            onClick={searchYoutube}
            className="px-6 py-2 rounded-full bg-indigo-500 hover:bg-indigo-600 transition text-white font-semibold"
          >
            Play Preview
          </button>
        ) : !audioUrl ? (
          <p className="mt-4 text-gray-200">Loading audio...</p>
        ) : (
          <audio controls autoPlay className="mt-6 w-full max-w-md">
            <source src={audioUrl} type="audio/mpeg" />
            Your browser does not support the audio element.
          </audio>
        )}
      </main>
    </div>
  );
}
