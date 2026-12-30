// Read (operation 5): latest orders of a customer.
// Run: node --env-file=.env app/customer-history.js [customerId]
const { ObjectId } = require("mongodb");
const { withDb } = require("./db");

const customerId = new ObjectId(process.argv[2] || "300000000000000000000001");

withDb(async (db) => {
  const orders = await db.collection("orders")
    .find({ customerId }, { projection: { _id: 0, "partner.name": 1, totalAmount: 1, status: 1, createdAt: 1 } })
    .sort({ createdAt: -1 })
    .limit(5)
    .toArray();
  console.table(orders.map((o) => ({
    partner: o.partner.name, total: o.totalAmount, status: o.status, createdAt: o.createdAt.toISOString()
  })));
}).catch((e) => { console.error(e.message); process.exitCode = 1; });
