"use client";

import Sidebar from "@/components/Sidebar";
import { Track } from "@/types/type";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useState } from "react";

export default function SongPage() {
  const params = useParams();
  const id = params?.id;

  const [videoId, setVideoId] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  // useEffect(() => {
  //   const fetchTrack = async () => {
  //     try {
  //       if (!id) return;
  //       const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "";
  //       const res = await fetch(`${baseUrl}/api/track?id=${id}`);
  //       if (!res.ok) throw new Error("Failed to fetch track");
  //       const data: { track: Track } = await res.json();
  //       setTrack(data.track);
  //     } catch (err) {
  //       console.error(err);
  //     } finally {
  //       setIsLoading(false);
  //     }
  //   };
  //   fetchTrack();
  // }, [id]);

  const { data: track, isLoading } = useQuery({
    queryKey: ["track", id],
    queryFn: async (): Promise<Track> => {
      if (!id) throw new Error("Track ID is missing");
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "";
      const res = await fetch(`${baseUrl}/api/track?id=${id}`);
      if (!res.ok) throw new Error("Failed to fetch track");
      const data: { track: Track } = await res.json();
      return data.track;
    },
    enabled: !!id,
  });

  const searchYoutube = async () => {
    if (!track) return;

    const query = `${track.name} ${track.artists[0]?.name}`;

    try {
      const res = await fetch(`/api/server/youtube`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });

      const data: { videoId?: string; error?: string } = await res.json();

      if (!data.videoId) {
        alert(data.error || "No YouTube video found");
        return;
      }

      setVideoId(data.videoId);

      const audioResp = await fetch(`/api/server/download`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          videoUrl: `https://www.youtube.com/watch?v=${data.videoId}`,
        }),
      });

      if (!audioResp.ok) {
        const err = await audioResp.text();
        console.error("Download error:", err);
        alert("Audio download failed!");
        return;
      }

      // 3️⃣ Convert stream to Blob, then to Object URL
      const blob = await audioResp.blob();
      const audioBlobUrl = URL.createObjectURL(blob);

      // 4️⃣ Set it to state so <audio> can play it
      setAudioUrl(audioBlobUrl);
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
      <Sidebar />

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
          <div className="mt-6 flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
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
