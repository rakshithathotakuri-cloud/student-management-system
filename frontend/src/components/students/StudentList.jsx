import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import Header from '../common/Header';
import DeleteModal from '../common/DeleteModal';
import { studentApi, downloadFile } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const DEPT_COLORS = [
  'badge-blue', 'badge-cyan', 'badge-green', 'badge-amber', 'badge-purple'
];
const deptColor = (dept) => {
  const sum = dept?.split('').reduce((a, c) => a + c.charCodeAt(0), 0) || 0;
  return DEPT_COLORS[sum % DEPT_COLORS.length];
};

const StudentList = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [departments, setDepartments] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [exporting, setExporting] = useState('');

  const [pagination, setPagination] = useState({ currentPage: 0, totalPages: 0, totalItems: 0 });
  const [filters, setFilters] = useState({ search: '', department: '', page: 0, size: 10, sortBy: 'fullName', sortDir: 'asc' });

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        search: filters.search || undefined,
        department: filters.department || undefined,
        page: filters.page,
        size: filters.size,
        sortBy: filters.sortBy,
        sortDir: filters.sortDir,
      };
      const r = await studentApi.getAll(params);
      const data = r.data.data;
      setStudents(data.students);
      setPagination({ currentPage: data.currentPage, totalPages: data.totalPages, totalItems: data.totalItems });
    } catch {
      toast.error('Failed to fetch students');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  useEffect(() => {
    studentApi.getDepartments().then(r => setDepartments(r.data.data)).catch(() => {});
  }, []);

  const handleDelete = async (id) => {
    setDeleteLoading(true);
    try {
      await studentApi.delete(id);
      toast.success('Student deleted successfully');
      setDeleteTarget(null);
      fetchStudents();
    } catch {
      toast.error('Failed to delete student');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleExport = async (type) => {
    setExporting(type);
    try {
      const r = type === 'excel' ? await studentApi.exportExcel() : await studentApi.exportPdf();
      downloadFile(r.data, `students.${type === 'excel' ? 'xlsx' : 'pdf'}`);
      toast.success(`Exported as ${type.toUpperCase()} ✅`);
    } catch {
      toast.error('Export failed');
    } finally {
      setExporting('');
    }
  };

  const handleSearch = (e) => {
    setFilters(prev => ({ ...prev, search: e.target.value, page: 0 }));
  };

  const handleDeptFilter = (e) => {
    setFilters(prev => ({ ...prev, department: e.target.value, page: 0 }));
  };

  const handlePage = (page) => {
    setFilters(prev => ({ ...prev, page }));
  };

  const handleSort = (sortBy) => {
    setFilters(prev => ({
      ...prev, sortBy,
      sortDir: prev.sortBy === sortBy && prev.sortDir === 'asc' ? 'desc' : 'asc',
      page: 0
    }));
  };

  const SortIcon = ({ field }) => {
    if (filters.sortBy !== field) return <span style={{ opacity: 0.3 }}>↕</span>;
    return <span>{filters.sortDir === 'asc' ? '↑' : '↓'}</span>;
  };

  const startItem = pagination.totalItems === 0 ? 0 : pagination.currentPage * filters.size + 1;
  const endItem = Math.min((pagination.currentPage + 1) * filters.size, pagination.totalItems);

  return (
    <>
      <Header title="Students" />
      <div className="page-content">
        {/* Toolbar */}
        <div className="toolbar">
          <div className="search-input-wrapper" style={{ maxWidth: 340 }}>
            <span className="search-icon">🔍</span>
            <input
              className="form-control search-input"
              placeholder="Search by name..."
              value={filters.search}
              onChange={handleSearch}
            />
          </div>
          <select className="form-control" style={{ width: 200 }} value={filters.department} onChange={handleDeptFilter}>
            <option value="">All Departments</option>
            {departments.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 10 }}>
            <button className="btn btn-secondary btn-sm" onClick={() => handleExport('excel')} disabled={exporting === 'excel'}>
              {exporting === 'excel' ? '⏳' : '📊'} Excel
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => handleExport('pdf')} disabled={exporting === 'pdf'}>
              {exporting === 'pdf' ? '⏳' : '📄'} PDF
            </button>
            {isAdmin && (
              <button className="btn btn-primary btn-sm" onClick={() => navigate('/students/add')}>
                ➕ Add Student
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th onClick={() => handleSort('fullName')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  Name <SortIcon field="fullName" />
                </th>
                <th onClick={() => handleSort('email')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  Email <SortIcon field="email" />
                </th>
                <th onClick={() => handleSort('department')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  Department <SortIcon field="department" />
                </th>
                <th>Course</th>
                <th>Phone</th>
                <th>Date of Birth</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8}><div className="loading-wrapper"><div className="spinner" /></div></td></tr>
              ) : students.length === 0 ? (
                <tr><td colSpan={8}>
                  <div className="empty-state">
                    <div className="empty-state-icon">👤</div>
                    <div className="empty-state-text">No students found</div>
                    <div className="empty-state-sub">
                      {filters.search || filters.department ? 'Try adjusting your search filters' : 'Add your first student'}
                    </div>
                  </div>
                </td></tr>
              ) : students.map((s, i) => (
                <tr key={s.id}>
                  <td style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
                    {pagination.currentPage * filters.size + i + 1}
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="avatar" style={{ width: 32, height: 32, fontSize: '0.75rem' }}>
                        {s.fullName[0]}
                      </div>
                      <span style={{ fontWeight: 600 }}>{s.fullName}</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{s.email}</td>
                  <td><span className={`badge ${deptColor(s.department)}`}>{s.department}</span></td>
                  <td>{s.course}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>{s.phoneNumber}</td>
                  <td style={{ fontSize: '0.85rem' }}>
                    {s.dateOfBirth ? format(new Date(s.dateOfBirth), 'MMM dd, yyyy') : '-'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {isAdmin && (
                        <>
                          <button
                            className="btn btn-secondary btn-sm btn-icon"
                            onClick={() => navigate(`/students/edit/${s.id}`)}
                            title="Edit"
                          >✏️</button>
                          <button
                            className="btn btn-danger btn-sm btn-icon"
                            onClick={() => setDeleteTarget(s)}
                            title="Delete"
                          >🗑</button>
                        </>
                      )}
                      {!isAdmin && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>View only</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination */}
          {!loading && pagination.totalPages > 0 && (
            <div className="pagination">
              <div className="pagination-info">
                Showing {startItem}–{endItem} of {pagination.totalItems} students
              </div>
              <div className="pagination-controls">
                <button className="page-btn" onClick={() => handlePage(0)} disabled={pagination.currentPage === 0}>«</button>
                <button className="page-btn" onClick={() => handlePage(pagination.currentPage - 1)} disabled={pagination.currentPage === 0}>‹</button>
                {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                  const page = Math.max(0, Math.min(pagination.currentPage - 2, pagination.totalPages - 5)) + i;
                  return (
                    <button key={page} className={`page-btn ${page === pagination.currentPage ? 'active' : ''}`}
                      onClick={() => handlePage(page)}>
                      {page + 1}
                    </button>
                  );
                })}
                <button className="page-btn" onClick={() => handlePage(pagination.currentPage + 1)} disabled={pagination.currentPage >= pagination.totalPages - 1}>›</button>
                <button className="page-btn" onClick={() => handlePage(pagination.totalPages - 1)} disabled={pagination.currentPage >= pagination.totalPages - 1}>»</button>
              </div>
            </div>
          )}
        </div>

        <DeleteModal
          student={deleteTarget}
          onConfirm={handleDelete}
          onClose={() => setDeleteTarget(null)}
          loading={deleteLoading}
        />
      </div>
    </>
  );
};

export default StudentList;
