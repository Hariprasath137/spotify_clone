"use client";

import Sidebar from "@/components/Sidebar";
import Section from "@/components/Section";
import { Track } from "@/types/type";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";

export default function Home() {
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => setDebounced(q), 600);
    return () => clearTimeout(handler);
  }, [q]);

  // Search query
  const { data: searchData, isLoading: isSearching } = useQuery({
    queryKey: ["tracks", debounced],
    queryFn: async () => {
      if (!debounced.trim()) return { tracks: [] };
      const res = await fetch(`/api/search?q=${encodeURIComponent(debounced)}`);
      if (!res.ok) throw new Error("Failed to fetch songs");
      return res.json();
    },
    enabled: !!debounced.trim(),
  });

  const searchTracks: Track[] = searchData?.tracks || [];

  const { data: defaultData, isLoading: isDefaultLoading } = useQuery({
    queryKey: ["default-tracks"],
    queryFn: async () => {
      // You can make multiple API calls here or a single one
      const newArrivalsRes = await fetch("/api/search?q=new");
      const recommendedRes = await fetch("/api/search?q=pop");
      const recentRes = await fetch("/api/search?q=rock");

      const [newArrivals, recommended, recent] = await Promise.all([
        newArrivalsRes.json(),
        recommendedRes.json(),
        recentRes.json(),
      ]);

      return {
        newArrivals: newArrivals.tracks || [],
        recommended: recommended.tracks || [],
        recent: recent.tracks || [],
      };
    },
  });

  return (
    <main className="flex bg-neutral-950 text-white min-h-screen">
      {/* <Sidebar /> */}

      <div className="flex-1 ml-60 p-8 pb-20 overflow-y-auto no-scrollbar">
        <div className="mb-8 flex justify-between items-center sticky top-0 z-10 bg-neutral-950 pb-4">
          <div className="flex items-center gap-3">
            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-neutral-800 hover:bg-neutral-700 transition">
              <span className="text-lg font-bold text-white">‹</span>
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-neutral-800 hover:bg-neutral-700 transition">
              <span className="text-lg font-bold text-white">›</span>
            </button>
          </div>

          <Input
            type="text"
            placeholder="Search..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="bg-neutral-800 text-white w-64"
          />
        </div>

        {debounced ? (
          isSearching ? (
            <p className="text-gray-400">Loading songs...</p>
          ) : searchTracks.length > 0 ? (
            <Section title="Search Results" tracks={searchTracks} />
          ) : (
            <p className="text-gray-400">No results found.</p>
          )
        ) : isDefaultLoading ? (
          <p className="text-gray-400">Loading sections...</p>
        ) : (
          <>
            <Section
              title="My New Arrivals"
              tracks={defaultData?.newArrivals}
            />
            <Section
              title="Recommended for You"
              tracks={defaultData?.recommended}
            />
            <Section title="Recently Played" tracks={defaultData?.recent} />
          </>
        )}
      </div>

      {/* <PlayerBar /> */}
    </main>
  );
}
