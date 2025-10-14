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

// import { NextResponse } from "next/server";
// import { spawn } from "child_process";
// import crypto from "crypto";
// import path from "path";
// import fs from "fs/promises";

// const OUTPUT_DIR = "/tmp";
// const YTDLP_PATH = path.join(process.cwd(), "src/bin/yt-dlp");

// export async function POST(req: Request) {
//   try {
//     const { videoUrl } = await req.json();
//     if (!videoUrl) {
//       return NextResponse.json({ error: "Missing videoUrl" }, { status: 400 });
//     }

//     await fs.mkdir(OUTPUT_DIR, { recursive: true });

//     const id = crypto.randomUUID();
//     const outFile = path.join(OUTPUT_DIR, `${id}.mp3`);

//     console.log("Downloading:", videoUrl);

//     const proc = spawn(YTDLP_PATH, [
//       "--no-playlist",
//       "--extract-audio",
//       "--audio-format",
//       "mp3",
//       "-o",
//       outFile,
//       videoUrl,
//     ]);

//     let stderr = "";
//     proc.stderr.on("data", (data) => {
//       const msg = data.toString();
//       stderr += msg;
//       console.log("yt-dlp:", msg);
//     });

//     await new Promise<void>((resolve, reject) => {
//       proc.on("close", (code) => {
//         if (code === 0) resolve();
//         else reject(new Error(stderr));
//       });
//     });

//     const fileBuffer = await fs.readFile(outFile);
//     const uint8Array = new Uint8Array(fileBuffer);

//     return new NextResponse(uint8Array, {
//       headers: {
//         "Content-Type": "audio/mpeg",
//         "Content-Disposition": `inline; filename="${id}.mp3"`,
//       },
//     });
//   } catch (err) {
//     console.error("yt-dlp failed:", err);
//     return NextResponse.json(
//       { error: "Conversion failed", details: (err as Error).message },
//       { status: 500 }
//     );
//   }
// }

import { NextResponse } from "next/server";
import { spawn } from "child_process";
import path from "path";
import fs from "fs";
import crypto from "crypto";

const YTDLP_PATH = path.join(process.cwd(), "src/bin/yt-dlp");
const FFMPEG_PATH = path.join(process.cwd(), "src/bin/ffmpeg");
const TMP_DIR = "/tmp"; // Serverless temp folder

export async function POST(req: Request) {
  try {
    const { videoUrl } = await req.json();
    if (!videoUrl) {
      return NextResponse.json({ error: "Missing videoUrl" }, { status: 400 });
    }

    if (!fs.existsSync(YTDLP_PATH) || !fs.existsSync(FFMPEG_PATH)) {
      return NextResponse.json(
        { error: "yt-dlp or FFmpeg binary missing" },
        { status: 500 }
      );
    }

    const id = crypto.randomUUID();
    const outFile = path.join(TMP_DIR, `${id}.mp3`);
    console.log("Downloading:", videoUrl);

    const proc = spawn(YTDLP_PATH, [
      "-f",
      "bestaudio",
      "--extract-audio",
      "--audio-format",
      "mp3",
      "--cookies",
      path.join(process.cwd(), "src/bin/cookies.txt"),
      "--ffmpeg-location",
      FFMPEG_PATH,
      "-o",
      outFile,
      videoUrl,
    ]);

    let stderr = "";
    proc.stderr.on("data", (data) => {
      const msg = data.toString();
      stderr += msg;
      console.log("yt-dlp:", msg);
    });

    await new Promise<void>((resolve, reject) => {
      proc.on("close", (code) => {
        if (code === 0) resolve();
        else reject(new Error(stderr));
      });
    });

    const fileBuffer = await fs.promises.readFile(outFile);
    const uint8Array = new Uint8Array(fileBuffer);

    return new NextResponse(uint8Array, {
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
