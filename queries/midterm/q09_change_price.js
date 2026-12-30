// Q9 (operation 6). The partner raises a price by 100 KZT and stops selling another dish.
db = db.getSiblingDB("delivery");
const partnerId = ObjectId("100000000000000000000001");
const [first, second] = db.catalog_items.find({ "partner._id": partnerId, isAvailable: true })
  .sort({ title: 1 }).limit(2).toArray();

printjson(db.catalog_items.updateOne({ _id: first._id }, { $inc: { price: 100 } }));
printjson(db.catalog_items.updateOne({ _id: second._id }, { $set: { isAvailable: false } }));
printjson(db.catalog_items.find({ _id: { $in: [first._id, second._id] } },
  { title: 1, price: 1, isAvailable: 1 }).toArray());
