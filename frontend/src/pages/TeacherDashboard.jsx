import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const TeacherDashboard = () => {
  const [classes, setClasses] = useState([]);
  const [teacherInfo, setTeacherInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('teacherToken');
    if (!token) {
      navigate('/teacher/login');
      return;
    }

    // Fetch teacher info (from token or backend)
    const fetchTeacherInfo = async () => {
      try {
        // Option 1: If you store teacher info in localStorage after login
        // const info = JSON.parse(localStorage.getItem('teacherInfo'));
        // setTeacherInfo(info);

        // Option 2: Fetch from backend (recommended)
        const response = await fetch('http://localhost:5000/api/teacher/profile', {
          method: 'GET',
          headers: { 'Authorization': `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          setTeacherInfo(data.teacher);
        }
      } catch (err) {
        // fallback: show nothing
      }
    };

    const fetchClasses = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/teacher/classes', {
          method: 'GET',
          headers: { 'Authorization': `Bearer ${token}` },
        });
        if (!response.ok) {
          throw new Error('Failed to fetch classes. Access denied or token expired.');
        }
        const data = await response.json();
        setClasses(data.classes);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
        if (err.message.includes('Access denied')) {
          localStorage.removeItem('teacherToken');
          navigate('/teacher/login');
        }
      }
    };

    fetchTeacherInfo();
    fetchClasses();
  }, [navigate]);

  const handleClassClick = (classId) => {
    navigate(`/teacher/class/${classId}`);
  };

  if (loading) return <p>Loading classes...</p>;
  if (error) return <p className="error-message">Error: {error}</p>;

  return (
    <div className="dashboard-container">
      {teacherInfo && (
        <div className="teacher-info" style={{ marginBottom: '2rem', padding: '1rem', background: '#f8f8f8', borderRadius: '8px' }}>
          <h2>Welcome, {teacherInfo.firstName} {teacherInfo.lastName}</h2>
          <p><strong>Email:</strong> {teacherInfo.email}</p>
          <p><strong>Contact:</strong> {teacherInfo.phoneNumber || 'N/A'}</p>
        </div>
      )}
      <h2>My Assigned Classes</h2>
      {classes.length === 0 ? (
        <p>You are not currently assigned to any classes.</p>
      ) : (
        <div className="class-list">
          {classes.map((cls) => (
            <div 
              key={cls._id} 
              className="class-card" 
              onClick={() => handleClassClick(cls._id)}
              style={{ marginBottom: '1rem', padding: '1rem', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer' }}
            >
              <h3>{cls.name}</h3>
              <p><strong>Subject:</strong> {cls.subject}</p>
              <p><strong>Semester:</strong> {cls.semester}</p>
              <p><strong>Branch:</strong> {cls.branch}</p>
              <p style={{ color: '#007bff' }}>Click to view students and attendance.</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TeacherDashboard;