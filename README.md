# CommunityHub

CommunityHub is a team-built community feed and API. This shared repository is used for Weeks 8–12.

## Frontend

The React frontend lives in `frontend/`. It uses Vite, React function components, and `useState` for the post feed and composer.

Run it with:

```sh
cd frontend
npm install
npm run dev
```

## Backend — Week 11

The Express API lives in `backend/`. It stores posts, users, and comments in MongoDB through Mongoose and includes bcrypt password hashing, JWT authentication, protected profiles, and post ownership checks.

Create a MongoDB Atlas cluster, copy `backend/.env.example` to `backend/.env`, and set `MONGODB_URI` and a random `JWT_SECRET` of at least 32 characters. Then run:

```sh
cd backend
npm install
npm run dev
```

See [backend/README.md](backend/README.md) for the route list, environment details, admin setup, and SQLite exercise instructions. Never commit `.env`.

## SQL and NoSQL

Choose SQL when records have well-defined relationships, consistency rules, and queries that join related tables. Choose NoSQL when the data shape changes often or documents are naturally self-contained and need to scale flexibly. The required SQLite practice is in `backend/exercises/zubedahassan01-creator/task-21-5.sql`.

## Team setup checklist

- Create the shared repository with the exact team naming convention and Node `.gitignore`.
- Add teammates as collaborators; each member must accept the invitation.
- Protect the default branch by requiring pull requests and one approval.
- Open GitHub Issues for profiles, posts, comments, and auth.
- Every contribution goes through a feature branch and reviewed pull request.
- Each member submits the shared repository URL individually each week and adds their own weekly log entry to `CONTRIBUTORS.md` in their own PR.

## Team members

Fill in real names, exact GitHub usernames, and feature ownership after the team is formed. Do not claim contributions for someone who did not make them.

| Name | GitHub username | Role | Feature ownership |
|---|---|---|---|
| To be completed | `lead-username` | Team lead | To be assigned |
| To be completed | `member-username` | Developer | To be assigned |
