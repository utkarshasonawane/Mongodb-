require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env') });
const { connectDB, disconnectDB } = require('../config/db');
const { seedDatabase } = require('./seedData');

const run = async () => {
  try {
    await connectDB();
    const force = process.argv.includes('--force');
    const result = await seedDatabase({ force });
    console.log('Seed result:', result);
    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error('Seeder failed:', err);
    process.exit(1);
  }
};

run();
