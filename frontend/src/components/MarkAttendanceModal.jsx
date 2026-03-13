import { useState, useEffect } from 'react';
import Modal from './Modal';
const getTodayDate = () => new Date().toISOString().split('T')[0];

export default function MarkAttendanceModal({ open, onClose, onMark, employees }) {
  const [form,     setForm]     = useState({ employee: '', date: getTodayDate(), status: 'Present' });
  const [errors,   setErrors]   = useState({});
  const [loading,  setLoading]  = useState(false);
  const [apiError, setApiError] = useState('');
  useEffect(() => {
    if (open) {
      setForm({ employee: '', date: getTodayDate(), status: 'Present' });
      setErrors({});
      setApiError('');
    }
  }, [open]);

  const handleChange = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
    setErrors(prev => ({ ...prev, [field]: '' }));
    setApiError('');
  };

  const validate = () => {
    const errs = {};
    if (!form.employee) errs.employee = 'Please select an employee.';
    if (!form.date)     errs.date     = 'Date is required.';
    if (!form.status)   errs.status   = 'Status is required.';
    return errs;
  };

  const handleSubmit = async () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setLoading(true);
    setApiError('');
    try {
      await onMark({
        employee: Number(form.employee),
        date:     form.date,
        status:   form.status,
      });
      onClose();
    } catch (err) {
      setApiError(err.friendlyMessage || 'Failed to mark attendance.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Mark Attendance"
      subtitle="Record attendance status for an employee."
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button className="btn btn-accent" onClick={handleSubmit} disabled={loading}>
            {loading && <span className="spinner" />}
            Mark Attendance
          </button>
        </>
      }
    >
      {apiError && <div className="alert alert-error">⚠ {apiError}</div>}

      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">
            Employee <span style={{ color: 'var(--red)' }}>*</span>
          </label>
          <select
            className={`form-select ${errors.employee ? 'error' : ''}`}
            value={form.employee}
            onChange={handleChange('employee')}
          >
            <option value="">Select an employee</option>
            {employees.map(emp => (
              <option key={emp.id} value={emp.id}>
                {emp.full_name} ({emp.employee_id})
              </option>
            ))}
          </select>
          {errors.employee && <span className="form-error">⚠ {errors.employee}</span>}
        </div>
        <div className="form-grid form-grid-2">

          <div className="form-group">
            <label className="form-label">
              Date <span style={{ color: 'var(--red)' }}>*</span>
            </label>
            <input
              type="date"
              className={`form-input ${errors.date ? 'error' : ''}`}
              value={form.date}
              onChange={handleChange('date')}
              max={getTodayDate()}
            />
            {errors.date && <span className="form-error">⚠ {errors.date}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">
              Status <span style={{ color: 'var(--red)' }}>*</span>
            </label>
            <select className="form-select" value={form.status} onChange={handleChange('status')}>
              <option value="Present">✓ Present</option>
              <option value="Absent">✗ Absent</option>
            </select>
          </div>

        </div>
      </div>
    </Modal>
  );
}
