import { useState, useCallback } from 'react';
import { attendanceApi } from '../api';

export function useAttendance() {
  const [records, setRecords]   = useState([]);
  const [loading, setLoading]   = useState(false);
  const [error,   setError]     = useState(null);

  const fetchAttendance = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await attendanceApi.getAll(params);
      setRecords(response.data.data || []);
    } catch (err) {
      setError(err.friendlyMessage || 'Failed to load attendance records.');
    } finally {
      setLoading(false);
    }
  }, []);

  const markAttendance = async (formData) => {
    const response  = await attendanceApi.create(formData);
    const newRecord = response.data.data;

    setRecords((currentList) => [newRecord, ...currentList]);
    return newRecord;
  };

  const removeRecord = async (id) => {
    await attendanceApi.delete(id);

    setRecords((currentList) => currentList.filter((r) => r.id !== id));
  };

  return { records, loading, error, fetchAttendance, markAttendance, removeRecord };
}
