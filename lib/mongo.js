const { MongoClient } = require("mongodb");

let clientPromise;

async function getInquiriesCollection() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MongoDB is not configured.");

  if (!clientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 5,
      maxIdleTimeMS: 50000,
      serverSelectionTimeoutMS: 10000
    });
    clientPromise = client.connect().catch(function (error) {
      clientPromise = undefined;
      throw error;
    });
  }

  const client = await clientPromise;
  const database = process.env.MONGODB_DB || "solvera";
  return client.db(database).collection("inquiries");
}

module.exports = { getInquiriesCollection };