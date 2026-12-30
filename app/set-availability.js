// Write (operation 6): a partner switches a dish on or off.
// Run: node --env-file=.env app/set-availability.js <itemId> <true|false>
const { ObjectId } = require("mongodb");
const { withDb } = require("./db");

const [itemId = "200000000000000000000001", value = "false"] = process.argv.slice(2);

withDb(async (db) => {
  const result = await db.collection("catalog_items")
    .updateOne({ _id: new ObjectId(itemId) }, { $set: { isAvailable: value === "true" } });
  console.log(`matched: ${result.matchedCount}, modified: ${result.modifiedCount}`);
}).catch((e) => { console.error(e.message); process.exitCode = 1; });
