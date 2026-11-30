-- Task 21.5: SQL with SQLite
DROP TABLE IF EXISTS posts;
DROP TABLE IF EXISTS users;

CREATE TABLE posts (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL,
  author_id INTEGER NOT NULL,
  created_at TEXT NOT NULL
);

INSERT INTO posts (title, content, category, author_id, created_at) VALUES
  ('Welcome to CommunityHub', 'A place to share useful ideas.', 'community', 1, '2026-11-23T09:00:00Z'),
  ('Learning databases', 'SQLite makes relational queries easy to practise.', 'learning', 2, '2026-11-24T11:30:00Z'),
  ('Building with MongoDB', 'Documents are useful for flexible content.', 'learning', 1, '2026-11-25T14:15:00Z');

-- Filter with WHERE and order newest first.
SELECT id, title, category, created_at
FROM posts
WHERE category = 'learning'
ORDER BY created_at DESC;

CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);

INSERT INTO users (id, name, email) VALUES
  (1, 'Amina', 'amina@example.com'),
  (2, 'Brian', 'brian@example.com');

-- JOIN each post to its author.
SELECT posts.title, users.name AS author, posts.created_at
FROM posts
JOIN users ON users.id = posts.author_id
ORDER BY posts.created_at DESC;
