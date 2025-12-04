import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios'; 
import { 
  FiSearch, FiPlus, FiDownload, FiEdit, 
  FiUserCheck, FiUserX, FiChevronUp, FiChevronDown, FiActivity, 
  FiChevronLeft, FiChevronRight, FiPhone, FiMapPin, FiCalendar, FiHash, FiUsers 
} from 'react-icons/fi';
import { ModularLoader } from '../../components/Loaders';
import AddStudentModal from '../../components/AddStudentModal';
import EditStudentModal from '../../components/EditStudentModal'; 
import CustomSelect from '../../components/CustomSelect'; 
import './Student.scss';

const Student = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);

  // --- EXPANDED ROW STATE ---
  const [expandedRowId, setExpandedRowId] = useState(null);

  // --- FILTER & SEARCH STATE ---
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // --- SORT STATE ---
  const [sortConfig, setSortConfig] = useState({ key: 'dateJoined', direction: 'desc' });

  // --- PAGINATION STATE ---
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5); 

  const statusOptions = [
    { value: 'All', label: 'All Statuses' },
    { value: 'Active', label: 'Active' },
    { value: 'Deactivated', label: 'Deactivated' }
  ];

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3000/api/students');
      setStudents(response.data);
    } catch (error) {
      console.error("Failed to fetch students", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleSaveStudent = (newStudentFromApi) => {
    // Add the new student to the top of the list
    setStudents(prev => [newStudentFromApi, ...prev]);
  };

  const handleEditClick = (e, student) => {
    e.stopPropagation();
    setEditingStudent(student);
    setIsEditModalOpen(true);
  };

  const handleUpdateStudent = (updatedStudent) => {
    setStudents(prev => prev.map(student => 
      (student.id === updatedStudent.id || student._id === updatedStudent.id) ? updatedStudent : student
    ));
  };

  const toggleRow = (id) => {
    if (expandedRowId === id) {
      setExpandedRowId(null);
    } else {
      setExpandedRowId(id);
    }
  };

  const toggleStatus = async (e, id, currentStatus) => {
    e.stopPropagation();
    if (!id) return;

    const newStatus = currentStatus === 'Active' ? 'Deactivated' : 'Active';
    
    // Optimistic UI Update
    setStudents(prev => prev.map(student => 
      (student.id === id || student._id === id) ? { ...student, status: newStatus } : student
    ));

    try {
      await axios.put(`http://localhost:3000/api/students/${id}`, { status: newStatus });
    } catch (error) {
      console.error("Failed to update status", error);
      // Revert if API fails
      setStudents(prev => prev.map(student => 
        (student.id === id || student._id === id) ? { ...student, status: currentStatus } : student
      ));
    }
  };

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const processedStudents = useMemo(() => {
    let data = [...students];

    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      data = data.filter(student => 
        student.name.toLowerCase().includes(lowerQuery) ||
        student.email.toLowerCase().includes(lowerQuery) ||
        student.studentId.toLowerCase().includes(lowerQuery)
      );
    }

    if (statusFilter !== 'All') {
      data = data.filter(student => student.status === statusFilter);
    }

    if (sortConfig.key) {
      data.sort((a, b) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];

        if (sortConfig.key === 'dateJoined') {
          aValue = new Date(aValue);
          bValue = new Date(bValue);
        }

        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return data;
  }, [students, searchQuery, statusFilter, sortConfig]);

  // --- PAGINATION LOGIC ---
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = processedStudents.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(processedStudents.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <span className="sort-spacer" />;
    return sortConfig.direction === 'asc' ? <FiChevronUp /> : <FiChevronDown />;
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <div className="admin-students-page">
      <div className="page-header">
        <h2>Student Management</h2>
        <div className="header-actions">
          <button className="btn-export">
            <FiDownload /> Export List
          </button>
          
          <button className="btn-add" onClick={() => setIsAddModalOpen(true)}>
            <FiPlus /> Add New Student
          </button>
        </div>
      </div>

      <div className="table-card">
        <div className="toolbar-wrapper" style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <div className="search-wrapper" style={{ marginBottom: 0, flex: 1, minWidth: '250px' }}>
            <FiSearch />
            <input 
              type="text" 
              placeholder="Search by name, email, or ID..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filters-group" style={{ display: 'flex', gap: '10px' }}>
            <CustomSelect 
              value={statusFilter} 
              onChange={setStatusFilter} 
              options={statusOptions}
              icon={<FiActivity />}
            />
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <ModularLoader size="large" color="primary" />
            <p style={{ marginTop: '1rem', color: '#888' }}>Loading student data...</p>
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: '40px' }}></th>
                    <th onClick={() => requestSort('name')} style={{ cursor: 'pointer' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        Student Name {getSortIcon('name')}
                      </div>
                    </th>
                    <th>Student ID</th>
                    <th>Gender</th>
                    <th onClick={() => requestSort('dateJoined')} style={{ cursor: 'pointer' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        Date Joined {getSortIcon('dateJoined')}
                      </div>
                    </th>
                    <th onClick={() => requestSort('status')} style={{ cursor: 'pointer' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        Status {getSortIcon('status')}
                      </div>
                    </th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {currentItems.length > 0 ? (
                    currentItems.map((student) => {
                      const realId = student.id || student._id;
                      const isExpanded = expandedRowId === realId;
                      
                      return (
                        <React.Fragment key={realId}>
                          <tr 
                            className={`student-row ${isExpanded ? 'row-expanded-parent' : ''}`}
                            onClick={() => toggleRow(realId)}
                          > 
                            <td className="chevron-cell">
                              <button className={`btn-expand ${isExpanded ? 'open' : ''}`}>
                                <FiChevronDown />
                              </button>
                            </td>
                            <td>
                              <div className="user-info-cell" style={{ paddingLeft: 0 }}>
                                {student.avatar ? (
                                  <img 
                                    src={student.avatar} 
                                    alt={student.name} 
                                    className="avatar-circle" 
                                  />
                                ) : (
                                  <div className="avatar-circle">
                                    {getInitials(student.name)}
                                  </div>
                                )}
                                <div>
                                  <span className="name-text" style={{ fontSize: '0.95rem' }}>{student.name}</span>
                                  <span className="email-text">{student.email}</span>
                                </div>
                              </div>
                            </td>
                            <td><span className="id-badge">{student.studentId}</span></td>
                            <td>{student.gender}</td>
                            <td>{new Date(student.dateJoined).toLocaleDateString()}</td>
                            <td>
                              <span className={`status-badge ${student.status.toLowerCase()}`}>
                                <span className="dot"></span>
                                {student.status}
                              </span>
                            </td>
                            <td>
                              <div className="actions-cell">
                                <button 
                                  className="btn-edit" 
                                  title="Edit Profile"
                                  onClick={(e) => handleEditClick(e, student)}
                                >
                                  <FiEdit />
                                </button>
                                {student.status === 'Active' ? (
                                  <button 
                                    className="btn-delete" 
                                    title="Deactivate Account"
                                    onClick={(e) => toggleStatus(e, realId, student.status)}
                                    style={{ backgroundColor: 'rgba(255, 82, 82, 0.1)', color: '#FF5252' }}
                                  >
                                    <FiUserX /> 
                                  </button>
                                ) : (
                                  <button 
                                    className="btn-edit"
                                    title="Activate Account"
                                    onClick={(e) => toggleStatus(e, realId, student.status)}
                                    style={{ backgroundColor: 'rgba(0, 200, 83, 0.1)', color: '#00C853' }}
                                  >
                                    <FiUserCheck />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                          
                          <tr className="expanded-row-container">
                            <td colSpan="7" style={{ padding: 0, border: 0 }}>
                              <div className={`expanded-row-wrapper ${isExpanded ? 'open' : ''}`}>
                                <div className="expanded-row-inner">
                                  <div className="expanded-content">
                                    <h4 className="details-title">Student Information</h4>
                                    <div className="details-grid">
                                      <div className="detail-item">
                                        <div className="icon"><FiHash /></div>
                                        <div className="info">
                                          <label>Grade & Section</label>
                                          <p>{student.grade || 'N/A'}</p>
                                        </div>
                                      </div>
                                      <div className="detail-item">
                                        <div className="icon"><FiCalendar /></div>
                                        <div className="info">
                                          <label>Date of Birth</label>
                                          <p>{student.dob ? new Date(student.dob).toLocaleDateString() : 'N/A'}</p>
                                        </div>
                                      </div>
                                      <div className="detail-item">
                                        <div className="icon"><FiUsers /></div>
                                        <div className="info">
                                          <label>Parent/Guardian</label>
                                          <p>{student.parentName || 'N/A'}</p>
                                        </div>
                                      </div>
                                      <div className="detail-item">
                                        <div className="icon"><FiPhone /></div>
                                        <div className="info">
                                          <label>Contact Number</label>
                                          <p>{student.parentContact || 'N/A'}</p>
                                        </div>
                                      </div>
                                      <div className="detail-item full-width">
                                        <div className="icon"><FiMapPin /></div>
                                        <div className="info">
                                          <label>Address</label>
                                          <p>{student.address || 'N/A'}</p>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        </React.Fragment>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>
                        No students found matching your filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {processedStudents.length > 0 && (
              <div className="pagination-footer">
                <span>
                  Showing <strong>{indexOfFirstItem + 1}</strong> to <strong>{Math.min(indexOfLastItem, processedStudents.length)}</strong> of <strong>{processedStudents.length}</strong> entries
                </span>
                
                <div className="pagination-controls">
                  <button 
                    onClick={() => paginate(currentPage - 1)} 
                    disabled={currentPage === 1}
                    style={{ opacity: currentPage === 1 ? 0.5 : 1, cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}
                  >
                    <FiChevronLeft />
                  </button>
                  
                  {[...Array(totalPages)].map((_, i) => (
                    <button 
                      key={i + 1} 
                      onClick={() => paginate(i + 1)}
                      className={currentPage === i + 1 ? 'active' : ''}
                    >
                      {i + 1}
                    </button>
                  ))}

                  <button 
                    onClick={() => paginate(currentPage + 1)} 
                    disabled={currentPage === totalPages}
                    style={{ opacity: currentPage === totalPages ? 0.5 : 1, cursor: currentPage === totalPages ? 'not-allowed' : 'pointer' }}
                  >
                    <FiChevronRight />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <AddStudentModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onSave={handleSaveStudent}
      />

      <EditStudentModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSave={handleUpdateStudent}
        student={editingStudent}
      />
    </div>
  );
};

export default Student;