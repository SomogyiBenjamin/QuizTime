import express from 'express'
import cors from 'cors'
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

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


