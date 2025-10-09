import Image from "next/image";
import Link from "next/link";
import type { Track } from "@/types/type";

type Props = {
  title: string;
  tracks: Track[];
};

export default function Section({ title, tracks }: Props) {
  return (
    <div className="mb-10">
      <h2 className="text-2xl font-semibold text-white mb-4">{title}</h2>

      <div className="flex gap-6 ">
        {tracks.map((t) => (
          <Link
            key={t.id}
            href={`/song/${t.id}`}
            className="min-w-[180px] max-w-[180px] rounded-xl p-1 transition cursor-pointer flex-shrink-0"
          >
            <Image
              src={t.album.images[0]?.url || "/placeholder.svg"}
              alt={t.name}
              width={180}
              height={180}
              className="rounded-lg mb-3"
            />
            <h3 className="font-medium text-white text-sm truncate">
              {t.name}
            </h3>
            <p className="text-xs text-gray-400 truncate">
              {t.artists.map((a) => a.name).join(", ")}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
