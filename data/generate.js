// Generates data/out/*.json (Extended JSON). Same seed, same data.
// Run: node data/generate.js
const fs = require("fs");
const path = require("path");

let seed = 2526;
function rnd() { // small seeded generator (mulberry32)
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const between = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (arr) => arr[between(0, arr.length - 1)];
// popular elements are first in the array: weight 1/(position+1)^skew
function popular(arr, skew = 1) {
  const weight = (i) => 1 / Math.pow(i + 1, skew);
  const total = arr.reduce((s, _, i) => s + weight(i), 0);
  let r = rnd() * total;
  for (let i = 0; i < arr.length; i++) {
    r -= weight(i);
    if (r <= 0) return arr[i];
  }
  return arr[arr.length - 1];
}
const oid = (type, n) => ({ $oid: type + n.toString(16).padStart(23, "0") });
const date = (ms) => ({ $date: new Date(ms).toISOString() });
const MIN = 60000, DAY = 86400000;
const START = Date.parse("2026-07-01T00:00:00Z");
const NOW = Date.parse("2026-12-28T12:00:00Z");

const CITIES = {
  Astana: { zones: ["Esil", "Nura", "Almaty", "Saryarka"], lat: 51.13, lng: 71.43,
    streets: ["Mangilik El", "Kabanbay Batyr", "Syganak", "Turan", "Abay"] },
  Almaty: { zones: ["Medeu", "Bostandyk"], lat: 43.24, lng: 76.91,
    streets: ["Dostyk", "Satpayev", "Al-Farabi", "Tole Bi"] }
};
const FIRST = ["Dias", "Timur", "Aruzhan", "Madina", "Alikhan", "Dana", "Nursultan", "Aigerim", "Yerlan", "Kamila", "Arman", "Zhanel"];
const LAST = ["Nurpeisov", "Sadykov", "Akhmetov", "Omarov", "Kenzhebek", "Tulegen", "Iskakov", "Serikov", "Abenov", "Mukhtarov"];
const CATALOG = {
  restaurant: ["Tonkotsu Ramen", "Plov", "Beshbarmak", "Burger", "Manty", "Lagman", "Pizza", "Sushi Set"],
  cafe: ["Cappuccino", "Cheesecake", "Croissant", "Latte", "Sandwich", "Brownie"],
  pharmacy: ["Paracetamol", "Ibuprofen", "Vitamin C", "Throat Lozenges", "Loratadine"],
  grocery: ["Milk", "Bread", "Eggs", "Apples", "Rice", "Kefir", "Cheese"],
  flower_shop: ["Red Roses", "Tulips", "Peonies", "Chrysanthemums", "Lilies"]
};
const coord = (base) => Number((base + (rnd() - 0.5) * 0.1).toFixed(4));
const phone = (n) => "+77" + String(700000000 + n);
const hash = (n) => "$2b$10$examplehash" + String(n).padStart(8, "0");

function attributes(category) {
  if (category === "restaurant" || category === "cafe")
    return { spiceLevel: between(0, 3), kcal: between(150, 900), weightGrams: between(100, 600) };
  if (category === "pharmacy") return { dosageMg: pick([100, 200, 400, 500]) };
  if (category === "flower_shop") return { stemLengthCm: between(30, 70) };
  return { weightGrams: between(100, 2000) };
}

// partners
const categories = Object.keys(CATALOG);
const partners = [];
for (let n = 1; n <= 50; n++) {
  const city = n % 5 === 0 ? "Almaty" : "Astana";
  const c = CITIES[city];
  const category = categories[(n - 1) % categories.length];
  partners.push({
    _id: oid("1", n), name: `${pick(["Steppe", "Nomad", "Baiterek", "Tulip", "Alatau"])} ${category.replace("_", " ")} ${n}`,
    categoryType: category, city,
    address: { street: `${pick(c.streets)} ${between(1, 90)}`, lat: coord(c.lat), lng: coord(c.lng) },
    zones: c.zones.slice(0, between(1, c.zones.length)),
    deliveryModes: ["delivery", "pickup", "scheduled"],
    deliverySlots: [
      { slotId: "S1", type: "scheduled", startTime: "12:00", endTime: "13:00" },
      { slotId: "S2", type: "scheduled", startTime: "19:00", endTime: "20:00" }
    ],
    ratingSummary: { avg: Number((3.5 + rnd() * 1.5).toFixed(1)), count: between(5, 500) },
    isActive: true, contactEmail: `partner${n}@example.kz`,
    auth: { passwordHash: hash(n), isVerified: true }, updatedAt: date(NOW - between(1, 60) * DAY)
  });
}

// catalog items: 20 per partner
const items = [];
const itemsOf = {};
for (const p of partners) {
  itemsOf[p._id.$oid] = [];
  for (let i = 0; i < 20; i++) {
    const names = CATALOG[p.categoryType];
    const item = {
      _id: oid("2", items.length + 1),
      partner: { _id: p._id, name: p.name, categoryType: p.categoryType, city: p.city },
      title: `${names[i % names.length]} ${["Classic", "Large", "Premium", "Mini"][Math.floor(i / names.length) % 4]}`,
      price: between(4, 90) * 100, currency: "KZT", isAvailable: rnd() > 0.08,
      attributes: attributes(p.categoryType)
    };
    items.push(item);
    itemsOf[p._id.$oid].push(item);
  }
}

// customers
const customers = [];
for (let n = 1; n <= 300; n++) {
  const city = n % 5 === 0 ? "Almaty" : "Astana";
  const c = CITIES[city];
  const addresses = [];
  for (let i = 0, k = between(1, 3); i < k; i++) {
    addresses.push({ label: ["Home", "Work", "Other"][i], city,
      street: `${pick(c.streets)} ${between(1, 90)}, apt ${between(1, 200)}`, lat: coord(c.lat), lng: coord(c.lng) });
  }
  customers.push({
    _id: oid("3", n), fullName: `${pick(FIRST)} ${pick(LAST)}`, phone: phone(n), email: `customer${n}@example.kz`,
    auth: { passwordHash: hash(1000 + n), isVerified: true },
    defaultDeliveryMode: pick(["delivery", "delivery", "pickup", "scheduled"]),
    addresses, createdAt: date(START - between(1, 200) * DAY)
  });
}

// couriers
const couriers = [];
for (let n = 1; n <= 40; n++) {
  const city = n % 5 === 0 ? "Almaty" : "Astana";
  couriers.push({
    _id: oid("4", n), fullName: `${pick(FIRST)} ${pick(LAST)}`, phone: phone(100000 + n), email: `courier${n}@example.kz`,
    auth: { passwordHash: hash(2000 + n), isVerified: true },
    vehicleType: pick(["walk", "bike", "moto", "car"]), shiftStatus: pick(["idle", "idle", "offline"]),
    currentZone: pick(CITIES[city].zones), ratingAvg: Number((4 + rnd()).toFixed(1)), city
  });
}

// orders: the last 60 are still active
const FLOW = ["created", "accepted", "preparing", "ready", "courier_assigned", "picked_up", "delivered"];
const orders = [];
const TOTAL = 3000, ACTIVE = 60;
for (let n = 1; n <= TOTAL; n++) {
  const active = n > TOTAL - ACTIVE;
  const customer = popular(customers, 0.6);
  const city = customer.addresses[0].city;
  const partner = popular(partners.filter((p) => p.city === city));
  const mode = pick(["delivery", "delivery", "delivery", "pickup", "scheduled"]);
  const createdAt = active
    ? NOW - between(1, 60) * MIN
    : START + Math.floor(rnd() * (NOW - DAY - START));

  const available = itemsOf[partner._id.$oid].filter((i) => i.isAvailable);
  const chosen = new Set();
  for (let i = 0, k = between(1, 4); i < k; i++) chosen.add(popular(available));
  const lines = [...chosen].map((i) => ({
    itemId: i._id, title: i.title, price: i.price,
    qty: rnd() < 0.8 ? 1 : between(2, 3), attributesSnapshot: i.attributes
  }));

  // how far the order got
  let flow = mode === "pickup" ? ["created", "accepted", "preparing", "ready", "delivered"] : FLOW;
  let history;
  if (active) history = flow.slice(0, between(1, flow.length - 1));
  else if (rnd() < 0.06) history = ["created", "cancelled"];
  else history = flow;
  const status = history[history.length - 1];

  let courierId = null;
  if (mode !== "pickup" && history.includes("courier_assigned")) {
    const courier = popular(couriers.filter((c) => c.city === city));
    courierId = courier._id;
  }

  const eta = between(20, 60);
  orders.push({
    _id: oid("5", n), customerId: customer._id, courierId,
    partner: { _id: partner._id, name: partner.name, categoryType: partner.categoryType, address: partner.address },
    deliveryMode: mode,
    deliveryAddress: mode === "pickup" ? null : pick(customer.addresses),
    deliverySlot: {
      type: mode === "scheduled" ? "scheduled" : "express",
      startAt: date(createdAt + (mode === "scheduled" ? 180 : 5) * MIN),
      endAt: date(createdAt + (mode === "scheduled" ? 240 : eta + 10) * MIN),
      weatherFactor: pick([1, 1, 1, 1.25, 1.5]), etaMinutes: eta
    },
    items: lines,
    totalAmount: lines.reduce((s, l) => s + l.price * l.qty, 0),
    status,
    statusHistory: history.map((s, i) => ({ status: s, at: date(createdAt + i * 6 * MIN) })),
    createdAt: date(createdAt)
  });
}

// make sure a few orders are waiting for a courier (needed by q05)
orders.slice(-5).forEach((o) => {
  if (o.deliveryMode === "pickup") return;
  o.status = "ready";
  o.courierId = null;
  o.statusHistory = FLOW.slice(0, 4).map((s, i) => ({ status: s, at: date(Date.parse(o.createdAt.$date) + i * 6 * MIN) }));
});

// a courier is "delivering" only while holding an active order
couriers.forEach((c) => {
  const busy = orders.some((o) => o.courierId && o.courierId.$oid === c._id.$oid &&
    ["courier_assigned", "picked_up"].includes(o.status));
  if (busy) c.shiftStatus = "delivering";
  delete c.city;
});
const out = path.join(__dirname, "out");
fs.mkdirSync(out, { recursive: true });
for (const [name, docs] of Object.entries({ partners, catalog_items: items, customers, couriers, orders })) {
  fs.writeFileSync(path.join(out, name + ".json"), JSON.stringify(docs, null, 1));
  console.log(name, docs.length);
}
