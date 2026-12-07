const mongoose = require("mongoose");

beforeAll(async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error("MONGODB_URI is missing in .env.test");
  }

  // Safety check: tests must use the dedicated test database.
  if (!/\/talentai_test(?:\?|$)/.test(mongoUri)) {
    throw new Error(
      "Unsafe test database! MONGODB_URI must point to talentai_test."
    );
  }

  await mongoose.connect(mongoUri);

  console.log("Connected to TalentAI test database.");
});

afterEach(async () => {
  // Remove test data after each test.
  const collections = mongoose.connection.collections;

  await Promise.all(
    Object.values(collections).map((collection) =>
      collection.deleteMany({})
    )
  );
});

afterAll(async () => {
  await mongoose.disconnect();

  console.log("Disconnected from TalentAI test database.");
});