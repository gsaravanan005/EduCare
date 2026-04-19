import Notice from '../models/Notice.js';

// @desc    Get all active notices (Public to authenticated users)
// @route   GET /api/notices
// @access  Private
export const getActiveNotices = async (req, res) => {
  const notices = await Notice.find({ isActive: true }).sort({ createdAt: -1 });
  res.json(notices);
};

// @desc    Get all notices including inactive (Admin only)
// @route   GET /api/notices/all
// @access  Private/Admin
export const getAllNotices = async (req, res) => {
  const notices = await Notice.find({}).sort({ createdAt: -1 }).populate('createdBy', 'name');
  res.json(notices);
};

// @desc    Create a new notice
// @route   POST /api/notices
// @access  Private/Admin
export const createNotice = async (req, res) => {
  const { title, content, isActive } = req.body;

  if (!title || !content) {
    return res.status(400).json({ message: 'Please provide title and content' });
  }

  const notice = await Notice.create({
    title,
    content,
    isActive: isActive !== undefined ? isActive : true,
    createdBy: req.user._id,
  });

  res.status(201).json(notice);
};

// @desc    Update a notice (e.g., toggle active status)
// @route   PUT /api/notices/:id
// @access  Private/Admin
export const updateNotice = async (req, res) => {
  const notice = await Notice.findById(req.params.id);

  if (notice) {
    notice.title = req.body.title || notice.title;
    notice.content = req.body.content || notice.content;
    if (req.body.isActive !== undefined) {
      notice.isActive = req.body.isActive;
    }

    const updatedNotice = await notice.save();
    res.json(updatedNotice);
  } else {
    res.status(404).json({ message: 'Notice not found' });
  }
};

// @desc    Delete a notice
// @route   DELETE /api/notices/:id
// @access  Private/Admin
export const deleteNotice = async (req, res) => {
  const notice = await Notice.findById(req.params.id);

  if (notice) {
    await notice.deleteOne();
    res.json({ message: 'Notice removed' });
  } else {
    res.status(404).json({ message: 'Notice not found' });
  }
};
