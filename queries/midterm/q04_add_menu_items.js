// Q4 (operation 6). A partner adds two new dishes; one is not on sale yet.
db = db.getSiblingDB("delivery");
const p = db.partners.findOne({ _id: ObjectId("100000000000000000000001") });
const partner = { _id: p._id, name: p.name, categoryType: p.categoryType, city: p.city };

printjson(db.catalog_items.insertMany([
  { partner, title: "Seasonal Soup", price: 1900, currency: "KZT", isAvailable: true,
    attributes: { spiceLevel: 1, kcal: 320, weightGrams: 350 } },
  { partner, title: "Winter Dessert", price: 1500, currency: "KZT", isAvailable: false,
    attributes: { spiceLevel: 0, kcal: 410, weightGrams: 150 } }
]));
