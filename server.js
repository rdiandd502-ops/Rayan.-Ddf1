import "dotenv/config";
import express from "express";
import OpenAI from "openai";

const app = express();
const port = process.env.PORT || 3000;
app.use(express.json({ limit: "1mb" }));
app.use(express.static("public"));

const client = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

app.post("/api/generate", async (req, res) => {
  try {
    if (!client) {
      return res.status(503).json({
        error: "اتصال هنوز فعال نشده؛ کلید API باید در محیط امن سرور تنظیم شود."
      });
    }

    const command = String(req.body?.command || "").trim();
    if (!command.toLowerCase().startsWith("/photo ")) {
      return res.status(400).json({
        error: "دستور باید با /photo شروع شود؛ مثلاً /photo black hole"
      });
    }

    const prompt = command.slice(7).trim();
    if (!prompt) {
      return res.status(400).json({ error: "بعد از /photo موضوع تصویر را بنویس." });
    }
    if (prompt.length > 800) {
      return res.status(400).json({ error: "توضیح تصویر خیلی طولانی است؛ کوتاه‌ترش کن." });
    }

    const result = await client.images.generate({
      model: "gpt-image-2",
      prompt,
      size: "1024x1024"
    });

    const image = result.data?.[0]?.b64_json;
    if (!image) throw new Error("Image response was empty");
    res.json({ image: `data:image/png;base64,${image}` });
  } catch (error) {
    console.error("Image generation failed:", error);
    res.status(500).json({
      error: "ساخت تصویر انجام نشد. تنظیمات اتصال و وضعیت سرویس را بررسی کن."
    });
  }
});

app.listen(port, () => {
  console.log(`R SPACE is running at http://localhost:${port}`);
});