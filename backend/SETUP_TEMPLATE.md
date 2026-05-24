# Backend Kurulum Sablonu (StudyHub)

## 1) Bagimliliklari kur
- Backend klasoru icinde `npm install` calistir.

## 2) Ortam dosyasi
- `backend/.env.example` temel alinarak `backend/.env` olustur.
- `.env` dosyasi Git'e eklenmez.

### .env.example icerigi
```
PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/studyhub
JWT_SECRET=change_me
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

## 3) MongoDB Atlas baglantisi
- `MONGO_URI` degerini Atlas connection string olarak ayarla.
- Backend, `backend/config/db.js` icinde `process.env.MONGO_URI` kullanir.

## 4) Port ayari
- Sunucu mutlaka `const PORT = process.env.PORT || 5000` seklinde acilmalidir.
- Sabit port (hardcode) kullanilmaz.

## 5) Sunucuyu calistir (dev)
- `npm run dev`
