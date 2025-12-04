import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios'; 
import { 
  FiSearch, FiPlus, FiDownload, FiEdit, 
  FiUserCheck, FiUserX, FiChevronUp, FiChevronDown, FiBriefcase, FiActivity, FiChevronLeft, FiChevronRight 
} from 'react-icons/fi';
import { ModularLoader } from '../../components/Loaders';
import AddFacultyModal from '../../components/AddFacultyModal';
import EditFacultyModal from '../../components/EditFacultyModal'; // 1. Import Edit Modal
import CustomSelect from '../../components/CustomSelect'; 
import './Faculty.scss';

const Faculty = () => {
  const [facultyMembers, setFacultyMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false); // 2. Edit Modal State
  const [editingFaculty, setEditingFaculty] = useState(null); // 3. Selected Faculty State

  // --- FILTER & SEARCH STATE ---
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // --- SORT STATE ---
  const [sortConfig, setSortConfig] = useState({ key: 'dateJoined', direction: 'desc' });

  // --- PAGINATION STATE ---
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5); 

  const roleOptions = [
    { value: 'All', label: 'All Roles' },
    { value: 'Admin', label: 'Admin' },
    { value: 'Teacher', label: 'Teacher' }
  ];

  const statusOptions = [
    { value: 'All', label: 'All Statuses' },
    { value: 'Active', label: 'Active' },
    { value: 'Deactivated', label: 'Deactivated' }
  ];

  const fetchFaculty = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3000/api/faculty');
      setFacultyMembers(response.data);
    } catch (error) {
      console.error("Failed to fetch faculty", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaculty();
  }, []);

  const handleSaveFaculty = (newFacultyFromApi) => {
    setFacultyMembers([newFacultyFromApi, ...facultyMembers]);
  };

  // 4. Handle Opening Edit Modal
  const handleEditClick = (faculty) => {
    setEditingFaculty(faculty);
    setIsEditModalOpen(true);
  };

  // 5. Handle Saving Edits
  const handleUpdateFaculty = (updatedFaculty) => {
    setFacultyMembers(prev => prev.map(member => 
      (member.id === updatedFaculty.id || member._id === updatedFaculty.id) ? updatedFaculty : member
    ));
  };

  const toggleStatus = async (id, currentStatus) => {
    if (!id) return;

    const newStatus = currentStatus === 'Active' ? 'Deactivated' : 'Active';
    
    setFacultyMembers(prev => prev.map(member => 
      (member.id === id || member._id === id) ? { ...member, status: newStatus } : member
    ));

    try {
      await axios.put(`http://localhost:3000/api/faculty/${id}`, { 
        status: newStatus 
      });
    } catch (error) {
      console.error("Failed to update status", error);
      setFacultyMembers(prev => prev.map(member => 
        (member.id === id || member._id === id) ? { ...member, status: currentStatus } : member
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

  const processedFaculty = useMemo(() => {
    let data = [...facultyMembers];

    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      data = data.filter(member => 
        member.name.toLowerCase().includes(lowerQuery) ||
        member.email.toLowerCase().includes(lowerQuery)
      );
    }

    if (roleFilter !== 'All') {
      data = data.filter(member => member.role === roleFilter);
    }

    if (statusFilter !== 'All') {
      data = data.filter(member => member.status === statusFilter);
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
  }, [facultyMembers, searchQuery, roleFilter, statusFilter, sortConfig]);

  // --- PAGINATION LOGIC ---
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = processedFaculty.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(processedFaculty.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, roleFilter, statusFilter]);

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <span className="sort-spacer" />;
    return sortConfig.direction === 'asc' ? <FiChevronUp /> : <FiChevronDown />;
  };

  return (
    <div className="admin-users-page">
      <div className="page-header">
        <h2>Faculty Management</h2>
        <div className="header-actions">
          <button className="btn-export">
            <FiDownload /> Export List
          </button>
          
          <button className="btn-add" onClick={() => setIsAddModalOpen(true)}>
            <FiPlus /> Add New Faculty
          </button>
        </div>
      </div>

      <div className="table-card">
        <div className="toolbar-wrapper" style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <div className="search-wrapper" style={{ marginBottom: 0, flex: 1, minWidth: '250px' }}>
            <FiSearch />
            <input 
              type="text" 
              placeholder="Search faculty..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filters-group" style={{ display: 'flex', gap: '10px' }}>
            <CustomSelect 
              value={roleFilter} 
              onChange={setRoleFilter} 
              options={roleOptions}
              icon={<FiBriefcase />}
            />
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
            <p style={{ marginTop: '1rem', color: '#888' }}>Loading faculty data...</p>
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th onClick={() => requestSort('name')} style={{ cursor: 'pointer' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        Faculty Name {getSortIcon('name')}
                      </div>
                    </th>
                    <th onClick={() => requestSort('dateJoined')} style={{ cursor: 'pointer' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        Date Joined {getSortIcon('dateJoined')}
                      </div>
                    </th>
                    <th onClick={() => requestSort('role')} style={{ cursor: 'pointer' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        Role {getSortIcon('role')}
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
                    currentItems.map((member, index) => {
                      const realId = member.id || member._id;
                      return (
                        <tr key={realId}> 
                          <td>{indexOfFirstItem + index + 1}</td>
                          <td>
                            <div className="user-info-cell" style={{ paddingLeft: 0 }}>
                              <div>
                                <span className="name-text" style={{ fontSize: '0.95rem' }}>{member.name}</span>
                                <span className="email-text">{member.email}</span>
                              </div>
                            </div>
                          </td>
                          <td>{new Date(member.dateJoined).toLocaleDateString()}</td>
                          <td>{member.role}</td>
                          <td>
                            <span className={`status-badge ${member.status.toLowerCase()}`}>
                              <span className="dot"></span>
                              {member.status}
                            </span>
                          </td>
                          <td>
                            <div className="actions-cell">
                              {/* 6. Wire up Edit Button */}
                              <button 
                                className="btn-edit" 
                                title="Edit Profile"
                                onClick={() => handleEditClick(member)}
                              >
                                <FiEdit />
                              </button>

                              {member.status === 'Active' ? (
                                <button 
                                  className="btn-delete" 
                                  title="Deactivate Account"
                                  onClick={() => toggleStatus(realId, member.status)}
                                  style={{ backgroundColor: 'rgba(255, 82, 82, 0.1)', color: '#FF5252' }}
                                >
                                  <FiUserX /> 
                                </button>
                              ) : (
                                <button 
                                  className="btn-edit"
                                  title="Activate Account"
                                  onClick={() => toggleStatus(realId, member.status)}
                                  style={{ backgroundColor: 'rgba(0, 200, 83, 0.1)', color: '#00C853' }}
                                >
                                  <FiUserCheck />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>
                        No faculty found matching your filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {processedFaculty.length > 0 && (
              <div className="pagination-footer">
                <span>
                  Showing <strong>{indexOfFirstItem + 1}</strong> to <strong>{Math.min(indexOfLastItem, processedFaculty.length)}</strong> of <strong>{processedFaculty.length}</strong> entries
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

      <AddFacultyModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onSave={handleSaveFaculty}
      />

      {/* 7. Render Edit Modal */}
      <EditFacultyModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSave={handleUpdateFaculty}
        faculty={editingFaculty}
      />
    </div>
  );
};

export default Faculty;