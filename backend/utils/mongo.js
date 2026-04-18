// ============================================
// MONGODB CONNECTION & INITIALIZATION
// ============================================
// This file handles:
// 1. Connecting to MongoDB
// 2. Seeding initial data from database.json on first run
// 3. Providing collection access to API routes

const { MongoClient } = require('mongodb');
const fs = require('fs');
const path = require('path');

// MongoDB connection settings
// Can be overridden with environment variables
const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const dbName = process.env.MONGODB_DB || 'vote1';

// Initialize MongoDB client without deprecated options
const client = new MongoClient(uri);

// Global reference to database
let db;

// ============================================
// CONNECT TO MONGODB
// ============================================
// Establishes connection and seeds data if empty

const connect = async () => {
  if (db) return db;  // Return existing connection if already connected
  
  await client.connect();  // Connect to MongoDB server
  db = client.db(dbName);  // Select the database (creates if doesn't exist)
  
  await seedIfEmpty();  // Populate with initial data if empty
  return db;
};

// ============================================
// GET COLLECTION
// ============================================
// Returns a reference to a specific collection

const getCollection = (name) => {
  if (!db) {
    throw new Error('MongoDB is not initialized. Call connect() first.');
  }
  return db.collection(name);
};

// ============================================
// SEED DATABASE WITH INITIAL DATA
// ============================================
// On first run, populates collections from database.json
// Only runs if collections are empty (preserves user data on restart)

const seedIfEmpty = async () => {
  // Check if collections already have data
  const usersCount = await db.collection('users').countDocuments();
  const candidatesCount = await db.collection('candidates').countDocuments();
  const settingsCount = await db.collection('settings').countDocuments();

  // If all collections are empty, seed from JSON file
  if (usersCount === 0 && candidatesCount === 0 && settingsCount === 0) {
    const seedPath = path.join(__dirname, '../data/database.json');
    
    // Check if seed file exists
    if (!fs.existsSync(seedPath)) {
      console.log('No seed file found. Starting with empty database.');
      return;
    }

    // Read seed data from JSON
    const raw = fs.readFileSync(seedPath, 'utf-8');
    const data = JSON.parse(raw);

    // Insert users
    if (Array.isArray(data.users) && data.users.length > 0) {
      await db.collection('users').insertMany(data.users);
      console.log(`Seeded ${data.users.length} users`);
    }

    // Insert candidates
    if (Array.isArray(data.candidates) && data.candidates.length > 0) {
      await db.collection('candidates').insertMany(data.candidates);
      console.log(`Seeded ${data.candidates.length} candidates`);
    }

    // Insert settings
    if (data.settings && Object.keys(data.settings).length > 0) {
      await db.collection('settings').replaceOne(
        { _id: 'settings' },
        { ...data.settings, _id: 'settings' },
        { upsert: true }  // Insert if doesn't exist
      );
      console.log('Seeded election settings');
    }
  }
};

// Export functions for use in server.js
module.exports = {
  connect,              // Function to initialize MongoDB connection
  getCollection,        // Function to get a collection reference
  client,               // MongoDB client (for cleanup if needed)
  dbName                // Database name being used
};
