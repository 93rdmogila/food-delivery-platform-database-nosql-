// Q10 (operation 6). Remove unavailable dishes that nobody has ever ordered,
// so that no order is left pointing to a deleted item.
db = db.getSiblingDB("delivery");
const partnerId = ObjectId("100000000000000000000001");
const ordered = db.orders.distinct("items.itemId", { "partner._id": partnerId });

printjson(db.catalog_items.deleteMany(
  { "partner._id": partnerId, isAvailable: false, _id: { $not: { $in: ordered } } }
));
