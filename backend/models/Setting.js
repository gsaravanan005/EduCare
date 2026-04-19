import mongoose from 'mongoose';

const SettingSchema = new mongoose.Schema({
  general: {
    systemName: { type: String, default: 'Educare Smart Campus' },
    supportEmail: { type: String, default: 'support@educare.example.com' },
    timezone: { type: String, default: 'Asia/Kolkata' },
    maintenanceMode: { type: Boolean, default: false }
  },
  notifications: {
    emailNotifications: { type: Boolean, default: true },
    smsAlerts: { type: Boolean, default: true },
    pushNotifications: { type: Boolean, default: false },
    dailyDigest: { type: Boolean, default: false }
  },
  security: {
    minPasswordLength: { type: Number, default: 8 },
    twoFactorAuth: { type: Boolean, default: false }
  },
  database: {
    host: { type: String, default: 'mongodb://localhost:27017' },
    dbName: { type: String, default: 'educare_db' },
    username: { type: String, default: 'admin_user' },
    password: { type: String, default: '********' },
    dailyBackups: { type: Boolean, default: true }
  },
  email: {
    smtpHost: { type: String, default: 'smtp.gmail.com' },
    smtpPort: { type: Number, default: 587 },
    smtpUsername: { type: String, default: 'admin@educare.example.com' },
    smtpPassword: { type: String, default: '********' },
    useTls: { type: Boolean, default: true }
  }
}, {
  timestamps: true
});

const Setting = mongoose.model('Setting', SettingSchema);

export default Setting;
