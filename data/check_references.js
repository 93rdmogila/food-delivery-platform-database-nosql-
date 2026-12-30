// Counts documents whose references point to nothing. Every line must show 0.
db = db.getSiblingDB("delivery");
function orphans(coll, from, field, stages = []) {
  const res = db.getCollection(coll).aggregate([
    ...stages,
    { $lookup: { from, localField: field, foreignField: "_id", as: "ref" } },
    { $match: { ref: { $size: 0 } } },
    { $count: "n" }
  ]).toArray();
  print(`${coll}.${field} -> ${from}: ${res.length ? res[0].n : 0} orphans`);
}
orphans("catalog_items", "partners", "partner._id");
orphans("orders", "partners", "partner._id");
orphans("orders", "customers", "customerId");
orphans("orders", "couriers", "courierId", [{ $match: { courierId: { $ne: null } } }]);
orphans("orders", "catalog_items", "items.itemId", [{ $unwind: "$items" }]);
