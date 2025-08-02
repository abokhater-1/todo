const mongoose = require('mongoose');
const path = require('path');
const User = require('server/models/user');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

console.log('🔍 MONGO_URI =', process.env.MONGO_URI);

async function insertUsers() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    await User.deleteMany();

    await User.insertMany([
      {
        name: 'Marwan',
        email: 'marwan@mail.com',
        password: '123',
        role: 'manager'
      },
      {
        name: 'Wissam',
        email: 'wissam@mail.com',
        password: '123',
        role: 'employee'
      }
    ]);

    console.log('✅ Users inserted successfully');
  } catch (err) {
    console.error('❌ Error inserting users:', err);
  } finally {
    mongoose.connection.close();
  }
}

insertUsers();
