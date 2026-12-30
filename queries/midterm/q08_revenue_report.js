// Q8 (operation 8). Top partners by revenue in December 2026.
db = db.getSiblingDB("delivery");

printjson(db.orders.aggregate([
  { $match: { status: "delivered",
      createdAt: { $gt: ISODate("2026-12-01T00:00:00Z"), $lte: ISODate("2026-12-31T23:59:59Z") } } },
  { $group: { _id: "$partner._id", name: { $first: "$partner.name" },
      orders: { $sum: 1 }, revenue: { $sum: "$totalAmount" } } },
  { $sort: { revenue: -1 } },
  { $limit: 5 }
]).toArray());
