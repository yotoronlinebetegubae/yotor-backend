import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import { Registration, Message } from './models.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.join(__dirname, '.env');
dotenv.config({ path: envPath });

function resolveMongoUri() {
  const fromEnv = (
    process.env.MONGODB_URI ||
    process.env.MONGO_URI ||
    process.env.DATABASE_URL ||
    ''
  ).trim();
  if (/^mongodb(\+srv)?:\/\//.test(fromEnv)) return fromEnv;

  // Fallback if .env has a bare mongodb+srv:// line without a KEY= prefix
  if (fs.existsSync(envPath)) {
    const rawLine = fs
      .readFileSync(envPath, 'utf8')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find((line) => /^mongodb(\+srv)?:\/\//.test(line));
    if (rawLine) return rawLine;
  }

  return fromEnv;
}

const app = express();

app.use(helmet({ contentSecurityPolicy: false }));
// CLIENT_ORIGIN: የ frontend አድራሻ(ዎች)፣ በኮማ ይለያዩ። ለምሳሌ https://yotor.vercel.app,http://localhost:5173
const origins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);
app.use(cors({ origin: origins.length ? origins : true }));
app.use(express.json({ limit: '50kb' }));
app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

const dbReady = () => mongoose.connection.readyState === 1;
const pick = (o, keys) =>
  Object.fromEntries(keys.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
const guard = (fn) => async (req, res) => {
  if (!dbReady()) {
    return res
      .status(503)
      .json({ message: 'አገልግሎቱ ለጊዜው አይገኝም። እባክዎ ቆይተው ይሞክሩ።' });
  }
  try {
    await fn(req, res);
  } catch (e) {
    if (e.name === 'ValidationError') {
      return res.status(400).json({
        message: 'እባክዎ መረጃውን ያስተካክሉ።',
        fields: Object.keys(e.errors),
      });
    }
    console.error(e);
    res.status(500).json({ message: 'ስህተት ተፈጥሯል።' });
  }
};
const admin = (req, res, next) =>
  process.env.ADMIN_KEY && req.get('x-admin-key') === process.env.ADMIN_KEY
    ? next()
    : res.status(401).json({ message: 'አልተፈቀደም' });

app.get('/', (_, res) => res.json({ name: 'Yotor Bete Gubae API', ok: true }));
app.get('/api/health', (_, res) => res.json({ ok: true, db: dbReady() }));

app.post(
  '/api/register',
  guard(async (req, res) => {
    const data = pick(req.body, [
      'role',
      'fullName',
      'contact',
      'country',
      'language',
      'interests',
      'isMinor',
      'guardianName',
      'guardianContact',
      'parish',
      'note',
      'agreed',
    ]);
    await Registration.create(data);
    res.status(201).json({ message: 'ምዝገባዎ ተቀብለናል።' });
  })
);

app.post(
  '/api/contact',
  guard(async (req, res) => {
    await Message.create(pick(req.body, ['name', 'contact', 'subject', 'body']));
    res.status(201).json({ message: 'መልእክትዎ ደርሶናል።' });
  })
);

app.get(
  '/api/admin/registrations',
  admin,
  guard(async (_, res) =>
    res.json(await Registration.find().sort({ createdAt: -1 }).limit(500))
  )
);
app.patch(
  '/api/admin/registrations/:id',
  admin,
  guard(async (req, res) =>
    res.json(
      await Registration.findByIdAndUpdate(
        req.params.id,
        pick(req.body, ['status']),
        { new: true, runValidators: true }
      )
    )
  )
);
app.get(
  '/api/admin/messages',
  admin,
  guard(async (_, res) =>
    res.json(await Message.find().sort({ createdAt: -1 }).limit(500))
  )
);

const port = Number(process.env.PORT) || 5000;
const mongoUri = resolveMongoUri();

if (!/^mongodb(\+srv)?:\/\//.test(mongoUri)) {
  console.warn('MongoDB not connected: Invalid or missing MONGODB_URI in .env');
} else {
  mongoose
    .connect(mongoUri, { serverSelectionTimeoutMS: 8000 })
    .then(() => console.log('MongoDB connected'))
    .catch((e) => console.warn('MongoDB not connected:', e.message));
}

app.listen(port, () => console.log(`API on :${port}`));