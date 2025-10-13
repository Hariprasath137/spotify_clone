// import { NextResponse } from "next/server";
// import path from "path";
// import fs from "fs/promises";
// import type { NextRequest } from "next/server";

// const OUTPUT_DIR = path.resolve(process.cwd(), "audios");

// export async function GET(
//   req: NextRequest,
//   context: { params: Promise<{ fname: string }> }
// ) {
//   const { fname } = await context.params;
//   const full = path.join(OUTPUT_DIR, fname);

//   try {
//     await fs.access(full);
//     const fileBuffer = await fs.readFile(full);
//     const uint8Array = new Uint8Array(fileBuffer);

//     return new NextResponse(uint8Array, {
//       headers: {
//         "Content-Type": "audio/mpeg",
//       },
//     });
//   } catch (_err) {
//     return NextResponse.json({ error: "File not found" }, { status: 404 });
//   }
// }

import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import type { NextRequest } from "next/server";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ fname: string }> }
) {
  const { fname } = await context.params;
  const full = path.join("/tmp", fname); // ✅ /tmp is writable

  try {
    await fs.access(full);
    const fileBuffer = await fs.readFile(full);
    const uint8Array = new Uint8Array(fileBuffer);
    return new NextResponse(uint8Array, {
      headers: { "Content-Type": "audio/mpeg" },
    });
  } catch {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
}
