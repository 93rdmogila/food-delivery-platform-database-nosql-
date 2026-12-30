// Q11 (operations 1 and 4: keeps the copied partner name correct).
// Old orders keep the name they had at checkout.
db = db.getSiblingDB("delivery");
const partnerId = ObjectId("100000000000000000000002");
const name = "Nomad Coffee House";

const session = db.getMongo().startSession();
session.withTransaction(() => {
  const d = session.getDatabase("delivery");
  printjson(d.partners.updateOne({ _id: partnerId }, { $set: { name, updatedAt: new Date() } }));
  printjson(d.catalog_items.updateMany({ "partner._id": partnerId }, { $set: { "partner.name": name } }));
});
session.endSession();
