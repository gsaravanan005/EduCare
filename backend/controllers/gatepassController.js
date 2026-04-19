import GatePass from '../models/GatePass.js';
import { generateQRCode } from '../utils/generateQR.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import ScanHistory from '../models/ScanHistory.js';

// @desc    Submit a gate pass request
// @route   POST /api/gatepass/request
// @access  Private (Students)
export const requestGatePass = async (req, res) => {
  const { type, reason, request_time, expiry_time } = req.body;

  if (!req.user || !['hostelstudent', 'dayscholar'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Only students can request gate passes' });
  }

  // Generate unique pass ID: GP- + 6 random characters
  const generatePassId = () => {
    return 'GP-' + Math.random().toString(36).substring(2, 8).toUpperCase();
  };

  const gatePass = new GatePass({
    student_id: req.user._id,
    passId: generatePassId(),
    type,
    reason,
    request_time,
    expiry_time
  });

  const createdPass = await gatePass.save();
  res.status(201).json(createdPass);
};

// @desc    Get gate pass requests
// @route   GET /api/gatepass
// @access  Private (Warden, Admin, Students)
export const getGatePasses = async (req, res) => {
  let query = {};
  if (req.user.role === 'hostelstudent' || req.user.role === 'dayscholar') {
    query = { student_id: req.user._id };
  } else if (req.user.role === 'parent') {
    // Find students linked to this parent's email
    const children = await User.find({ parent_email: req.user.email });
    const childIds = children.map(child => child._id);
    query = { student_id: { $in: childIds } };
  }
  const passes = await GatePass.find(query).populate('student_id', 'name hostel_block room');
  res.json(passes);
};

// @desc    Update gate pass status (Approve/Reject)
// @route   PUT /api/gatepass/status/:id
// @access  Private (Warden, Admin)
export const updateGatePassStatus = async (req, res) => {
  const { status } = req.body;
  const gatePass = await GatePass.findById(req.params.id).populate('student_id', 'name');

  if (!gatePass) {
    return res.status(404).json({ message: 'Gate pass not found' });
  }

  if (req.user.role === 'parent') {
    gatePass.parent_approval_status = status === 'Approved' ? 'Accepted' : 'Rejected';
    
    if (status === 'Approved') {
      // Notify Warden
      const wardens = await User.find({ role: 'warden' });
      for (const warden of wardens) {
        await Notification.create({
          user_id: warden._id,
          title: 'Parent Accepted Gate Pass',
          message: `Parent has accepted gate pass for ${gatePass.student_id?.name}. Please review and approve.`,
          type: 'info',
          link: '/approvals'
        });
      }
    }
  } else if (req.user.role === 'warden' || req.user.role === 'admin') {
    gatePass.warden_approval_status = status;
    gatePass.approval_status = status; // This is the final status for security
    gatePass.approved_by = req.user._id;

    if (status === 'Approved') {
      // Payload for the QR Scanner
      const qrPayload = {
        pass_id: gatePass.passId || gatePass._id,
        student_id: gatePass.student_id._id,
        expiry: gatePass.expiry_time
      };
      const qrDataUrl = await generateQRCode(qrPayload);
      gatePass.qr_code = qrDataUrl;
    }
  } else {
    return res.status(403).json({ message: 'Not authorized to update gate pass status' });
  }

  const updatedPass = await gatePass.save();
  res.json(updatedPass);
};

// @desc    Security scanning QR verification
// @route   POST /api/security/verify-qr
// @access  Private (Security)
export const verifyGatePassQR = async (req, res) => {
  let { pass_id } = req.body; 

  if (!pass_id) {
    return res.status(400).json({ status: 'Invalid', message: 'Pass ID is required' });
  }

  // 1. Initial cleanup and JSON detection
  let rawId = "";
  if (typeof pass_id === 'string') {
    const trimmed = pass_id.trim();
    // HEURISTIC: If it looks like a JSON object, try to parse it to get the actual pass_id field
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      try {
        const parsed = JSON.parse(trimmed);
        rawId = (parsed.pass_id || parsed.id || trimmed).toString().trim().toUpperCase();
      } catch (err) {
        rawId = trimmed.toUpperCase();
      }
    } else {
      rawId = trimmed.toUpperCase();
    }
  } else if (typeof pass_id === 'object' && pass_id !== null) {
    rawId = (pass_id.pass_id || pass_id.id || JSON.stringify(pass_id)).toString().trim().toUpperCase();
  } else if (pass_id) {
    rawId = pass_id.toString().trim().toUpperCase();
  }
  
  // 2. Strip standard copy-paste label completely case-insensitive
  rawId = rawId.replace(/^PASS\s*ID\s*[:\-]?\s*/i, '').trim();
  
  // 3. Extract alphanumeric block (allowing hyphens for GP-...)
  // We look for the FIRST sequence of at least 4 chars consisting of A-Z, 0-9, or -
  const match = rawId.match(/[A-Z0-9\-]{4,}/);
  if (match) {
    pass_id = match[0];
  } else {
    pass_id = rawId; // fallback
  }

  let gatePass;
  try {
    if (pass_id.length === 24 && !pass_id.includes('-')) {
      // Full ObjectId from QR code
      gatePass = await GatePass.findById(pass_id).populate('student_id', 'name hostel_block');
    } else {
      // Lookup strictly by the new `passId` mechanism using MongoDB
      gatePass = await GatePass.findOne({ passId: pass_id }).populate('student_id', 'name hostel_block');
      
      // THE ULTIMATE FALLBACK: If Mongoose strict schema cache drops `passId` silently, query everything and filter in JS memory
      if (!gatePass) {
        const allPasses = await GatePass.find({}).populate('student_id', 'name hostel_block');
        gatePass = allPasses.find(p => 
          (p.passId && p.passId.toUpperCase() === pass_id) || 
          p._id.toString().toUpperCase().endsWith(pass_id)
        );
      }
    }
  } catch (error) {
    console.error("Verification error:", error);
    return res.status(500).json({ status: 'Error', message: 'Server error during verification' });
  }

  // 5. Success! Log the scan event for history tracking
  try {
    await ScanHistory.create({
      gatepass_id: gatePass._id,
      student_id: gatePass.student_id._id,
      security_id: req.user._id,
      scan_type: req.body.is_manual ? 'Manual' : 'QR',
      status: 'Valid'
    });
  } catch (logError) {
    console.error("Failed to log scan history:", logError);
    // Continue even if logging fails, don't block the actual verification response
  }

  res.json({ status: 'Valid', message: 'Pass verified successfully', pass: gatePass });
};

// @desc    Get scan history
// @route   GET /api/security/history
// @access  Private (Security, Admin)
export const getScanHistory = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'security') {
      query = { security_id: req.user._id };
    }
    const history = await ScanHistory.find(query)
      .populate('student_id', 'name hostel_block email')
      .populate('gatepass_id', 'passId type reason')
      .populate('security_id', 'name')
      .sort({ createdAt: -1 });
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch scan history' });
  }
};
