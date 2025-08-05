import { MongoClient, GridFSBucket } from 'mongodb';

if (!process.env.MONGODB_URI) {
  console.warn('MONGODB_URI not found in environment variables. Using default localhost connection.');
}

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/personal-diary';
const options = {};

let client;
let clientPromise;

if (process.env.NODE_ENV === 'development') {
  // In development mode, use a global variable so that the value
  // is preserved across module reloads caused by HMR (Hot Module Replacement).
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri, options);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  // In production mode, it's best to not use a global variable.
  client = new MongoClient(uri, options);
  clientPromise = client.connect();
}

// Export a module-scoped MongoClient promise. By doing this in a
// separate module, the client can be shared across functions.
export default clientPromise;

// GridFS bucket for image storage
export async function getGridFSBucket() {
  const client = await clientPromise;
  const db = client.db(process.env.MONGODB_DB || 'personal-diary');
  return new GridFSBucket(db, { bucketName: 'images' });
}

// Database collections
export async function getCollection(collectionName) {
  const client = await clientPromise;
  const db = client.db(process.env.MONGODB_DB || 'personal-diary');
  return db.collection(collectionName);
}

// Initialize database indexes
export async function initializeDatabase() {
  const client = await clientPromise;
  const db = client.db(process.env.MONGODB_DB || 'personal-diary');
  
  // Create text index for search functionality
  await db.collection('entries').createIndex(
    { title: 'text', description: 'text', tag: 'text' },
    { name: 'text_search_index' }
  );
  
  // Create indexes for better query performance
  await db.collection('entries').createIndex({ userId: 1, createdAt: -1 });
  await db.collection('sessions').createIndex({ userId: 1, expiresAt: 1 });
  await db.collection('sessions').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
} 