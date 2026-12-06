# yotor-backend

ዮቶር ቤተ ጉባዔ API — Node.js · Express · MongoDB (Mongoose)

## ማስኬድ
```bash
npm install
cp .env.example .env      # በ .env ውስጥ MONGODB_URI እና ADMIN_KEY ይሙሉ
npm run dev               # http://localhost:5000
```
ማረጋገጫ: http://localhost:5000/api/health → `{"ok":true,"db":true}`

## Environment
| ተለዋዋጭ | መግለጫ |
|---|---|
| `MONGODB_URI` | MongoDB Atlas (ወይም local) connection string |
| `ADMIN_KEY` | ለ `/api/admin/*` የሚያገለግል ረጅም ምስጢራዊ ቁልፍ |
| `CLIENT_ORIGIN` | የ frontend አድራሻ(ዎች)፣ በኮማ የተለዩ |
| `PORT` | ነባሪ 5000 |

## API
| Method | Path | መግለጫ |
|---|---|---|
| POST | `/api/register` | ምዝገባ |
| POST | `/api/contact` | መልእክት |
| GET | `/api/admin/registrations` | ዝርዝር (header `x-admin-key`) |
| PATCH | `/api/admin/registrations/:id` | `{"status":"contacted"}` |
| GET | `/api/admin/messages` | መልእክቶች |

ምሳሌ: `curl -H "x-admin-key: <KEY>" http://localhost:5000/api/admin/registrations`

## ወደ GitHub
```bash
git init
git add .
git commit -m "Initial commit: Yotor backend"
git branch -M main
git remote add origin https://github.com/<username>/yotor-backend.git
git push -u origin main
```
## Deploy (Render)
GitHub repo ያገናኙ → New Web Service → Build `npm install`, Start `npm start` (`render.yaml` ተካትቷል) → ሦስቱን env ተለዋዋጮች ያስገቡ። Atlas ላይ Network Access የ Render IP ይፍቀዱ (ወይም `0.0.0.0/0`)።
