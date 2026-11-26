// const mongoose = require('mongoose');
// const dotenv = require('dotenv');
// const Scheme = require('./models/Scheme');
// const sampleSchemes = require('./data/sampleSchemes.json');

// // Load environment variables
// dotenv.config();

// // Connect to MongoDB
// mongoose
//   .connect(process.env.MONGODB_URI)
//   .then(() => {
//     console.log('✅ MongoDB Connected!');
//     seedDatabase();
//   })
//   .catch((err) => {
//     console.log('❌ MongoDB Connection Error:', err.message);
//     process.exit(1);
//   });

// // Seed database with sample schemes
// const seedDatabase = async () => {
//   try {
//     // Delete all existing schemes
//     await Scheme.deleteMany({});
//     console.log('🗑️  Deleted all existing schemes');

//     // Insert sample schemes
//     await Scheme.insertMany(sampleSchemes);
//     console.log('✅ Added 10 sample schemes to database');

//     console.log('\n🎉 Database seeded successfully!');
//     console.log('📊 Total schemes:', sampleSchemes.length);
    
//     process.exit(0);
//   } catch (error) {
//     console.error('❌ Error seeding database:', error);
//     process.exit(1);
//   }
// };



const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

const Scheme = require('./models/Scheme');
const sampleSchemes = require('./data/sampleSchemes.json');

// Load backend environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

// Seed database
const seedDatabase = async () => {
  try {
    // Validate environment variable
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing in backend/.env');
    }

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);

    console.log('✅ MongoDB Connected!');

    // Validate sample data
    if (!Array.isArray(sampleSchemes) || sampleSchemes.length === 0) {
      throw new Error('No sample schemes found in sampleSchemes.json');
    }

    // Remove existing schemes
    await Scheme.deleteMany({});
    console.log('🗑️ Existing schemes deleted');

    // Insert sample schemes
    const insertedSchemes = await Scheme.insertMany(sampleSchemes);

    console.log(`✅ Successfully added ${insertedSchemes.length} schemes!`);
    console.log('📊 Total schemes:', insertedSchemes.length);

  } catch (error) {
    console.error('❌ Database seeding failed:', error.message);
    process.exitCode = 1;

  } finally {
    // Close MongoDB connection
    await mongoose.connection.close();
    console.log('🔌 MongoDB connection closed');
  }
};

seedDatabase();
