# Smart Expense Tracker — MERN + JWT + Tailwind

Full-stack personal finance application built with React, Node.js, Express, MongoDB/Mongoose and Tailwind CSS.

Features: JWT authentication, bcrypt password hashing, income and expense management, CRUD, dashboard statistics, category/monthly visualizations, transaction history/search/filtering, profile management, responsive Tailwind UI, MongoDB Atlas persistence, REST APIs.

## Run
Backend:
```bash
cd backend
npm install
```
Create `backend/.env`:
```env
PORT=5001
MONGO_URI=YOUR_MONGODB_ATLAS_CONNECTION_STRING
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```
Then `npm run dev`.

Frontend, in another terminal:
```bash
cd frontend
npm install
```
Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:5001/api
```
Then `npm run dev`.

Never commit `.env`.
