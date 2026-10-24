import { connectDB, disconnectDB } from "../src/db/connect.js";
import { Lookup } from "../src/models/Lookup.js";

const compounds = [
  "Jumbo",
  "Pepple",
  "Brown",
  "Allaputa",
  "Fine Country",
  "Green",
  "Longjohn",
  "Allison",
  "Benstowe",
  "Banigo",
  "Halliday",
  "Jackmay",
];


const departments = [
  "Mechanical",
  "Electrical",
  "Instrument",
  "Civil",
  "Rigging",
  "Scaffolding",
  "Insulation",
  "Pipe-Fitting",
  "Fabrication/Welding",
  "Cleaning",
  "Safety",
  "Operations",
  "Driving",
  "Security",
  "Bolt Torquing/Industrial Bolting",
  "Crane Operators",
  "Store Keepers",
  "Catering",
  "Lighting",
  "Surveillance",
  "Iron Bending",
];

try {
  await connectDB();

  const records = [
  ...compounds.map((name) => ({ kind: "compound", name })),
  ...departments.map((name) => ({ kind: "department", name })),
];

  for (const record of records) {
    await Lookup.updateOne(
      { kind: record.kind, name: record.name },
      { $setOnInsert: record },
      { upsert: true }
    );
  }

  console.log(`Seeded ${records.length} lookup values.`);
} finally {
  await disconnectDB();
}
