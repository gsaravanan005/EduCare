import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    required: true,
    enum: ['hostelstudent', 'dayscholar', 'warden', 'admin', 'staff', 'security', 'parent'] 
  },
  student_type: { 
    type: String, 
    enum: ['hostel', 'day_scholar', null],
    default: null
  },
  profile_image: { 
    type: String, 
    default: null 
  },
  department: { type: String },
  hostel_block: { type: String },
  parent_email: { type: String },
  resetPasswordToken: String,
  resetPasswordExpire: Date
}, {
  timestamps: true
});

// Middleware to hash passwords
userSchema.pre('save', async function() {
  if (!this.isModified('password')) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Method to match entered password with hashed password
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;
