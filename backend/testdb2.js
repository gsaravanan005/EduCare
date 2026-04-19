import mongoose from 'mongoose';
import dotenv from 'dotenv';
import GatePass from './models/GatePass.js';

dotenv.config();

async function check() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/educare');
    const pass = await GatePass.findOne({ passId: 'GP-UF73MH' });
    console.log("Found using GatePass.findOne:", pass ? "YES: " + pass.passId : "NO");
    
    // Also try case-insensitive
    const pass2 = await GatePass.findOne({ passId: /GP-UF73MH/i });
    console.log("Found using regex:", pass2 ? "YES: " + pass2.passId : "NO");

    // Print all
    const all = await GatePass.find();
    console.log("All passIds in DB:", all.map(p => p.passId).join(', '));
  } catch (err) {
    console.error(err);
  } finally {
    mongoose.disconnect();
  }
}
check();
