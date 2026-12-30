// Q2 (operation 4). Which restaurant or cafe dishes in Astana cost 1000..3000 KZT
// and are not "Large"? Cheapest first.
db = db.getSiblingDB("delivery");

printjson(db.catalog_items.find(
  {
    $and: [
      { "partner.city": "Astana" },
      { $or: [{ "partner.categoryType": "restaurant" }, { "partner.categoryType": "cafe" }] },
      { price: { $gt: 1000, $lte: 3000 } },
      { title: { $not: /Large/ } },
      { isAvailable: true }
    ]
  },
  { _id: 0, title: 1, price: 1, "partner.name": 1 }
).sort({ price: 1 }).limit(10).toArray());
