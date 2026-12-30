// Loads partners and couriers with insertMany (the rest is loaded by mongoimport).
db = db.getSiblingDB("delivery");
const fs = require("fs");
for (const name of ["partners", "couriers"]) {
  const docs = EJSON.parse(fs.readFileSync(`data/out/${name}.json`, "utf8"));
  const result = db.getCollection(name).insertMany(docs);
  print(name + ": " + Object.keys(result.insertedIds).length + " inserted");
}
