import express from 'express'
import cors from 'cors'
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import { json } from 'stream/consumers'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config();
const port = 4000;

const app = express()
app.use(cors())
app.use(express.json())

const uploadDir = path.join(__dirname, 'public', 'files')
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    let orig = path.basename(file.originalname || 'upload.csv')
    if (!orig.toLowerCase().endsWith('.csv')) orig = `${orig}.csv`
    const targetPath = path.join(uploadDir, orig)
    if (fs.existsSync(targetPath)) {
      const parsed = path.parse(orig)
      orig = `${parsed.name}-${Date.now()}${parsed.ext || '.csv'}`
    }
    cb(null, orig)
  }
})

const upload = multer({ storage })

app.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file' })
  res.json({ ok: true, filename: req.file.filename, originalName: req.file.originalname })
})

app.use('/files', express.static(uploadDir))

app.listen(4000, () => console.log('Server listening on http://localhost:4000'))


//ChatGPT Integráció -- Esetleg későbbre

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post('/chat', async (req, res) => {
  try {
    const { question } = req.body;

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

    // A prompt összeállítása (System prompt + User question)
    const prompt = `Egy segítőkész, kreatív asszisztens vagy. A felhasználó a választ minnél gyorsabban várja, ezért a gyorsaságra törekszel. A felhasználó kérdése: ${question}`;

    // Generálás indítása
    const result = await model.generateContent({
  contents: [{ role: "user", parts: [{ text: prompt }]}],
  generationConfig: {
    temperature: 0.3,     // Maradhat a kreativitás
  },
});
    const response = await result.response;
    const text = response.text();

    // Visszaküldés a Reactnek (ugyanaz a formátum, mint eddig!)
    res.json({ answer: text });

  } catch (error) {
    console.error("Hiba a Gemini hívás közben:", error);
    res.status(500).json({ error: 'Szerver hiba' });
  }
});

app.listen(port, () => {
  console.log(`Gemini Backend szerver fut: http://localhost:${port}`);
});