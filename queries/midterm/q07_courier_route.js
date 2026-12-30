// Q7 (operation 7). Active orders of a courier, with the customer's contact
// (follows the reference customerId with $lookup).
db = db.getSiblingDB("delivery");
const busy = db.orders.findOne({ status: { $in: ["courier_assigned", "picked_up"] } });

printjson(db.orders.aggregate([
  { $match: { courierId: busy.courierId, status: { $in: ["courier_assigned", "picked_up"] } } },
  { $sort: { createdAt: 1 } },
  { $lookup: { from: "customers", localField: "customerId", foreignField: "_id", as: "customer" } },
  { $unwind: "$customer" },
  { $project: { _id: 0, status: 1, "partner.address.street": 1, "deliveryAddress.street": 1,
      "customer.fullName": 1, "customer.phone": 1 } }
]).toArray());
