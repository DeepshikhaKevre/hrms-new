import { useState, useCallback } from 'react';
import { employeeApi } from '../api';

export function useEmployees() {
  const [employees, setEmployees] = useState([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState(null);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await employeeApi.getAll();
      setEmployees(response.data.data || []);
    } catch (err) {
      setError(err.friendlyMessage || 'Failed to load employees.');
    } finally {
      setLoading(false);
    }
  }, []);

  const createEmployee = async (formData) => {
    const response = await employeeApi.create(formData);
    const newEmployee = response.data.data;

    setEmployees((currentList) => [newEmployee, ...currentList]);
    return newEmployee;
  };

  const deleteEmployee = async (id) => {
    await employeeApi.delete(id);

    setEmployees((currentList) => currentList.filter((emp) => emp.id !== id));
  };
  return { employees, loading, error, fetchEmployees, createEmployee, deleteEmployee };
}
