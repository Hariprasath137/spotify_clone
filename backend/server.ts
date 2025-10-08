import express from "express";
import { spawn } from "child_process";
import path from "path";
import fs from "fs/promises";
import crypto from "crypto";
import { fileURLToPath } from "url";
import cors from "cors";

const app = express();
app.use(express.json());

app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const OUTPUT_DIR = path.resolve(__dirname, "audios");
const EXPIRY_MS = 5 * 60 * 1000;

fs.mkdir(OUTPUT_DIR, { recursive: true }).catch(console.error);

async function cleanupOldFiles() {
  const files = await fs.readdir(OUTPUT_DIR);
  const now = Date.now();
  for (const fname of files) {
    const full = path.join(OUTPUT_DIR, fname);
    const stat = await fs.stat(full);
    if (now - stat.mtimeMs > EXPIRY_MS) {
      await fs.unlink(full).catch((e) => console.error("Cleanup error", e));
    }
  }
}

setInterval(cleanupOldFiles, 60 * 1000);

app.post("/api/download", async (req, res) => {
  const { videoUrl } = req.body;
  if (!videoUrl) {
    return res.status(400).json({ error: "Missing videoUrl" });
  }

  try {
    const id = crypto.randomUUID();
    const outFile = path.join(OUTPUT_DIR, `${id}.mp3`);

    const proc = spawn("yt-dlp", [
      "--extract-audio",
      "--audio-format",
      "mp3",
      "-o",
      outFile,
      videoUrl,
    ]);

    proc.stderr.on("data", (d) =>
      console.error("yt-dlp stderr:", d.toString())
    );
    proc.on("error", (err) => {
      console.error("yt-dlp error:", err);
      res.status(500).json({ error: "Conversion failed" });
    });

    proc.on("close", (code) => {
      if (code !== 0) {
        console.error("yt-dlp exited code:", code);
        return res.status(500).json({ error: "Conversion failed" });
      }

      res.json({ audioPath: `/api/audios/${id}.mp3` });
    });
  } catch (err) {
    console.error("download error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

app.get("/api/audios/:fname", async (req, res) => {
  const fname = req.params.fname;
  const full = path.join(OUTPUT_DIR, fname);

  try {
    await fs.access(full);
    res.setHeader("Content-Type", "audio/mpeg");
    res.sendFile(full);
  } catch (err) {
    res.status(404).json({ error: "File not found" });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
