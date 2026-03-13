import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardApi } from '../api';
import PageHeader from '../components/PageHeader';

export default function Dashboard() {
  const [data,    setData]    = useState(null);  
  const [loading, setLoading] = useState(true);  
  const [error,   setError]   = useState(null); 

  useEffect(() => {
    dashboardApi.get()
      .then(res => setData(res.data.data))
      .catch(err => setError(err.friendlyMessage || 'Failed to load dashboard.'))
      .finally(() => setLoading(false));
  }, []); 

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  return (
    <>
      <PageHeader title="Dashboard" subtitle={todayLabel} />

      <div className="page-body page-enter">

        {/* Error alert — only shows if something went wrong */}
        {error && <div className="alert alert-error">⚠ {error}</div>}

        {/* ── Summary Cards ───────────────────────────────── */}
        <div className="stats-grid">

          <div className="stat-card green">
            <div className="stat-label">Total Employees</div>
            {/* Show '—' while loading, then show real number */}
            <div className="stat-value">{loading ? '—' : data?.total_employees ?? 0}</div>
            <div className="stat-sub">Active headcount</div>
          </div>

          <div className="stat-card amber">
            <div className="stat-label">Present Today</div>
            <div className="stat-value">{loading ? '—' : data?.total_present_today ?? 0}</div>
            <div className="stat-sub">Marked present</div>
          </div>

          <div className="stat-card red">
            <div className="stat-label">Absent Today</div>
            <div className="stat-value">{loading ? '—' : data?.total_absent_today ?? 0}</div>
            <div className="stat-sub">Marked absent</div>
          </div>

        </div>

        {/* ── Two columns: Dept table + Quick Actions ─────── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

          {/* Department Breakdown */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">Department Breakdown</span>
            </div>
            <div className="card-body" style={{ padding: '12px 0' }}>

              {loading ? (
                
                <div className="loading-state"><span className="spinner" /></div>

              ) : !data?.department_breakdown?.length ? (
                
                <div className="empty-state">
                  <div className="empty-state-icon">🏢</div>
                  <h3>No departments yet</h3>
                  <p>Add employees to see the breakdown.</p>
                </div>

              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Department</th>
                      <th>Employees</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.department_breakdown.map(dept => (
                      <tr key={dept.department}>
                        <td className="td-main">
                          <span className="dept-badge">{dept.department}</span>
                        </td>
                        <td>{dept.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">Quick Actions</span>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>

              {/* Link acts like a button but navigates to a page */}
              <Link to="/employees" className="btn btn-primary" style={{ justifyContent: 'flex-start' }}>
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/>
                </svg>
                Add New Employee
              </Link>

              <Link to="/attendance" className="btn btn-accent" style={{ justifyContent: 'flex-start' }}>
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <rect x="3" y="4" width="18" height="18" rx="2"/>
                  <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
                  <line x1="3" y1="10" x2="21" y2="10"/>
                  <polyline points="9 16 11 18 15 14"/>
                </svg>
                Mark Attendance
              </Link>

              <Link to="/employees" className="btn btn-ghost" style={{ justifyContent: 'flex-start' }}>
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
                View All Employees
              </Link>

              <Link to="/attendance" className="btn btn-ghost" style={{ justifyContent: 'flex-start' }}>
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <rect x="3" y="4" width="18" height="18" rx="2"/>
                  <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
                  <line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
                View All Attendance
              </Link>

            </div>
          </div>

        </div>
      </div>
    </>
  );
}
