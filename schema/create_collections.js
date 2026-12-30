// Creates the five collections with $jsonSchema validators (empty database).
// Run: mongosh "$MONGODB_URI" --file schema/create_collections.js
db = db.getSiblingDB("delivery");

const str = { bsonType: "string", minLength: 1 };
const id = { bsonType: "objectId" };
const date = { bsonType: "date" };
const bool = { bsonType: "bool" };
const num = (minimum, maximum) =>
  Object.assign({ bsonType: "number", minimum }, maximum === undefined ? {} : { maximum });
const int = (minimum) => ({ bsonType: "int", minimum });
const obj = (required, properties) => ({ bsonType: "object", required, properties });
const list = (items, minItems, maxItems) => ({ bsonType: "array", items, minItems, maxItems });
const oneOf = (...values) => ({ enum: values });

const CATEGORY = oneOf("restaurant", "cafe", "pharmacy", "grocery", "flower_shop");
const MODE = oneOf("delivery", "pickup", "scheduled");
const STATUS = oneOf("created", "accepted", "preparing", "ready",
  "courier_assigned", "picked_up", "delivered", "cancelled");
const phone = { bsonType: "string", pattern: "^\\+7[0-9]{10}$" };
const email = { bsonType: "string", pattern: "^[^@\\s]+@[^@\\s]+\\.[a-z]+$" };
const auth = obj(["passwordHash", "isVerified"], { passwordHash: str, isVerified: bool });
const lat = num(-90, 90);
const lng = num(-180, 180);
const point = obj(["street", "lat", "lng"], { street: str, lat, lng });
const address = obj(["label", "city", "street", "lat", "lng"],
  { label: str, city: str, street: str, lat, lng });

function create(name, schema) {
  db.createCollection(name, {
    validator: { $jsonSchema: schema },
    validationLevel: "strict",
    validationAction: "error"
  });
  print("created " + name);
}

create("partners", obj(
  ["name", "categoryType", "city", "address", "zones", "deliveryModes", "isActive", "contactEmail", "auth", "updatedAt"],
  {
    name: { bsonType: "string", minLength: 1, maxLength: 100 },
    categoryType: CATEGORY,
    city: str,
    address: point,
    zones: list(str, 1, 20),
    deliveryModes: list(MODE, 1, 3),
    deliverySlots: list(obj(["slotId", "type", "startTime", "endTime"], {
      slotId: str,
      type: oneOf("scheduled"),
      startTime: { bsonType: "string", pattern: "^[0-2][0-9]:[0-5][0-9]$" },
      endTime: { bsonType: "string", pattern: "^[0-2][0-9]:[0-5][0-9]$" }
    }), 0, 24),
    ratingSummary: obj(["avg", "count"], { avg: num(0, 5), count: int(0) }),
    isActive: bool,
    contactEmail: email,
    auth,
    updatedAt: date
  }));

create("catalog_items", obj(
  ["partner", "title", "price", "currency", "isAvailable"],
  {
    partner: obj(["_id", "name", "categoryType", "city"],
      { _id: id, name: str, categoryType: CATEGORY, city: str }),
    title: { bsonType: "string", minLength: 1, maxLength: 150 },
    price: int(1),
    currency: oneOf("KZT"),
    isAvailable: bool,
    attributes: {
      bsonType: "object",
      properties: {
        spiceLevel: { bsonType: "int", minimum: 0, maximum: 3 },
        kcal: int(0),
        weightGrams: int(1),
        dosageMg: int(1),
        stemLengthCm: int(1)
      }
    }
  }));

create("customers", obj(
  ["fullName", "phone", "email", "auth", "defaultDeliveryMode", "createdAt"],
  {
    fullName: str,
    phone,
    email,
    auth,
    defaultDeliveryMode: MODE,
    addresses: list(address, 0, 8),
    createdAt: date
  }));

create("couriers", obj(
  ["fullName", "phone", "email", "auth", "vehicleType", "shiftStatus"],
  {
    fullName: str,
    phone,
    email,
    auth,
    vehicleType: oneOf("walk", "bike", "moto", "car"),
    shiftStatus: oneOf("offline", "idle", "delivering"),
    currentZone: str,
    ratingAvg: num(0, 5)
  }));

const orderSchema = obj(
  ["customerId", "courierId", "partner", "deliveryMode", "deliveryAddress", "deliverySlot",
    "items", "totalAmount", "status", "statusHistory", "createdAt"],
  {
    customerId: id,
    courierId: { bsonType: ["objectId", "null"] },
    partner: obj(["_id", "name", "categoryType", "address"],
      { _id: id, name: str, categoryType: CATEGORY, address: point }),
    deliveryMode: MODE,
    deliveryAddress: { bsonType: ["object", "null"] },
    deliverySlot: obj(["type", "startAt", "endAt", "weatherFactor", "etaMinutes"], {
      type: oneOf("express", "scheduled"),
      startAt: date,
      endAt: date,
      weatherFactor: num(1),
      etaMinutes: int(1)
    }),
    items: list(obj(["itemId", "title", "price", "qty"], {
      itemId: id,
      title: str,
      price: int(1),
      qty: int(1),
      attributesSnapshot: { bsonType: "object" }
    }), 1, 50),
    totalAmount: int(0),
    status: STATUS,
    statusHistory: list(obj(["status", "at"], { status: STATUS, at: date }), 1, 20),
    createdAt: date
  });
// pickup has no address; delivery and scheduled must have a full one
orderSchema.anyOf = [
  { properties: { deliveryMode: oneOf("pickup"), deliveryAddress: { bsonType: "null" } } },
  { properties: { deliveryMode: oneOf("delivery", "scheduled"), deliveryAddress: address } }
];
create("orders", orderSchema);
