"use client";

import { Play, SkipBack, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PlayerBar() {
  return (
    <div className="fixed bottom-0 left-0 md:left-60 right-0 z-30 bg-neutral-900 text-white px-6 py-3 flex items-center justify-between border-t border-neutral-800">
      <div>
        <h4 className="text-sm font-semibold">Angel</h4>
        <p className="text-xs text-gray-400">The XX</p>
      </div>

      <div className="flex items-center gap-5">
        <Button variant="ghost" className="p-1">
          <SkipBack size={20} />
        </Button>
        <Button className="p-2 rounded-full bg-white text-black">
          <Play size={28} />
        </Button>
        <Button variant="ghost" className="p-1">
          <SkipForward size={20} />
        </Button>
      </div>

      <div className="w-1/3 bg-gray-700 h-1 rounded-full overflow-hidden">
        <div className="bg-white h-1 w-1/4" />
      </div>
    </div>
  );
}
