# Lab 4 - Secure Connect and Communication Platform

Web Dev III, Unit 4. A Node.js backend with signup/login, JWT protected notes and a real-time chat.

**Stack:** Node.js, Express, jsonwebtoken, bcrypt, dotenv, Socket.IO, MongoDB (Mongoose)

## How to run

1. `npm install`
2. Copy `.env.example` to `.env` and fill in the values. `MONGO_URI` can be a local MongoDB or an Atlas connection string
3. `npm start`

## API

Protected routes need the header `Authorization: Bearer <token>`.

| Method | Route | Access | Body |
| --- | --- | --- | --- |
| POST | /api/auth/signup | Public | username, email, password |
| POST | /api/auth/login | Public | email, password |
| GET | /api/auth/me | Logged in | |
| GET | /api/notes | Logged in | |
| GET | /api/notes/:id | Owner | |
| POST | /api/notes | Logged in | title, content |
| PUT | /api/notes/:id | Owner | title, content |
| DELETE | /api/notes/:id | Owner | |
| GET | /api/admin/users | Admin | |

## Chat

Sign up two users, open `http://localhost:3000` in two tabs and log in with a different user in each.
Messages show up in both tabs and in the server console.
