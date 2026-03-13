import { useEffect, useState } from 'react';
import { useEmployees } from '../hooks/useEmployees';
import PageHeader from '../components/PageHeader';
import AddEmployeeModal from '../components/AddEmployeeModal';
import ConfirmDialog from '../components/ConfirmDialog';

function getInitials(name) {
  return name
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

const DEPT_COLORS = {
  Engineering: '#dbeafe',
  Marketing:   '#fce7f3',
  Sales:       '#dcfce7',
  HR:          '#fef9c3',
  Finance:     '#ede9fe',
  Operations:  '#ffedd5',
  Design:      '#cffafe',
  Legal:       '#f1f5f9',
  Other:       '#f1f0eb',
};

export default function Employees() {
  const {
    employees,
    loading,
    error,
    fetchEmployees,
    createEmployee,
    deleteEmployee,
  } = useEmployees();

  const [showAddModal,   setShowAddModal]   = useState(false);
  const [deleteTarget,   setDeleteTarget]   = useState(null);   
  const [deleteLoading,  setDeleteLoading]  = useState(false);
  const [search,     setSearch]     = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const handleCreate = async (formData) => {
    await createEmployee(formData);
    setSuccessMsg('Employee added successfully.');
    setTimeout(() => setSuccessMsg(''), 3000);
  };
  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await deleteEmployee(deleteTarget.id);
      setDeleteTarget(null); 
    } finally {
      setDeleteLoading(false);
    }
  };
  const allDepartments = [...new Set(employees.map(e => e.department))].sort();
  const filteredEmployees = employees.filter(emp => {
    const query      = search.toLowerCase();
    const matchSearch = !query
      || emp.full_name.toLowerCase().includes(query)
      || emp.employee_id.toLowerCase().includes(query)
      || emp.email.toLowerCase().includes(query);

    const matchDept = !deptFilter || emp.department === deptFilter;

    return matchSearch && matchDept;
  });

  return (
    <>
      {/* Page top bar with title and "Add Employee" button */}
      <PageHeader
        title="Employees"
        subtitle={`${employees.length} total employee${employees.length !== 1 ? 's' : ''}`}
        actions={
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Add Employee
          </button>
        }
      />

      <div className="page-body page-enter">

        {/* Success / Error banners */}
        {successMsg && <div className="alert alert-success">✓ {successMsg}</div>}
        {error      && <div className="alert alert-error">⚠ {error}</div>}

        <div className="card">
          {/* Card header: title + search + filter */}
          <div className="card-header">
            <span className="card-title">Employee Directory</span>

            <div className="toolbar">
              {/* Search box */}
              <div className="search-wrap" style={{ minWidth: 220 }}>
                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <circle cx="11" cy="11" r="8"/>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <input
                  className="search-input"
                  placeholder="Search by name, ID or email…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              {/* Department filter dropdown */}
              <select
                className="form-select"
                style={{ width: 160, padding: '8px 12px' }}
                value={deptFilter}
                onChange={e => setDeptFilter(e.target.value)}
              >
                <option value="">All Departments</option>
                {allDepartments.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          {/* ── Table body: 3 possible states ───────────────── */}

          {loading ? (
            <div className="loading-state">
              <span className="spinner spinner-lg" />
              <span>Loading employees…</span>
            </div>

          ) : filteredEmployees.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">👥</div>
              <h3>{search || deptFilter ? 'No results found' : 'No employees yet'}</h3>
              <p>
                {search || deptFilter
                  ? 'Try adjusting your search or filter.'
                  : 'Click "Add Employee" to get started.'}
              </p>
              {!search && !deptFilter && (
                <button className="btn btn-primary" style={{ marginTop: 8 }} onClick={() => setShowAddModal(true)}>
                  Add First Employee
                </button>
              )}
            </div>

          ) : (
            
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>ID</th>
                    <th>Department</th>
                    <th>Email</th>
                    <th>Present Days</th>
                    <th>Joined</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.map(emp => (
                    <tr key={emp.id}>

                      {/* Avatar + Name */}
                      <td>
                        <div className="employee-cell">
                          <div className="avatar">{getInitials(emp.full_name)}</div>
                          <span className="td-main">{emp.full_name}</span>
                        </div>
                      </td>

                      {/* Employee ID badge */}
                      <td>
                        <code style={{
                          fontSize: '.8rem', background: 'var(--canvas)',
                          padding: '2px 6px', borderRadius: 4, border: '1px solid var(--border)'
                        }}>
                          {emp.employee_id}
                        </code>
                      </td>

                      {/* Department with color */}
                      <td>
                        <span className="dept-badge" style={{ background: DEPT_COLORS[emp.department] }}>
                          {emp.department}
                        </span>
                      </td>

                      <td style={{ color: 'var(--ink-mute)' }}>{emp.email}</td>

                      {/* How many days this employee was Present */}
                      <td>
                        <span className="badge badge-green">{emp.total_present} days</span>
                      </td>

                      {/* Date joined */}
                      <td style={{ color: 'var(--ink-mute)', fontSize: '.8rem' }}>
                        {new Date(emp.created_at).toLocaleDateString('en-US', {
                          month: 'short', day: 'numeric', year: 'numeric'
                        })}
                      </td>

                      {/* Delete button — sets the target, opening the dialog */}
                      <td>
                        <button
                          className="btn btn-danger btn-sm btn-icon"
                          title="Delete employee"
                          onClick={() => setDeleteTarget(emp)}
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

      {/* Add Employee modal — hidden until showAddModal = true */}
      <AddEmployeeModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onCreate={handleCreate}
      />

      {/* Delete confirmation dialog — hidden until deleteTarget is set */}
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
        title="Delete Employee"
        message={`Are you sure you want to delete "${deleteTarget?.full_name}"? This will also remove all their attendance records and cannot be undone.`}
      />
    </>
  );
}
