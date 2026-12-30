# Food Delivery Platform (MongoDB)

Advanced Databases (NoSQL), group SE-2526. Amanzhol Yerzhanov, Sanzhar Zhakanov.

Tools: MongoDB Community 8.x, mongosh 2.x, MongoDB Database Tools (mongoimport), Node.js 20.19+.

## 1. Start an empty MongoDB (separate terminal, keep it open)

    mkdir -p ~/mongo-midterm
    mongod --replSet rs0 --port 27018 --dbpath ~/mongo-midterm

Transactions need a replica set. Initialise it once:

    mongosh --port 27018 --eval 'rs.initiate({_id: "rs0", members: [{_id: 0, host: "localhost:27018"}]})'

## 2. Build the database

    cp .env.example .env
    export MONGODB_URI="mongodb://localhost:27018/?replicaSet=rs0"

    mongosh "$MONGODB_URI" --file schema/create_collections.js
    node data/generate.js
    mongosh "$MONGODB_URI" --file data/insert_many.js
    for c in catalog_items customers orders; do
      mongoimport --uri "$MONGODB_URI" --db delivery --collection $c --file data/out/$c.json --jsonArray
    done
    mongosh "$MONGODB_URI" --file data/check_references.js

## 3. Queries

    mongosh "$MONGODB_URI" --file queries/midterm/q01_partner_page.js

Run q01 to q12 the same way. A rejected insert: `schema/rejected_insert.js`.

## 4. Application

    (cd app && npm install)
    node --env-file=.env app/customer-history.js
    node --env-file=.env app/set-availability.js 200000000000000000000001 false

## Start over

    mongosh "$MONGODB_URI" --eval 'db.getSiblingDB("delivery").dropDatabase()'
