// Q1 (operation 1). What can a customer order from this partner right now?
db = db.getSiblingDB("delivery");
const partnerId = ObjectId("100000000000000000000001");

printjson(db.catalog_items.find(
  { "partner._id": partnerId, isAvailable: true },
  { _id: 0, title: 1, price: 1, attributes: 1 }
).sort({ title: 1 }).limit(10).toArray());
