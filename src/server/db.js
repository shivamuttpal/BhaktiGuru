import mongoose from 'mongoose';

/**
 * One MongoDB connection per serverless instance.
 *
 * Vercel reuses a warm function instance between requests, so the connection
 * is cached on globalThis instead of being opened on every call. (In `next dev`
 * this also survives hot reloads.)
 */
const cached = globalThis.__mongoose || (globalThis.__mongoose = { conn: null, promise: null });

export async function connectDB() {
  if (cached.conn) return cached.conn;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set');
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, { bufferCommands: false, maxPoolSize: 5, serverSelectionTimeoutMS: 8000 })
      .catch((err) => {
        cached.promise = null; // let the next request try again
        throw err;
      });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}
