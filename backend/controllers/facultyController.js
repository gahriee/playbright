const { db } = require('../config/firebaseAdmin');
const Faculty = require('../models/facultyModel');

// @desc    Get all faculty members
// @route   GET /api/faculty
const getFaculty = async (req, res) => {
  try {
    const facultyRef = db.collection('faculty');
    const snapshot = await facultyRef.get();

    if (snapshot.empty) {
      return res.status(200).json([]);
    }

    const facultyList = [];
    snapshot.forEach(doc => {
      // Use our Model helper to format data nicely
      facultyList.push(Faculty.fromFirestore(doc));
    });

    res.status(200).json(facultyList);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new faculty member
// @route   POST /api/faculty
const createFaculty = async (req, res) => {
  try {
    const { name, email, role } = req.body;

    if (!name || !email || !role) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const facultyRef = db.collection('faculty');
    const snapshot = await facultyRef.where('email', '==', email).get();

    if (!snapshot.empty) {
      return res.status(400).json({ message: 'Faculty member with this email already exists' });
    }

    // 2. Prepare Data
    const newFacultyData = {
      name,
      email,
      role,
      status: 'Active',
      dateJoined: new Date().toISOString()
    };

    // 3. Save to Firestore
    const docRef = await facultyRef.add(newFacultyData);

    // 4. Return the new object with its generated ID
    const savedFaculty = { id: docRef.id, ...newFacultyData };
    res.status(201).json(savedFaculty);

  } catch (error) {
    // ⚠️ This is likely where 'e' was used instead of 'error' in your previous version
    console.error("Error creating faculty:", error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update faculty (e.g., Status Toggle)
// @route   PUT /api/faculty/:id
const updateFaculty = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    console.log(`Attempting to update Faculty ID: ${id}`);
    console.log('Update data:', updates);

    const docRef = db.collection('faculty').doc(id);
    const doc = await docRef.get();

    if (!doc.exists) {
      console.log('Document does not exist!');
      return res.status(404).json({ message: 'Faculty member not found' });
    }

    await docRef.update(updates);
    console.log('Update successful');

    // Return updated data
    const updatedDoc = await docRef.get();
    res.status(200).json(Faculty.fromFirestore(updatedDoc));

  } catch (error) {
    console.error('Update Failed:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete faculty
// @route   DELETE /api/faculty/:id
const deleteFaculty = async (req, res) => {
  try {
    const { id } = req.params;
    const docRef = db.collection('faculty').doc(id);
    
    const doc = await docRef.get();
    if (!doc.exists) {
      return res.status(404).json({ message: 'Faculty member not found' });
    }

    await docRef.delete();
    res.status(200).json({ id });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getFaculty,
  createFaculty,
  updateFaculty,
  deleteFaculty
};