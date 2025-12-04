class Faculty {
  constructor(id, name, email, role, status, dateJoined) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.role = role || 'Teacher';
    this.status = status || 'Active';
    this.dateJoined = dateJoined || new Date().toISOString();
  }

  static fromFirestore(doc) {
    const data = doc.data();
    return new Faculty(
      doc.id,
      data.name,
      data.email,
      data.role,
      data.status,
      data.dateJoined
    );
  }

  toFirestore() {
    return {
      name: this.name,
      email: this.email,
      role: this.role,
      status: this.status,
      dateJoined: this.dateJoined
    };
  }
}

module.exports = Faculty;