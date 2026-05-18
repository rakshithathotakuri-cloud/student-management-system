import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis } from 'recharts';
import Header from '../common/Header';
import { dashboardApi } from '../../services/api';
import { format } from 'date-fns';

const COLORS = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#ec4899'];

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.getStats()
      .then(r => setStats(r.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <>
      <Header title="Dashboard" />
      <div className="page-content loading-wrapper"><div className="spinner" /></div>
    </>
  );

  const deptData = stats?.studentsByDepartment
    ? Object.entries(stats.studentsByDepartment).map(([name, value]) => ({ name, value }))
    : [];

  return (
    <>
      <Header title="Dashboard" />
      <div className="page-content">
        {/* Stat Cards */}
        <div className="grid grid-4 mb-6">
          <div className="stat-card blue">
            <div className="stat-icon blue">👥</div>
            <div className="stat-value">{stats?.totalStudents ?? 0}</div>
            <div className="stat-label">Total Students</div>
          </div>
          <div className="stat-card cyan">
            <div className="stat-icon cyan">🆕</div>
            <div className="stat-value">{stats?.newStudentsThisMonth ?? 0}</div>
            <div className="stat-label">New This Month</div>
          </div>
          <div className="stat-card green">
            <div className="stat-icon green">🏫</div>
            <div className="stat-value">{stats?.totalDepartments ?? 0}</div>
            <div className="stat-label">Departments</div>
          </div>
          <div className="stat-card amber">
            <div className="stat-icon amber">📈</div>
            <div className="stat-value">{deptData.length > 0 ? Math.max(...deptData.map(d => d.value)) : 0}</div>
            <div className="stat-label">Largest Dept.</div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
          {/* Bar Chart */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">Students by Department</div>
            </div>
            <div className="card-body" style={{ height: 260 }}>
              {deptData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptData} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                    <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border-color)',
                        borderRadius: 8,
                        fontSize: 12
                      }}
                    />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {deptData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty-state">
                  <div className="empty-state-icon">📊</div>
                  <div className="empty-state-text">No data yet</div>
                </div>
              )}
            </div>
          </div>

          {/* Pie Chart */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">Department Distribution</div>
            </div>
            <div className="card-body" style={{ height: 260 }}>
              {deptData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={deptData} cx="50%" cy="50%" innerRadius={60} outerRadius={100}
                      dataKey="value" nameKey="name" label={({name, percent}) => `${name} ${(percent*100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {deptData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty-state">
                  <div className="empty-state-icon">🍩</div>
                  <div className="empty-state-text">No data yet</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Students */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Recently Added Students</div>
          </div>
          <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Department</th>
                  <th>Course</th>
                  <th>Phone</th>
                  <th>Added</th>
                </tr>
              </thead>
              <tbody>
                {stats?.recentStudents?.length > 0 ? stats.recentStudents.map(s => (
                  <tr key={s.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="avatar" style={{ width: 32, height: 32, fontSize: '0.75rem' }}>
                          {s.fullName[0]}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600 }}>{s.fullName}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="badge badge-blue">{s.department}</span></td>
                    <td>{s.course}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>{s.phoneNumber}</td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {s.createdAt ? format(new Date(s.createdAt), 'MMM dd, yyyy') : '-'}
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5}>
                      <div className="empty-state" style={{ padding: 32 }}>
                        <div className="empty-state-text">No recent students</div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
