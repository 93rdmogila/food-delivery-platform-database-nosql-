// Q6 (operation 5). The five latest orders of a customer, without cancelled ones.
db = db.getSiblingDB("delivery");

printjson(db.orders.find(
  { customerId: ObjectId("300000000000000000000001"), status: { $ne: "cancelled" } },
  { _id: 0, "partner.name": 1, totalAmount: 1, status: 1, createdAt: 1 }
).sort({ createdAt: -1 }).limit(5).toArray());
