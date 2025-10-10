"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import Section from "@/components/Section";
import { Track } from "@/types/type";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Sidebar from "@/components/Sidebar";

export default function Home() {
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const handler = setTimeout(() => setDebounced(q), 600);
    return () => clearTimeout(handler);
  }, [q]);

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
      const [newArrivalsRes, recommendedRes, recentRes] = await Promise.all([
        fetch("/api/search?q=new"),
        fetch("/api/search?q=pop"),
        fetch("/api/search?q=rock"),
      ]);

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
      <Sidebar />
      <div className="flex-1 ml-60 p-8 pb-20 overflow-y-auto no-scrollbar">
        <div className="mb-8 flex justify-between items-center sticky top-0 z-10 bg-neutral-950 pb-4">
          <div className="flex items-center gap-2">
            <Button
              size="icon"
              variant="secondary"
              className="bg-neutral-800 hover:bg-neutral-700 text-white"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              variant="secondary"
              className="bg-neutral-800 hover:bg-neutral-700 text-white"
            >
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <Input
            type="text"
            placeholder="Search songs..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="bg-neutral-800 text-white border-none w-64 focus:ring-1 focus:ring-neutral-600"
          />
        </div>

        {debounced ? (
          isSearching ? (
            <div className="space-y-4">
              <Skeleton className="h-6 w-1/3 bg-neutral-800" />
              <Skeleton className="h-32 w-full bg-neutral-800" />
              <Skeleton className="h-32 w-full bg-neutral-800" />
            </div>
          ) : searchTracks.length > 0 ? (
            <Section title="Search Results" tracks={searchTracks} />
          ) : (
            <p className="text-gray-400 text-sm">No results found.</p>
          )
        ) : isDefaultLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-6 w-1/3 bg-neutral-800" />
            <Skeleton className="h-32 w-full bg-neutral-800" />
            <Skeleton className="h-32 w-full bg-neutral-800" />
          </div>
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
    </main>
  );
}
