// An invalid document: price is 0, but the validator requires price >= 1.
db = db.getSiblingDB("delivery");
try {
  db.catalog_items.insertOne({
    partner: { _id: ObjectId(), name: "Test", categoryType: "restaurant", city: "Astana" },
    title: "Free ramen", price: 0, currency: "KZT", isAvailable: true
  });
} catch (e) {
  print(e.message);
  printjson(e.errInfo);
}
