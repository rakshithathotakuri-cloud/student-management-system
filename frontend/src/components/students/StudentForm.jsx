import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import Header from '../common/Header';
import { studentApi } from '../../services/api';

const DEPARTMENTS = [
  'Computer Science', 'Electronics', 'Mechanical', 'Civil',
  'Information Technology', 'Electrical', 'Chemical', 'Biotechnology', 'Mathematics', 'Physics'
];

const COURSES = [
  'B.Tech', 'M.Tech', 'B.Sc', 'M.Sc', 'BCA', 'MCA', 'B.E', 'M.E',
  'B.Com', 'MBA', 'BBA', 'Ph.D'
];

const initialForm = {
  fullName: '', email: '', department: '', course: '',
  phoneNumber: '', dateOfBirth: ''
};

const StudentForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);

  useEffect(() => {
    if (isEdit) {
      studentApi.getById(id)
        .then(r => {
          const s = r.data.data;
          setForm({
            fullName: s.fullName, email: s.email,
            department: s.department, course: s.course,
            phoneNumber: s.phoneNumber,
            dateOfBirth: s.dateOfBirth
          });
        })
        .catch(() => toast.error('Failed to load student'))
        .finally(() => setFetching(false));
    }
  }, [id, isEdit]);

  const validate = () => {
    const errs = {};
    if (!form.fullName.trim()) errs.fullName = 'Full name is required';
    else if (form.fullName.length < 2) errs.fullName = 'Min 2 characters';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Invalid email';
    if (!form.department) errs.department = 'Department is required';
    if (!form.course) errs.course = 'Course is required';
    if (!form.phoneNumber.trim()) errs.phoneNumber = 'Phone is required';
    else if (!/^[+]?[0-9]{10,15}$/.test(form.phoneNumber)) errs.phoneNumber = 'Invalid phone (10-15 digits)';
    if (!form.dateOfBirth) errs.dateOfBirth = 'Date of birth is required';
    else if (new Date(form.dateOfBirth) >= new Date()) errs.dateOfBirth = 'Must be in the past';
    return errs;
  };

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(prev => ({ ...prev, [e.target.name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      if (isEdit) {
        await studentApi.update(id, form);
        toast.success('Student updated successfully! ✅');
      } else {
        await studentApi.create(form);
        toast.success('Student added successfully! 🎉');
      }
      navigate('/students');
    } catch (err) {
      const msg = err.response?.data?.message || 'Operation failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return (
    <>
      <Header title="Loading..." />
      <div className="page-content loading-wrapper"><div className="spinner" /></div>
    </>
  );

  return (
    <>
      <Header title={isEdit ? 'Edit Student' : 'Add New Student'} />
      <div className="page-content">
        <div className="card" style={{ maxWidth: 720, margin: '0 auto' }}>
          <div className="card-header">
            <div>
              <div className="card-title">{isEdit ? '✏️ Edit Student Details' : '➕ New Student Registration'}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
                {isEdit ? 'Update the student information below' : 'Fill in the details to add a new student'}
              </div>
            </div>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit} noValidate>
              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input name="fullName" className="form-control" placeholder="e.g. John Doe"
                    value={form.fullName} onChange={handleChange} />
                  {errors.fullName && <div className="form-error">⚠ {errors.fullName}</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <input name="email" type="email" className="form-control" placeholder="john@example.com"
                    value={form.email} onChange={handleChange} />
                  {errors.email && <div className="form-error">⚠ {errors.email}</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Department *</label>
                  <select name="department" className="form-control" value={form.department} onChange={handleChange}>
                    <option value="">Select Department</option>
                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  {errors.department && <div className="form-error">⚠ {errors.department}</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Course *</label>
                  <select name="course" className="form-control" value={form.course} onChange={handleChange}>
                    <option value="">Select Course</option>
                    {COURSES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  {errors.course && <div className="form-error">⚠ {errors.course}</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number *</label>
                  <input name="phoneNumber" className="form-control" placeholder="9876543210"
                    value={form.phoneNumber} onChange={handleChange} />
                  {errors.phoneNumber && <div className="form-error">⚠ {errors.phoneNumber}</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Date of Birth *</label>
                  <input name="dateOfBirth" type="date" className="form-control"
                    value={form.dateOfBirth} onChange={handleChange}
                    max={new Date().toISOString().split('T')[0]} />
                  {errors.dateOfBirth && <div className="form-error">⚠ {errors.dateOfBirth}</div>}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="btn btn-secondary"
                  onClick={() => navigate('/students')} disabled={loading}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? (
                    <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                    {isEdit ? 'Updating...' : 'Adding...'}</>
                  ) : (isEdit ? '✅ Update Student' : '➕ Add Student')}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default StudentForm;
