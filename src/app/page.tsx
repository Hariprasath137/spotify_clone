"use client";

import { Track } from "@/types/type";
import { useState, useEffect } from "react";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

export default function Home() {
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const handler = setTimeout(() => setDebounced(q), 600);
    return () => clearTimeout(handler);
  }, [q]);

  const fetchTracks = async () => {
    if (!debounced.trim()) return { tracks: [] };
    const res = await fetch(`/api/search?q=${encodeURIComponent(debounced)}`);
    await new Promise((r) => setTimeout(r, 1500)); // 1.5s delay
    if (!res.ok) throw new Error("Failed to fetch songs");
    return res.json();
  };

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["tracks", debounced],
    queryFn: fetchTracks,
    enabled: !!debounced.trim(),
  });

  const tracks: Track[] = data?.tracks || [];

  return (
    <main className="min-h-screen bg-yellow-500 text-white flex flex-col">
      <header className="py-10 text-center bg-purple-400 shadow-lg">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
          Music World
        </h1>
        <p className="mt-2 text-indigo-100 text-sm sm:text-base">
          Discover your favorite tracks instantly
        </p>
      </header>

      <section className="max-w-5xl mx-auto px-6 py-10 flex-1 w-full">
        <div className="text-center mb-6">
          <h2 className="text-2xl sm:text-3xl font-semibold text-indigo-200 mb-4">
            Search Song
          </h2>

          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Type song name..."
            className="w-72 sm:w-96 px-4 py-2 rounded-full text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-center"
          />
        </div>

        {isLoading && (
          <p className="text-center text-indigo-300 mt-4 animate-pulse">
            Loading songs...
          </p>
        )}
        {isError && (
          <p className="text-center text-red-300 mt-4">
            Error: {(error as Error).message}
          </p>
        )}

        <div className="grid gap-6 sm:gap-8 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 mt-8">
          {tracks.map((t) => (
            <Link key={t.id} href={`/song/${t.id}`}>
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 shadow-lg hover:scale-[1.02] hover:shadow-indigo-500/20 transition-all cursor-pointer">
                <Image
                  src={t.album.images[0]?.url}
                  alt={t.name}
                  width={400}
                  height={400}
                  className="rounded-xl w-full object-cover"
                />
                <div className="mt-4">
                  <h3 className="font-semibold text-lg truncate">{t.name}</h3>
                  <p className="text-sm text-gray-300 truncate">
                    {t.artists.map((a) => a.name).join(", ")}
                  </p>
                </div>

                {t.preview_url ? (
                  <audio
                    controls
                    src={t.preview_url}
                    className="w-full mt-3 rounded-lg bg-gray-800"
                  />
                ) : (
                  <p className="text-xs text-gray-400 mt-3">
                    No preview available
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>

        {!isLoading && tracks.length === 0 && debounced.trim() && (
          <p className="text-center text-gray-400 mt-10">No songs found 🎧</p>
        )}

        {!isLoading && !debounced.trim() && (
          <p className="text-center text-gray-400 mt-10">
            Start typing to explore millions of songs 🎶
          </p>
        )}
      </section>

      <footer className="text-center py-6 text-gray-700 text-sm border-t border-gray-800">
        Built with ❤️ using Next.js & Spotify API
      </footer>
    </main>
  );
}
