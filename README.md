# SocialPlanet – Mini Social Post App (3W Internship Task 1)

React (Vite) + Node/Express + MongoDB. Features: email/password signup & login (JWT, bcrypt), text/image posts,
public paginated feed (infinite scroll), like/unlike and comments with usernames saved. Only two collections: `users`, `posts`
(likes and comments are embedded in posts).

## Run locally
```bash
cd backend && cp .env.example .env   # fill MONGO_URI and JWT_SECRET
npm install && npm run dev           # http://localhost:5000
cd frontend && cp .env.example .env
npm install && npm run dev           # http://localhost:5173
```

## API
| Method | Route | Auth | Notes |
|---|---|---|---|
| POST | /api/auth/signup, /api/auth/login | – | returns `{token,user}` |
| GET | /api/posts?page=&limit= | – | paginated feed |
| POST | /api/posts | ✔ | `{text?, image?}` |
| POST | /api/posts/:id/like | ✔ | toggles like |
| POST | /api/posts/:id/comments | ✔ | `{text}` |

## Deploy
- **MongoDB Atlas**: create a free cluster, allow access from anywhere, copy the connection string.
- **Render** (backend): root dir `backend`, build `npm install`, start `npm start`. Env: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (the Vercel URL).
- **Vercel/Netlify** (frontend): root dir `frontend`, build `npm run build`, output `dist`. Env: `VITE_API_URL=https://<render-app>.onrender.com/api`.

Images are resized client-side and stored as data URLs in the post document (Render's disk is ephemeral).
