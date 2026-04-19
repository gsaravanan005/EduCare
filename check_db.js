import mongoose from 'mongoose';
import Complaint from './backend/models/Complaint.js';
import User from './backend/models/User.js';
import dotenv from 'dotenv';

dotenv.config({ path: './backend/.env' });

async function checkDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const hostelStudents = await User.find({ role: 'hostelstudent' });
    console.log(`Found ${hostelStudents.length} hostel students`);
    hostelStudents.forEach(s => console.log(`- ${s.name} (${s.email}), student_type: ${s.student_type}`));

    const allComplaints = await Complaint.find({});
    console.log(`Found ${allComplaints.length} total complaints`);
    
    const hostelComplaints = await Complaint.find({ student_type: 'hostel' });
    console.log(`Found ${hostelComplaints.length} hostel complaints`);
    
    hostelComplaints.forEach(c => {
      console.log(`- Category: ${c.category}, Student: ${c.student_id}, Type: ${c.student_type}`);
    });

    await mongoose.disconnect();
  } catch (err) {
    console.error(err);
  }
}

checkDB();
