import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const AttendanceManager = () => {
  const { classId } = useParams();
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().slice(0,10));
  const token = localStorage.getItem('teacherToken');

  useEffect(() => {
    const fetchStudents = async () => {
      if (!token) {
        navigate('/teacher/login');
        return;
      }
      try {
        const response = await fetch(`http://localhost:5000/api/teacher/class/${classId}/students`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            localStorage.removeItem('teacherToken');
            navigate('/teacher/login');
            throw new Error('Access denied or session expired.');
          }
          throw new Error('Failed to load class data.');
        }
        const data = await response.json();
        setStudents(data.students);
      } catch (err) {
        console.error(err.message);
        alert(`Error fetching students: ${err.message}`);
      }
    };
    fetchStudents();
  }, [classId, token, navigate]);

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/teacher/attendance/${classId}/${date}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!response.ok) {
          throw new Error('Failed to fetch attendance.');
        }
        const data = await response.json();
        setAttendance(data.attendance);
      } catch (err) {
        setAttendance([]);
      }
    };
    fetchAttendance();
  }, [classId, date, token]);

  const handleOverride = (studentId, status) => {
    if (new Date(date) > new Date()) {
      alert('Cannot mark attendance for future dates.');
      return;
    }
    fetch('http://localhost:5000/api/teacher/attendance', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ studentId, classId, date, status })
    })
      .then(res => res.json())
      .then(() => {
        // Refetch attendance after update
        fetch(`http://localhost:5000/api/teacher/attendance/${classId}/${date}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
          .then(res => res.json())
          .then(data => setAttendance(data.attendance));
      });
  };

  // Get present students
  const presentStudentIds = attendance.filter(a => a.status === 'Present').map(a => a.student._id);

  return (
    <div className="class-attendance-container">
      <h2>Attendance Manager for Class {classId}</h2>
      <button className="btn-back" onClick={() => navigate('/teacher/dashboard')}>
        &larr; Back to Classes
      </button>

      <h3>Attendance for {date}</h3>
      <input
        type="date"
        value={date}
        onChange={e => setDate(e.target.value)}
        className="date-picker"
      />

      <h4>All Registered Students</h4>
      {students.length === 0 ? (
        <p>No students registered in this class.</p>
      ) : (
        <ul className="student-list">
          {students.map(stu => (
            <li key={stu._id} className="student-item">
              {stu.firstName} {stu.lastName}
              <button
                disabled={new Date(date) > new Date()}
                onClick={() => handleOverride(stu._id, 'Present')}
                className="btn-present"
              >
                Present
              </button>
              <button
                disabled={new Date(date) > new Date()}
                onClick={() => handleOverride(stu._id, 'Absent')}
                className="btn-absent"
              >
                Absent
              </button>
            </li>
          ))}
        </ul>
      )}

      <h4>Present Students</h4>
      <ul className="student-list">
        {attendance.filter(a => a.status === 'Present').map(a => {
          let firstName = '';
          let lastName = '';
          if (a.student && a.student.firstName) {
            firstName = a.student.firstName;
            lastName = a.student.lastName;
          } else {
            firstName = a.studentFirstName || '';
            lastName = a.studentLastName || '';
          }
          return (
            <li key={a.student?._id || a._id} className="student-item">
              {firstName} {lastName}
            </li>
          );
        })}
      </ul>

      {/* Basic CSS for the component (for quick integration) */}
      <style jsx="true">{`
        .class-attendance-container { max-width: 900px; margin: 20px auto; padding: 20px; background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .btn-back { margin-bottom: 20px; padding: 10px 15px; background: #f0f0f0; border: none; border-radius: 4px; cursor: pointer; transition: background 0.3s; }
        .btn-back:hover { background: #e0e0e0; }
        .date-picker { margin: 10px 0; padding: 10px; border: 1px solid #ddd; border-radius: 4px; width: 100%; max-width: 200px; }
        .student-list { list-style-type: none; padding: 0; }
        .student-item { padding: 10px; border-bottom: 1px solid #ddd; display: flex; justify-content: space-between; align-items: center; }
        .btn-present, .btn-absent { padding: 8px 12px; margin-left: 10px; border: none; border-radius: 4px; cursor: pointer; font-weight: 500; transition: opacity 0.2s, background 0.3s; }
        .btn-present { background-color: #28a745; color: white; }
        .btn-absent { background-color: #dc3545; color: white; }
        .btn-present:hover:not(:disabled), .btn-absent:hover:not(:disabled) { opacity: 0.9; }
        .btn-present:disabled, .btn-absent:disabled { opacity: 0.5; cursor: not-allowed; }
      `}</style>
    </div>
  );
};

export default AttendanceManager;