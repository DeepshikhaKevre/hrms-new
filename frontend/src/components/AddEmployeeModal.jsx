import { useState } from 'react';
import Modal from './Modal';

const DEPARTMENTS = [
  'Engineering', 'Marketing', 'Sales', 'HR',
  'Finance', 'Operations', 'Design', 'Legal', 'Other'
];

const emptyForm = { employee_id: '', full_name: '', email: '', department: '' };

export default function AddEmployeeModal({ open, onClose, onCreate }) {
  const [form,     setForm]     = useState(emptyForm);
  const [errors,   setErrors]   = useState({});
  const [loading,  setLoading]  = useState(false);
  const [apiError, setApiError] = useState('');

  const handleChange = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
    setErrors(prev => ({ ...prev, [field]: '' }));
    setApiError('');
  };

  const validate = () => {
    const errs = {};
    if (!form.employee_id.trim()) errs.employee_id = 'Employee ID is required.';
    if (!form.full_name.trim())   errs.full_name   = 'Full name is required.';
    if (!form.email.trim()) {
      errs.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errs.email = 'Enter a valid email address.';
    }
    if (!form.department) errs.department = 'Please select a department.';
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
      await onCreate(form);
      setForm(emptyForm);
      setErrors({});
      onClose();
    } catch (err) {
      setApiError(err.friendlyMessage || 'Failed to create employee.');
    } finally {
      setLoading(false);
    }
  };
  const handleClose = () => {
    setForm(emptyForm);
    setErrors({});
    setApiError('');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Add New Employee"
      subtitle="Fill in the details to register a new employee."
      footer={
        <>
          <button className="btn btn-ghost" onClick={handleClose} disabled={loading}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading && <span className="spinner" />}
            Add Employee
          </button>
        </>
      }
    >
      {apiError && (
        <div className="alert alert-error" style={{ marginBottom: 16 }}>
          ⚠ {apiError}
        </div>
      )}

      <div className="form-grid">
        <div className="form-grid form-grid-2">
          <div className="form-group">
            <label className="form-label">Employee ID <span>*</span></label>
            <input
              className={`form-input ${errors.employee_id ? 'error' : ''}`}
              placeholder="e.g. EMP001"
              value={form.employee_id}
              onChange={handleChange('employee_id')}
            />
            {errors.employee_id && <span className="form-error">⚠ {errors.employee_id}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Full Name <span>*</span></label>
            <input
              className={`form-input ${errors.full_name ? 'error' : ''}`}
              placeholder="Jane Doe"
              value={form.full_name}
              onChange={handleChange('full_name')}
            />
            {errors.full_name && <span className="form-error">⚠ {errors.full_name}</span>}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Email Address <span>*</span></label>
          <input
            type="email"
            className={`form-input ${errors.email ? 'error' : ''}`}
            placeholder="jane@company.com"
            value={form.email}
            onChange={handleChange('email')}
          />
          {errors.email && <span className="form-error">⚠ {errors.email}</span>}
        </div>

        <div className="form-group">
          <label className="form-label">Department <span>*</span></label>
          <select
            className={`form-select ${errors.department ? 'error' : ''}`}
            value={form.department}
            onChange={handleChange('department')}
          >
            <option value="">Select a department</option>
            {DEPARTMENTS.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
          {errors.department && <span className="form-error">⚠ {errors.department}</span>}
        </div>

      </div>
    </Modal>
  );
}
