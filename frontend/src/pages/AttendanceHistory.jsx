import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';

const AttendanceHistory = () => {
  const { classId } = useParams();
  const [date, setDate] = useState(new Date().toISOString().slice(0,10));
  const [attendance, setAttendance] = useState([]);
  const token = localStorage.getItem('teacherToken');

  useEffect(() => {
    fetch(`/api/teacher/attendance/${classId}/${date}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setAttendance(data.attendance));
  }, [classId, date, token]);

  return (
    <div>
      <h2>Attendance History for {date}</h2>
      <input type="date" value={date} onChange={e => setDate(e.target.value)} />
      <ul>
        {attendance.map(rec => (
          <li key={rec._id}>
            {rec.student.firstName} {rec.student.lastName}: {rec.status}
          </li>
        ))}
      </ul>
    </div>
  );
};
export default AttendanceHistory;