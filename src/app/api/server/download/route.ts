// import { NextResponse } from "next/server";
// import { spawn } from "child_process";
// import path from "path";
// import fs from "fs/promises";
// import crypto from "crypto";

// // const OUTPUT_DIR = path.resolve(process.cwd(), "audios");
// const OUTPUT_DIR = "/tmp/audios";

// const EXPIRY_MS = 5 * 60 * 1000;

// // fs.mkdir(OUTPUT_DIR, { recursive: true }).catch(console.error);
// await fs.mkdir(OUTPUT_DIR, { recursive: true });

// setInterval(async () => {
//   const files = await fs.readdir(OUTPUT_DIR);
//   const now = Date.now();
//   for (const fname of files) {
//     const full = path.join(OUTPUT_DIR, fname);
//     const stat = await fs.stat(full);
//     if (now - stat.mtimeMs > EXPIRY_MS) {
//       await fs.unlink(full).catch(console.error);
//     }
//   }
// }, 60 * 1000);

// interface DownloadRequest {
//   videoUrl?: string;
// }

// export async function POST(req: Request) {
//   try {
//     const body: DownloadRequest = await req.json();

//     if (!body.videoUrl) {
//       return NextResponse.json({ error: "Missing videoUrl" }, { status: 400 });
//     }

//     const id = crypto.randomUUID();
//     const outFile = path.join(OUTPUT_DIR, `${id}.mp3`);

//     const proc = spawn("yt-dlp", [
//       "--extract-audio",
//       "--audio-format",
//       "mp3",
//       "-o",
//       outFile,
//       body.videoUrl,
//     ]);

//     let errorOutput = "";
//     proc.stderr.on("data", (d) => (errorOutput += d.toString()));

//     return new Promise<NextResponse>((resolve) => {
//       proc.on("close", (code) => {
//         if (code !== 0) {
//           console.error("yt-dlp failed:", errorOutput);
//           resolve(
//             NextResponse.json({ error: "Conversion failed" }, { status: 500 })
//           );
//         } else {
//           resolve(
//             NextResponse.json({ audioPath: `/api/server/audios/${id}.mp3` })
//           );
//         }
//       });
//     });
//   } catch (err) {
//     console.error("Download error:", err);
//     return NextResponse.json({ error: "Server error" }, { status: 500 });
//   }
// }

import { NextResponse } from "next/server";
import { spawn } from "child_process";
import crypto from "crypto";
import path from "path";
import fs from "fs";

const YTDLP_PATH = path.join(process.cwd(), "src/bin/yt-dlp");

export async function POST(req: Request) {
  try {
    const { videoUrl } = await req.json();
    if (!videoUrl)
      return NextResponse.json({ error: "Missing videoUrl" }, { status: 400 });

    if (!fs.existsSync(YTDLP_PATH))
      return NextResponse.json(
        { error: "yt-dlp binary missing" },
        { status: 500 }
      );

    // Generate unique ID (optional)
    const id = crypto.randomUUID();
    console.log("Downloading:", videoUrl);

    // Run yt-dlp and stream audio output directly
    const proc = spawn(YTDLP_PATH, [
      "--no-playlist",
      "--no-warnings",
      "--ignore-errors",
      "--extract-audio",
      "--audio-format",
      "mp3",
      "-o",
      "-", // send to stdout instead of file
      videoUrl,
    ]);

    let stderr = "";
    proc.stderr.on("data", (data) => {
      const msg = data.toString();
      stderr += msg;
      console.log("yt-dlp:", msg);
    });

    const stream = new ReadableStream({
      start(controller) {
        proc.stdout.on("data", (chunk) => controller.enqueue(chunk));
        proc.stdout.on("end", () => controller.close());
        proc.on("error", (err) => {
          console.error("yt-dlp error:", err);
          controller.error(err);
        });
      },
    });

    // Return audio as a stream response
    return new NextResponse(stream, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Disposition": `inline; filename="${id}.mp3"`,
      },
    });
  } catch (err) {
    console.error("yt-dlp failed:", err);
    return NextResponse.json(
      { error: "Conversion failed", details: (err as Error).message },
      { status: 500 }
    );
  }
}
