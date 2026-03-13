import { useEffect, useState } from 'react';
import { useAttendance } from '../hooks/useAttendance';
import { useEmployees }  from '../hooks/useEmployees';
import PageHeader            from '../components/PageHeader';
import MarkAttendanceModal   from '../components/MarkAttendanceModal';
import ConfirmDialog         from '../components/ConfirmDialog';

function getInitials(name) {
  return name.split(' ').map(p => p[0]).join('').toUpperCase().slice(0, 2);
}

const getTodayDate = () => new Date().toISOString().split('T')[0];

export default function Attendance() {
  const {
    records,
    loading,
    error,
    fetchAttendance,
    markAttendance,
    removeRecord,
  } = useAttendance();

  const { employees, fetchEmployees } = useEmployees();
  const [showMarkModal,  setShowMarkModal]  = useState(false);
  const [deleteTarget,   setDeleteTarget]   = useState(null);
  const [deleteLoading,  setDeleteLoading]  = useState(false);

  const [successMsg, setSuccessMsg] = useState('');

  const [empFilter,    setEmpFilter]    = useState('');
  const [dateFilter,   setDateFilter]   = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  
  useEffect(() => {
    fetchAttendance();
    fetchEmployees();
  }, [fetchAttendance, fetchEmployees]);

  const handleMark = async (formData) => {
    await markAttendance(formData);
    setSuccessMsg('Attendance marked successfully.');
    setTimeout(() => setSuccessMsg(''), 3000);
    setShowMarkModal(false);
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await removeRecord(deleteTarget.id);
      setDeleteTarget(null); 
    } finally {
      setDeleteLoading(false);
    }
  };
  const clearFilters = () => {
    setEmpFilter('');
    setDateFilter('');
    setStatusFilter('');
  };

  const filteredRecords = records.filter(rec => {
    const matchEmp    = !empFilter    || String(rec.employee) === empFilter;
    const matchDate   = !dateFilter   || rec.date   === dateFilter;
    const matchStatus = !statusFilter || rec.status === statusFilter;
    return matchEmp && matchDate && matchStatus;
  });
  const presentCount = filteredRecords.filter(r => r.status === 'Present').length;
  const absentCount  = filteredRecords.filter(r => r.status === 'Absent').length;

  const hasActiveFilters = empFilter || dateFilter || statusFilter;

  return (
    <>
      {}
      <PageHeader
        title="Attendance"
        subtitle={`${records.length} total record${records.length !== 1 ? 's' : ''}`}
        actions={
          <button
            className="btn btn-accent"
            onClick={() => setShowMarkModal(true)}
            disabled={!employees.length} 
            title={!employees.length ? 'Add employees first' : ''}
          >
            <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <polyline points="9 11 12 14 22 4"/>
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
            </svg>
            Mark Attendance
          </button>
        }
      />

      <div className="page-body page-enter">

        {/* Alerts */}
        {successMsg && <div className="alert alert-success">✓ {successMsg}</div>}
        {error      && <div className="alert alert-error">⚠ {error}</div>}

        {/* Warn admin if no employees exist yet */}
        {!employees.length && !loading && (
          <div className="alert alert-error">
            ⚠ No employees found. Please add employees before marking attendance.
          </div>
        )}

        {/* ── Filter Bar ──────────────────────────────────── */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-body" style={{ padding: '14px 20px' }}>
            <div className="toolbar">

              {/* Filter by employee */}
              <select
                className="form-select"
                style={{ flex: 1, minWidth: 180, padding: '8px 12px' }}
                value={empFilter}
                onChange={e => setEmpFilter(e.target.value)}
              >
                <option value="">All Employees</option>
                {employees.map(emp => (
                  <option key={emp.id} value={String(emp.id)}>
                    {emp.full_name} ({emp.employee_id})
                  </option>
                ))}
              </select>

              {/* Filter by date */}
              <input
                type="date"
                className="form-input"
                style={{ flex: '0 0 160px' }}
                value={dateFilter}
                onChange={e => setDateFilter(e.target.value)}
              />

              {/* Filter by status */}
              <select
                className="form-select"
                style={{ flex: '0 0 140px', padding: '8px 12px' }}
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="">All Status</option>
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
              </select>

              {/* Only show Clear button if a filter is active */}
              {hasActiveFilters && (
                <button className="btn btn-ghost btn-sm" onClick={clearFilters}>
                  Clear Filters
                </button>
              )}

            </div>
          </div>
        </div>

        {/* ── Summary row: present / absent count ─────────── */}
        {filteredRecords.length > 0 && (
          <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center' }}>
            <span style={{ fontSize: '.82rem', color: 'var(--ink-mute)' }}>
              Showing <strong style={{ color: 'var(--ink)' }}>{filteredRecords.length}</strong> record{filteredRecords.length !== 1 ? 's' : ''} —
            </span>
            <span className="badge badge-green">{presentCount} Present</span>
            <span className="badge badge-red">{absentCount} Absent</span>
          </div>
        )}

        {/* ── Attendance Table ─────────────────────────────── */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Attendance Records</span>
          </div>

          {loading ? (
            
            <div className="loading-state">
              <span className="spinner spinner-lg" />
              <span>Loading attendance records…</span>
            </div>

          ) : filteredRecords.length === 0 ? (
            
            <div className="empty-state">
              <div className="empty-state-icon">📅</div>
              <h3>
                {hasActiveFilters ? 'No records match your filters' : 'No attendance records yet'}
              </h3>
              <p>
                {hasActiveFilters
                  ? 'Try clearing some filters.'
                  : 'Click "Mark Attendance" to start tracking.'}
              </p>
              {!hasActiveFilters && employees.length > 0 && (
                <button className="btn btn-accent" style={{ marginTop: 8 }} onClick={() => setShowMarkModal(true)}>
                  Mark First Attendance
                </button>
              )}
            </div>

          ) : (
           
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Employee ID</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Recorded At</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.map(rec => (
                    <tr key={rec.id}>

                      {/* Avatar + Name */}
                      <td>
                        <div className="employee-cell">
                          <div className="avatar" style={{ width: 28, height: 28, fontSize: '.68rem' }}>
                            {getInitials(rec.employee_name || '?')}
                          </div>
                          <span className="td-main">{rec.employee_name}</span>
                        </div>
                      </td>

                      {/* Employee ID code */}
                      <td>
                        <code style={{
                          fontSize: '.8rem', background: 'var(--canvas)',
                          padding: '2px 6px', borderRadius: 4, border: '1px solid var(--border)'
                        }}>
                          {rec.employee_id_code}
                        </code>
                      </td>

                      {/* Date — shows "Today" badge if it's today */}
                      <td style={{ fontWeight: 500 }}>
                        {new Date(rec.date + 'T00:00:00').toLocaleDateString('en-US', {
                          weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
                        })}
                        {rec.date === getTodayDate() && (
                          <span className="badge badge-amber" style={{ marginLeft: 8, fontSize: '.65rem' }}>
                            Today
                          </span>
                        )}
                      </td>

                      {/* Present = green badge, Absent = red badge */}
                      <td>
                        <span className={`badge ${rec.status === 'Present' ? 'badge-green' : 'badge-red'}`}>
                          {rec.status === 'Present' ? '✓' : '✗'} {rec.status}
                        </span>
                      </td>

                      {/* When this record was created */}
                      <td style={{ color: 'var(--ink-mute)', fontSize: '.8rem' }}>
                        {new Date(rec.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        {' '}
                        {new Date(rec.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </td>

                      {/* Delete button */}
                      <td>
                        <button
                          className="btn btn-danger btn-sm btn-icon"
                          title="Delete this record"
                          onClick={() => setDeleteTarget(rec)}
                        >
                          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6l-1 14H6L5 6"/>
                            <path d="M10 11v6M14 11v6M9 6V4h6v2"/>
                          </svg>
                        </button>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>
      </div>

      {/* Mark Attendance modal */}
      <MarkAttendanceModal
        open={showMarkModal}
        onClose={() => setShowMarkModal(false)}
        onMark={handleMark}
        employees={employees}
      />

      {/* Delete confirmation dialog */}
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
        title="Delete Attendance Record"
        message={`Delete the attendance record for "${deleteTarget?.employee_name}" on ${deleteTarget?.date}? This cannot be undone.`}
      />
    </>
  );
}
