import Complaint from '../models/Complaint.js';

// @desc    Create a new complaint
// @route   POST /api/complaints
// @access  Private (Students)
export const createComplaint = async (req, res) => {
  const { category, location, description, priority } = req.body;

  if (!req.user || !['hostelstudent', 'dayscholar'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Only students can create complaints' });
  }

  const complaintData = {
    student_id: req.user._id,
    student_type: req.user.student_type,
    category,
    location,
    description,
    priority
  };

  if (req.file) {
    complaintData.attachment = `/uploads/${req.file.filename}`;
  }

  const complaint = new Complaint(complaintData);

  const createdComplaint = await complaint.save();
  res.status(201).json(createdComplaint);
};

// @desc    Get complaints for user or role
// @route   GET /api/complaints
// @access  Private
export const getComplaints = async (req, res) => {
  const userRole = req.user.role;
  let query = {};

  if (['hostelstudent', 'dayscholar'].includes(userRole)) {
    // Students see only their own complaints
    query = { student_id: req.user._id };
  } else if (userRole === 'warden') {
    // Wardens see only hostel student complaints
    query = { student_type: 'hostel' };
  } else if (userRole === 'admin') {
    // Admin sees everything, or specifically day scholar complaints
    // Allowing admin to see everything for flexibility
    query = {}; 
  } else if (userRole === 'staff') {
    // Maintenance staff sees only complaints assigned to them
    query = { assigned_to: req.user._id };
  }

  const complaints = await Complaint.find(query).populate('student_id', 'name email hostel_block');
  res.json(complaints);
};

import { sendNotification } from '../utils/notificationService.js';
import { sendEmail } from '../utils/emailService.js';

// @desc    Update complaint status/assignment
// @route   PUT /api/complaints/:id
// @access  Private (Warden, Admin)
export const updateComplaint = async (req, res) => {
  const { status, assigned_to } = req.body;

  const complaint = await Complaint.findById(req.params.id).populate('student_id', 'name email');

  if (!complaint) {
    return res.status(404).json({ message: 'Complaint not found' });
  }

  let statusChanged = false;
  if (status && complaint.status !== status) {
    complaint.status = status;
    statusChanged = true;
  }
  
  if (assigned_to) complaint.assigned_to = assigned_to;

  const updatedComplaint = await complaint.save();

  // Trigger Notifications if status changed
  if (statusChanged) {
    const student = complaint.student_id;
    if (student) {
      await sendNotification(
        student._id,
        `Complaint Status Updated`,
        `Your complaint about ${complaint.category} is now marked as: ${status}.`,
        status === 'Resolved' ? 'success' : 'info',
        '/history'
      );
      
      // Dispatch emails
      const emailSubject = `EduCare Update: Complaint ${status}`;
      const emailBody = `Hello ${student.name},\n\nYour complaint regarding "${complaint.category}" has been updated to: ${status}.\n\nLog in to your EduCare dashboard to view details.\n\nThank you,\nEduCare Admin`;
      await sendEmail(student.email, emailSubject, emailBody);

      if (student.parent_email) {
        const parentBody = `Dear Parent/Guardian,\n\nThis is an automated notification from EduCare.\nA campus complaint raised by your child (${student.name}) regarding "${complaint.category}" has been marked as: ${status}.\n\nThank you,\nEduCare Admin`;
        await sendEmail(student.parent_email, emailSubject, parentBody);
      }
    }
  }

  res.json(updatedComplaint);
};
