const { db, bucket } = require('../config/firebaseAdmin');
const Student = require('../models/studentModel');
const { v4: uuidv4 } = require('uuid'); // You might need to install uuid: npm install uuid

// --- HELPER: Upload Base64 Image to Firebase Storage ---
const uploadImageToStorage = async (base64String, folder = 'students') => {
  if (!base64String || !base64String.startsWith('data:image')) {
    return null;
  }

  // 1. Strip the Base64 prefix (e.g., "data:image/jpeg;base64,")
  const matches = base64String.match(/^data:image\/([a-zA-Z]*);base64,([^\"]*)$/);
  if (!matches || matches.length !== 3) {
    throw new Error('Invalid image string');
  }

  const fileType = matches[1]; // e.g., 'jpeg', 'png'
  const base64Data = matches[2];
  const buffer = Buffer.from(base64Data, 'base64');

  // 2. Create a unique filename
  const fileName = `${folder}/${uuidv4()}.${fileType}`;
  const file = bucket.file(fileName);

  // 3. Save to Firebase Storage
  await file.save(buffer, {
    metadata: {
      contentType: `image/${fileType}`,
    },
    public: true, // Make the file public
  });

  // 4. Return the public URL
  // Note: This format works if the file is made public. 
  // Alternatively, you can use getSignedUrl() for private files.
  return `https://storage.googleapis.com/${bucket.name}/${fileName}`;
};


// @desc    Get all students
// @route   GET /api/students
const getStudents = async (req, res) => {
  try {
    const studentsRef = db.collection('students');
    const snapshot = await studentsRef.get();

    if (snapshot.empty) {
      return res.status(200).json([]);
    }

    const studentList = [];
    snapshot.forEach(doc => {
      studentList.push(Student.fromFirestore(doc));
    });

    res.status(200).json(studentList);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new student
// @route   POST /api/students
const createStudent = async (req, res) => {
  try {
    const { 
      name, email, studentId, gender, grade, dob, 
      parentName, parentContact, address, avatar 
    } = req.body;

    if (!name || !email || !studentId) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const studentsRef = db.collection('students');

    const idSnapshot = await studentsRef.where('studentId', '==', studentId).get();
    if (!idSnapshot.empty) {
      return res.status(400).json({ message: 'Student with this Student ID already exists' });
    }

    let avatarUrl = null;
    if (avatar) {
      try {
        avatarUrl = await uploadImageToStorage(avatar, 'students');
      } catch (uploadError) {
        console.error("Image upload failed:", uploadError);
      }
    }

    const newStudentData = {
      name,
      email,
      studentId,
      gender: gender || 'Male',
      grade: grade || '',
      dob: dob || null,
      parentName: parentName || '',
      parentContact: parentContact || '',
      address: address || '',
      avatar: avatarUrl, // Save the URL, not the Base64
      status: 'Active',
      dateJoined: new Date().toISOString()
    };

    const docRef = await studentsRef.add(newStudentData);
    const savedStudent = { id: docRef.id, ...newStudentData };
    
    res.status(201).json(savedStudent);

  } catch (error) {
    console.error("Error creating student:", error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update student details
// @route   PUT /api/students/:id
const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // --- HANDLE AVATAR UPLOAD (If changed) ---
    // If 'avatar' is sent and starts with 'data:', it's a new image.
    // If it's a URL, it hasn't changed.
    if (updates.avatar && updates.avatar.startsWith('data:image')) {
      try {
        const avatarUrl = await uploadImageToStorage(updates.avatar, 'students');
        updates.avatar = avatarUrl;
      } catch (uploadError) {
        console.error("Image upload failed during update:", uploadError);
        delete updates.avatar; // Don't save broken data
      }
    }

    const docRef = db.collection('students').doc(id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({ message: 'Student not found' });
    }

    await docRef.update(updates);

    const updatedDoc = await docRef.get();
    res.status(200).json(Student.fromFirestore(updatedDoc));

  } catch (error) {
    console.error('Update Failed:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete student
// @route   DELETE /api/students/:id
const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const docRef = db.collection('students').doc(id);
    
    const doc = await docRef.get();
    if (!doc.exists) {
      return res.status(404).json({ message: 'Student not found' });
    }
    await docRef.delete();
    res.status(200).json({ id, message: 'Student deleted successfully' });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent
};