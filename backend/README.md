# CommunityHub API — Week 11

Express API backed by MongoDB Atlas and Mongoose. User passwords are hashed with bcrypt, sessions use signed JWTs, and authenticated members can edit or delete their own posts. Admins can moderate any post.

## Setup

1. Install Node.js 18 or newer and create a free MongoDB Atlas cluster.
2. From this directory, run `npm install`.
3. Copy `.env.example` to `.env`, then set `MONGODB_URI` and a random `JWT_SECRET` with at least 32 characters. Keep `.env` out of Git.
4. Run `npm run dev` for development or `npm start` to start the API.

Public registration always creates a member account; to grant admin access, change that user's `role` to `admin` through a trusted MongoDB admin session. The API has no public role-change route. The development-only `GET /api/test/db` route performs a disposable database write, read, and delete; it is disabled when `NODE_ENV=production`.

## Routes

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | API and database status |
| GET | `/api/test/db` | Development only | Verify MongoDB read/write |
| POST | `/api/auth/register` | Public | Validate and register a user |
| POST | `/api/auth/login` | Public | Log in and receive a JWT |
| GET | `/api/posts` | Public | List posts; supports page, limit, author, search, sort |
| GET | `/api/posts/:id` | Public | Read one post |
| POST | `/api/posts` | Bearer token | Create a post for the signed-in user |
| PATCH | `/api/posts/:id` | Owner or admin | Edit a post |
| DELETE | `/api/posts/:id` | Owner or admin | Delete a post and its comments |
| GET | `/api/posts/:id/comments` | Public | List comments |
| POST | `/api/posts/:id/comments` | Bearer token | Add a comment |
| DELETE | `/api/posts/:id/comments/:commentId` | Comment author, post author, or admin | Delete a comment |
| GET | `/api/users/me` | Bearer token | Read own profile |
| PUT | `/api/users/me` | Bearer token | Update own display name or email |
| GET | `/api/users/:id/posts` | Public | List a user's posts |

Comments are stored as MongoDB documents with a reference to their post and author. Empty comments are rejected; comments are listed oldest first. Send protected requests with `Authorization: Bearer <token>`. Missing or invalid tokens return 401, and unauthorized comment deletion returns 403.

## SQL exercise — Task 21.5

Run `sqlite3 communityhub.db < exercises/zubedahassan01-creator/task-21-5.sql` from this directory. The script creates the tables, inserts sample posts and users, and runs the required filtered, ordered query and JOIN.

Choose SQL when records have well-defined relationships, consistency rules, and queries that join related tables. Choose NoSQL when the data shape changes often or documents are naturally self-contained and need to scale flexibly.
