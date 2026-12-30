// Q3 (operation 2). A customer checks out two portions of one dish.
db = db.getSiblingDB("delivery");
const customer = db.customers.findOne({ _id: ObjectId("300000000000000000000001") });
const partner = db.partners.findOne({ _id: ObjectId("100000000000000000000001") });
const item = db.catalog_items.findOne({ "partner._id": partner._id, isAvailable: true });
const now = new Date();

const result = db.orders.insertOne({
  customerId: customer._id,
  courierId: null,
  partner: { _id: partner._id, name: partner.name, categoryType: partner.categoryType, address: partner.address },
  deliveryMode: "delivery",
  deliveryAddress: customer.addresses[0],
  deliverySlot: {
    type: "express", startAt: now, endAt: new Date(now.getTime() + 45 * 60000),
    weatherFactor: 1.25, etaMinutes: 35
  },
  items: [{ itemId: item._id, title: item.title, price: item.price, qty: 2, attributesSnapshot: item.attributes }],
  totalAmount: item.price * 2,
  status: "created",
  statusHistory: [{ status: "created", at: now }],
  createdAt: now
}, { writeConcern: { w: "majority" } });

printjson(result);
printjson(db.orders.findOne({ _id: result.insertedId }));
