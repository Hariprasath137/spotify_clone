import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Home, Search, PlaySquare, Music, ListMusic } from "lucide-react";
import Link from "next/link";

const navItems = [
  { id: 1, name: "Home", icon: <Home size={20} />, href: "/" },
  { id: 2, name: "Explore", icon: <Search size={20} />, href: "#" },
  { id: 3, name: "Videos", icon: <PlaySquare size={20} />, href: "#" },
  { id: 4, name: "Playlists", icon: <ListMusic size={20} />, href: "#" },
  { id: 5, name: "Tracks", icon: <Music size={20} />, href: "#" },
  { id: 6, name: "Artists", icon: <Music size={20} />, href: "#" },
  { id: 7, name: "Mixes and Radio", icon: <Music size={20} />, href: "#" },
  { id: 8, name: "September", icon: <Music size={20} />, href: "#" },
  { id: 9, name: "Clubbing", icon: <Music size={20} />, href: "#" },
  { id: 10, name: "Chil story2", icon: <Music size={20} />, href: "#" },
  { id: 11, name: "Playlist 342", icon: <Music size={20} />, href: "#" },
  { id: 12, name: "Tracks", icon: <Music size={20} />, href: "#" },
];

export default function Sidebar() {
  return (
    <aside className="hidden md:flex w-60 bg-neutral-900 text-gray-200 h-screen p-4 fixed flex-col justify-between">
      <div>
        <h1 className="text-xl font-bold mb-8 text-white">Music World</h1>
        <ScrollArea className="h-[calc(100%-80px)]">
          <div className="flex flex-col space-y-2">
            {navItems.map((item) => (
              <Link key={item.id} href={item.href}>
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
