import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import dns from 'node:dns';

console.log(" DIAGNOSTIC - Files in models folder:", fs.readdirSync(path.join(process.cwd(), 'models')));
console.log(" DIAGNOSTIC - Current directory:", process.cwd());

// Load environment variables
dotenv.config();

// Set Google DNS to help with connection issues
dns.setServers(['8.8.8.8', '8.8.4.4']);

import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import albumRouter from './routes/albums.js';
import favoritesRouter from './routes/favorites.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// === MongoDB Connection ===
const dbUri = process.env.MONGODB_URI;

if (!dbUri) {
  console.error("MONGODB_URI is not defined in .env file!");
  process.exit(1);
}

mongoose.connect(dbUri)
  .then(() => console.log('Database connection successfully established. (MongoDB Atlas)'))
  .catch((err) => {
    console.error('Database connection error:', err);
    console.log('Make sure your MONGODB_URI is correct in .env');
  });

app.use('/api/albums', albumRouter);
app.use('/api/favorites', favoritesRouter);

app.listen(PORT, () => {
  console.log(`Server running smoothly on port ${PORT}`);
});