import { MongoClient, MongoClientOptions, ServerApiVersion } from 'mongodb';

const uri = process.env.MONGODB_URI;

if (!uri) {
  console.warn('MONGODB_URI is not set. Order saving to MongoDB will be skipped.');
}

const options: MongoClientOptions = {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
};

declare global {
  // eslint-disable-next-line no-var
  var _mongoClient: MongoClient | undefined;
}

/**
 * Cached MongoDB client for serverless (Next.js). Reuses the same client across requests.
 */
export async function getMongoClient(): Promise<MongoClient> {
  if (!uri) {
    throw new Error('MONGODB_URI is not set. Add it to .env.local');
  }
  if (global._mongoClient) {
    return global._mongoClient;
  }
  const client = new MongoClient(uri, options);
  await client.connect();
  global._mongoClient = client;
  return client;
}

export function getDb(dbName = 'silverlobster') {
  return getMongoClient().then((client) => client.db(dbName));
}

export const TRANSACTIONS_COLLECTION = 'transactions';
