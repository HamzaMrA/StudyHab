<!-- README.md - Project overview and setup instructions. -->
# StudyHub
## Açıklama
StudyHub, ogrencilerin ders taglari altinda not alabilecegi, notlarini arayabilecegi ve ders planlamasi yapabilecegi bir not alma ve akademik takip uygulamasidir.

## Kullanilan Teknolojiler
- React.js
- Node.js + Express.js
- MongoDB Atlas (Mongoose ODM)
- JWT + bcrypt
- Axios
- Vercel (Frontend)
- Render (Backend)

## Canli Demo Linkleri
- Frontend: https://studyhub.vercel.app
- Backend:  https://studyhub.onrender.com

## Kurulum Adimlari
1. git clone <repo-url>
2. cd backend ; npm install
3. cd ../frontend ; npm install
4. backend/.env dosyasini olustur ve MONGO_URI, JWT_SECRET degerlerini gir
5. backend: npm run dev
6. frontend: npm start

## Ekran Goruntuleri
- Eklenecek

## API Endpoint Listesi
- POST /api/auth/register
- POST /api/auth/login
- GET  /api/auth/me
- CRUD: /api/tags
- CRUD: /api/notes
- CRUD: /api/events
- CRUD: /api/courses
