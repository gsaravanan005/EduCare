import Department from '../models/Department.js';

export const getDepartments = async (req, res) => {
  const departments = await Department.find({}).sort({ name: 1 });
  res.json(departments);
};

export const createDepartment = async (req, res) => {
  const { name, facultyCount, studentCount } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Please provide a department name' });
  }

  const deptExists = await Department.findOne({ name });
  if (deptExists) {
    return res.status(400).json({ message: 'Department already exists' });
  }

  const department = await Department.create({
    name,
    facultyCount: facultyCount || 0,
    studentCount: studentCount || 0
  });

  res.status(201).json(department);
};

export const deleteDepartment = async (req, res) => {
  const dept = await Department.findById(req.params.id);

  if (dept) {
    await dept.deleteOne();
    res.json({ message: 'Department removed' });
  } else {
    res.status(404).json({ message: 'Department not found' });
  }
};
