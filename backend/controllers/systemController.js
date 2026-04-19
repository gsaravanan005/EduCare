import GatePass from '../models/GatePass.js';
import ScanHistory from '../models/ScanHistory.js';
import Notification from '../models/Notification.js';
import Setting from '../models/Setting.js';

// @desc    Clear all scan history
// @route   DELETE /api/system/clear-history
// @access  Private (Admin Only)
export const clearScanHistory = async (req, res) => {
  try {
    await ScanHistory.deleteMany({});
    res.json({ message: 'Scan history successfully cleared' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to clear scan history' });
  }
};

// @desc    Reset all transactional data (GatePasses, ScanHistory, Notifications)
// @route   DELETE /api/system/reset-data
// @access  Private (Admin Only)
export const resetSystemData = async (req, res) => {
  try {
    // Delete all records in transactional collections
    await GatePass.deleteMany({});
    await ScanHistory.deleteMany({});
    await Notification.deleteMany({});
    
    res.json({ message: 'System data has been successfully reset. All gate passes, history, and notifications have been purged.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to reset system data' });
  }
};

// @desc    Get system settings
// @route   GET /api/system/settings
// @access  Private (Admin Only)
export const getSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne();
    if (!settings) {
      settings = await Setting.create({});
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch settings' });
  }
};

// @desc    Update system settings
// @route   POST /api/system/settings
// @access  Private (Admin Only)
export const updateSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne();
    if (!settings) {
      settings = new Setting(req.body);
    } else {
      // Deep merge or specific updates
      Object.keys(req.body).forEach(key => {
        if (typeof req.body[key] === 'object' && req.body[key] !== null) {
          settings[key] = { ...settings[key], ...req.body[key] };
        } else {
          settings[key] = req.body[key];
        }
      });
    }
    await settings.save();
    res.json({ message: 'Settings updated successfully', settings });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ message: 'Failed to update settings' });
  }
};
