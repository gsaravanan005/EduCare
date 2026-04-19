import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const gatePassSchema = new mongoose.Schema({
  passId: String,
  student_id: mongoose.Schema.Types.ObjectId,
}, { strict: false });

const GatePass = mongoose.model('GatePass', gatePassSchema);

async function checkDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/educare');
    const passes = await GatePass.find();
    console.log("Found passes:", passes.map(p => ({
      _id: p._id,
      passId: p.passId,
      status: p.approval_status
    })));
  } catch (err) {
    console.error(err);
  } finally {
    mongoose.disconnect();
  }
}

checkDB();
