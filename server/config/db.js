const { MongoClient } = require('mongodb');
require('dotenv').config();

const dbName = 'shopmate';

let db = null;
let lastDbError = null;
let connectingPromise = null;

const connectDB = async () => {
  if (db) return db;
  if (connectingPromise) return connectingPromise;

  const uri = process.env.MONGO_URI;
  if (!uri) {
    lastDbError = 'MONGO_URI environment variable is not set.';
    console.error('MongoDB Connection Failed:', lastDbError);
    return null;
  }

  connectingPromise = (async () => {
    try {
      const client = new MongoClient(uri, {
        serverSelectionTimeoutMS: 10000,
        family: 4,
      });
      await client.connect();
      db = client.db(dbName);
      lastDbError = null;
      console.log('MongoDB Connected Successfully');
      return db;
    } catch (error) {
      lastDbError = error.message;
      console.error('MongoDB Connection Failed:', error);
      return null;
    } finally {
      connectingPromise = null;
    }
  })();

  return connectingPromise;
};

const connectWithRetry = async (delayMs = 15000) => {
  const connected = await connectDB();
  if (!connected) {
    console.log(`Retrying MongoDB connection in ${delayMs / 1000}s...`);
    setTimeout(() => {
      connectWithRetry(Math.min(delayMs * 2, 60000));
    }, delayMs);
  }
};

const getDB = () => {
  if (!db) {
    throw new Error(
      lastDbError
        ? `Database unavailable: ${lastDbError}`
        : 'Database not initialized. Call connectDB first.'
    );
  }
  return db;
};

const isDBConnected = () => Boolean(db);
const getDBError = () => lastDbError;

module.exports = { connectDB, connectWithRetry, getDB, isDBConnected, getDBError };
