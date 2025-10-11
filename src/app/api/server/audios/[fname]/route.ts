import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";

const OUTPUT_DIR = path.resolve(process.cwd(), "audios");

interface Params {
  fname: string;
}

export async function GET(_req: Request, { params }: { params: Params }) {
  const { fname } = params; // no need to await
  const full = path.join(OUTPUT_DIR, fname);

  try {
    await fs.access(full);
    const fileBuffer = await fs.readFile(full);
    const uint8Array = new Uint8Array(fileBuffer);

    return new NextResponse(uint8Array, {
      headers: {
        "Content-Type": "audio/mpeg",
      },
    });
  } catch (_err) {
    // prefix _ to ignore ESLint warning
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
}
