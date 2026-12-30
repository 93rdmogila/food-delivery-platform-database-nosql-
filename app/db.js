const { MongoClient } = require("mongodb");

// opens a connection, runs the work, always closes
async function withDb(work) {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set");
  const client = new MongoClient(process.env.MONGODB_URI);
  try {
    await work(client.db("delivery"));
  } finally {
    await client.close();
  }
}

module.exports = { withDb };
