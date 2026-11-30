require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/database');

const port = Number(process.env.PORT) || 3000;

async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('Set JWT_SECRET in backend/.env to a random string of at least 32 characters.');
  }

  await connectDB();
  app.listen(port, () => console.log('CommunityHub API listening on port ' + port));
}

start().catch((error) => {
  console.error('Unable to start CommunityHub API:', error.message);
  process.exit(1);
});
