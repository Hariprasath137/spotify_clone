import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Home, Search, PlaySquare, Music, ListMusic } from "lucide-react";
import Link from "next/link";

const navItems = [
  { name: "Home", icon: <Home size={20} />, href: "/" },
  { name: "Explore", icon: <Search size={20} />, href: "#" },
  { name: "Videos", icon: <PlaySquare size={20} />, href: "#" },
  { name: "Playlists", icon: <ListMusic size={20} />, href: "#" },
  { name: "Albums", icon: <Music size={20} />, href: "#" },
];

export default function Sidebar() {
  return (
    <aside className="w-60 bg-neutral-900 text-gray-200 h-screen p-4 fixed flex flex-col justify-between">
      <div>
        <h1 className="text-xl font-bold mb-8 text-white">Music World</h1>
        <ScrollArea className="h-[calc(100%-80px)]">
          <div className="flex flex-col space-y-2">
            {navItems.map((item) => (
              <Link key={item.name} href={item.href}>
                <Button variant="ghost" className="w-full justify-start gap-3">
                  {item.icon}
                  {item.name}
                </Button>
              </Link>
            ))}
          </div>
        </ScrollArea>
      </div>
      <p className="text-xs text-gray-500">© 2025 Music World</p>
    </aside>
  );
}
