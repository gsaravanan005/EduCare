import User from '../models/User.js';

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
export const getUsers = async (req, res) => {
  const users = await User.find({}).select('-password');
  res.json(users);
};

// @desc    Register a new user (Admin initiated)
// @route   POST /api/users
// @access  Private/Admin
export const createUser = async (req, res) => {
  const { name, email, password, role, student_type, department, hostel_block, parent_email } = req.body;

  let validatedEmail = email.toLowerCase();
  
  // Enforce specific email structure for students: anything.YYYY@educare.com
  if (role === 'hostelstudent' || role === 'dayscholar') {
    const emailRegex = /^(.+)\.(\d{4})@educare\.com$/;
    if (!emailRegex.test(validatedEmail)) {
      return res.status(400).json({ 
        message: 'Student emails must follow the format: identifier.YYYY@educare.com (e.g., john.2026@educare.com)' 
      });
    }
    // Basic validation for staff/admin to ensure they use the domain
    // Parents can use any email domain
    if (role !== 'parent' && !validatedEmail.endsWith('@educare.com')) {
      return res.status(400).json({ message: 'Email must belong to the @educare.com domain' });
    }
  }

  const userExists = await User.findOne({ email: validatedEmail });

  if (userExists) {
    return res.status(400).json({ message: 'User already exists' });
  }

  const user = await User.create({
    name,
    email: validatedEmail,
    password,
    role,
    student_type: role === 'hostelstudent' || role === 'dayscholar' ? student_type : undefined,
    department,
    hostel_block: role === 'hostelstudent' ? hostel_block : undefined,
    parent_email: (role === 'hostelstudent' || role === 'dayscholar') ? parent_email : undefined,
    profile_image: req.file ? `/uploads/${req.file.filename}` : null
  });

  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } else {
    res.status(400).json({ message: 'Invalid user data' });
  }
};

// @desc    Update a user
// @route   PUT /api/users/:id
// @access  Private/Admin
export const updateUser = async (req, res) => {
  const user = await User.findById(req.params.id);

  if (user) {
    user.name = req.body.name || user.name;
    user.email = req.body.email ? req.body.email.toLowerCase() : user.email;
    user.role = req.body.role || user.role;
    user.department = req.body.department || user.department;
    user.hostel_block = req.body.hostel_block || user.hostel_block;
    user.parent_email = req.body.parent_email || user.parent_email;
    
    if (req.body.student_type) {
      user.student_type = req.body.student_type;
    }

    if (req.body.password) {
      user.password = req.body.password; // Mongoose pre-save hook will hash this!
    }

    if (req.file) {
      user.profile_image = `/uploads/${req.file.filename}`;
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      profile_image: updatedUser.profile_image
    });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
};

// @desc    Delete a single user
// @route   DELETE /api/users/:id
// @access  Private/Admin
export const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);

  if (user) {
    await user.deleteOne();
    res.json({ message: 'User removed' });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
};

// @desc    Delete multiple students by admission year 
// @route   DELETE /api/users/year/:year
// @access  Private/Admin
export const deleteUsersByYear = async (req, res) => {
  // Assuming student emails format contains the year like: john.2024@educare.com
  const year = req.params.year;
  
  if (!year || year.length !== 4) {
    return res.status(400).json({ message: 'Please provide a valid 4-digit year' });
  }

  // Delete where role is student AND email matches the `.YYYY@educare.com` pattern
  const result = await User.deleteMany({
    $or: [{ role: 'hostelstudent' }, { role: 'dayscholar' }],
    email: { $regex: `\\.${year}@educare\\.com$`, $options: 'i' }
  });

  res.json({ message: `Removed ${result.deletedCount} students from year ${year}` });
};

// @desc    Bulk create users from JSON/CSV import
// @route   POST /api/users/bulk
// @access  Private/Admin
export const createUsersBulk = async (req, res) => {
  const users = req.body.users;
  if (!users || !Array.isArray(users)) {
    return res.status(400).json({ message: 'Please provide an array of users' });
  }

  let successCount = 0;
  let errors = [];

  for (const userData of users) {
    try {
      const { name, email, password, role, department, hostel_block, parent_email, student_type } = userData;
      let validatedEmail = email ? email.toLowerCase().trim() : '';

      if (!validatedEmail || !name || !role) {
        errors.push({ email: validatedEmail || 'unknown', message: 'Missing required fields (name, email, role)' });
        continue;
      }

      if (role === 'hostelstudent' || role === 'dayscholar') {
        const emailRegex = /^(.+)\.(\d{4})@educare\.com$/;
        if (!emailRegex.test(validatedEmail)) {
          errors.push({ email: validatedEmail, message: 'Invalid student email format. Must be identifier.YYYY@educare.com' });
          continue;
        }
      } else {
        if (role !== 'parent' && !validatedEmail.endsWith('@educare.com')) {
          errors.push({ email: validatedEmail, message: 'Invalid domain - must be @educare.com' });
          continue;
        }
      }

      const userExists = await User.findOne({ email: validatedEmail });
      if (userExists) {
        errors.push({ email: validatedEmail, message: 'Email already exists' });
        continue;
      }

      const userPassword = password || 'educare123';

      await User.create({
        name,
        email: validatedEmail,
        password: userPassword,
        role,
        student_type: student_type || (role === 'hostelstudent' || role === 'dayscholar' ? (role === 'hostelstudent' ? 'hostel' : 'day_scholar') : undefined),
        department: department || undefined,
        hostel_block: role === 'hostelstudent' ? hostel_block : undefined,
        parent_email: (role === 'hostelstudent' || role === 'dayscholar') ? parent_email : undefined
      });

      successCount++;
    } catch (error) {
      errors.push({ email: userData.email, message: error.message });
    }
  }

  res.status(201).json({ 
    message: `Successfully imported ${successCount} users.`,
    successCount,
    errors
  });
};
