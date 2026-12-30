// Q5 (operation 3). Give a ready order to a free courier. Both writes or none.
db = db.getSiblingDB("delivery");
const order = db.orders.findOne({ status: "ready", courierId: null, deliveryMode: { $ne: "pickup" } });
if (!order) throw new Error("no ready order without a courier");
const zones = db.partners.findOne({ _id: order.partner._id }).zones;
const courier = db.couriers.findOne({ currentZone: { $in: zones }, shiftStatus: { $in: ["idle", "delivering"] } });
if (!courier) throw new Error("no free courier in the partner's zones");

const session = db.getMongo().startSession();
session.withTransaction(() => {
  const d = session.getDatabase("delivery");
  const a = d.orders.updateOne(
    { _id: order._id, status: "ready", courierId: null },
    {
      $set: { courierId: courier._id, status: "courier_assigned" },
      $push: { statusHistory: { $each: [{ status: "courier_assigned", at: new Date() }], $slice: -20 } }
    });
  const b = d.couriers.updateOne(
    { _id: courier._id, shiftStatus: { $in: ["idle", "delivering"] } },
    { $set: { shiftStatus: "delivering" } });
  if (a.matchedCount !== 1 || b.matchedCount !== 1) throw new Error("order or courier already taken");
});
session.endSession();

printjson(db.orders.findOne({ _id: order._id }, { status: 1, courierId: 1, statusHistory: 1 }));
