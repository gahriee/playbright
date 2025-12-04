class Student {
  constructor(id, name, email, studentId, gender, grade, dob, parentName, parentContact, address, avatar, status, dateJoined) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.studentId = studentId;
    this.gender = gender || 'Male';
    this.grade = grade || '';
    this.dob = dob || null;
    this.parentName = parentName || '';
    this.parentContact = parentContact || '';
    this.address = address || '';
    this.avatar = avatar || null;
    this.status = status || 'Active';
    this.dateJoined = dateJoined || new Date().toISOString();
  }

  static fromFirestore(doc) {
    const data = doc.data();
    return new Student(
      doc.id,
      data.name,
      data.email,
      data.studentId,
      data.gender,
      data.grade,
      data.dob,
      data.parentName,
      data.parentContact,
      data.address,
      data.avatar,
      data.status,
      data.dateJoined
    );
  }

  toFirestore() {
    return {
      name: this.name,
      email: this.email,
      studentId: this.studentId,
      gender: this.gender,
      grade: this.grade,
      dob: this.dob,
      parentName: this.parentName,
      parentContact: this.parentContact,
      address: this.address,
      avatar: this.avatar,
      status: this.status,
      dateJoined: this.dateJoined
    };
  }
}

module.exports = Student;