import { MongoClient } from "mongodb";

let clientPromise;
let memoryItems = [];

const memoryCollection = {
  find() {
    return {
      sort() {
        return this;
      },
      async toArray() {
        return memoryItems
          .slice()
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .map((item) => ({ ...item }));
      }
    };
  },
  async insertOne(item) {
    memoryItems.push({ ...item });
  },
  async deleteMany() {
    const deletedCount = memoryItems.length;
    memoryItems = [];
    return { deletedCount };
  },
  async insertMany(items) {
    memoryItems.push(...items.map((item) => ({ ...item })));
  },
  async findOneAndUpdate(filter, update) {
    const index = memoryItems.findIndex((item) => item._id === filter._id);
    if (index === -1) return null;
    memoryItems[index] = { ...memoryItems[index], ...update.$set };
    return { ...memoryItems[index] };
  },
  async deleteOne(filter) {
    const index = memoryItems.findIndex((item) => item._id === filter._id);
    if (index === -1) return { deletedCount: 0 };
    memoryItems.splice(index, 1);
    return { deletedCount: 1 };
  }
};

export function initializeMemoryPantry(items) {
  memoryItems = items.map((item) => ({ ...item }));
}

export async function getPantryCollection() {
  if (process.env.PANTRY_STORAGE === "memory") return memoryCollection;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not configured");
  }

  if (!clientPromise) {
    const client = new MongoClient(uri);
    clientPromise = client.connect().then(() => client).catch((error) => {
      clientPromise = undefined;
      throw error;
    });
  }

  const client = await clientPromise;
  const database = process.env.MONGODB_DB
    ? client.db(process.env.MONGODB_DB)
    : client.db();
  return database.collection("pantry_items");
}
