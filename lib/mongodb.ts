import mongoose from "mongoose";

function getMongoUri(): string {
  return process.env.MONGODB_URI?.trim() || "";
}

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections growing exponentially
 * during API Route usage.
 */
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  lastError: string | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache || {
  conn: null,
  promise: null,
  lastError: null,
};

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

export async function connectToDatabase(): Promise<typeof mongoose | null> {
  const uri = getMongoUri();
  if (!uri) {
    cached.lastError = "MONGODB_URI environment variable is not set.";
    return null;
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 5000,
    };

    cached.promise = mongoose.connect(uri, opts).then((m) => {
      cached.lastError = null;
      return m;
    });
  }

  try {
    cached.conn = await cached.promise;
    if (mongoose.connection.readyState !== 1) {
      cached.conn = null;
      cached.promise = null;
      return null;
    }
    cached.lastError = null;
  } catch (e: unknown) {
    cached.conn = null;
    cached.promise = null;
    cached.lastError = e instanceof Error ? e.message : String(e);
    console.error("MongoDB connection error:", cached.lastError);
    return null;
  }

  return cached.conn;
}

export function isMongoConfigured(): boolean {
  const uri = getMongoUri();
  return uri.length > 5 && uri.startsWith("mongodb");
}

export function getLastMongoError(): string | null {
  return cached.lastError;
}
