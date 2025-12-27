import express from "express";
import cors from "cors";
import { dirname } from "path";
import { fileURLToPath } from "url";

// Resolve __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// If Node < 18, use node-fetch v2 fallback for ESM via dynamic import
let fetchFn = globalThis.fetch;
if (!fetchFn) {
  try {
    const nodeFetch = await import("node-fetch");
    fetchFn = nodeFetch.default || nodeFetch;
  } catch (e) {
    console.warn("node-fetch not installed; please run 'npm install node-fetch' if running on Node < 18");
  }
}

const fetch = fetchFn;

const app = express();
app.use(cors());
app.use(express.json());

// Serve static frontend files from project root
app.use(express.static(__dirname));

// Add a relaxed Content Security Policy so devtools and local connections work
app.use((req, res, next) => {
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self' 'unsafe-inline' data:; connect-src 'self' http://localhost:3000 http://localhost:11434 ws:; img-src 'self' data:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'"
  );
  next();
});

// POST /api/chat
// Accepts: { message: string, systemPrompt?: string }
// Forwards to Ollama at http://localhost:11434/api/generate and returns { reply }
app.post("/api/chat", async (req, res) => {
  try {
    const userMessage = req.body.message;
    const systemPrompt = req.body.systemPrompt || "You are a helpful assistant.";

    if (!userMessage) {
      return res.status(400).json({ reply: "Message is required" });
    }

    // Combine system prompt and user message into a single prompt for Ollama
    const prompt = `${systemPrompt}\n\nUser: ${userMessage}\nAssistant:`;

    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gemma3:4b",
        prompt: prompt,
        stream: false
      })
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      throw new Error(`Ollama HTTP error ${response.status} ${text}`);
    }

    const data = await response.json();
    console.log("Ollama raw response:", data);

    // Ollama responses may vary; try several common shapes
    const reply = data?.response || data?.results?.[0]?.content || data?.[0]?.content || "Ollama returned no response.";

    res.json({ reply });

  } catch (error) {
    console.error("❌ Ollama Server Error:", error);
    res.status(500).json({ reply: "Ollama server error" });
  }
});

app.listen(3000, () => {
  console.log("🚀 Ollama proxy server running at http://localhost:3000");
});
