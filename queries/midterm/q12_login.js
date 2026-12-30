// Q12 (operation 9). Find a verified account by phone or email.
db = db.getSiblingDB("delivery");
const login = "customer1@example.kz";

printjson(db.customers.findOne(
  { $or: [{ email: login }, { phone: login }], $nor: [{ "auth.isVerified": false }] },
  { fullName: 1, "auth.passwordHash": 1 }
));
