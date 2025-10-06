import React from 'react';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
	const navigate = useNavigate();
	return (
		<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
			<h1>Welcome to Attendance Portal</h1>
			<div style={{ display: 'flex', gap: '2rem', marginTop: '2rem' }}>
				<button style={{ padding: '1rem 2rem', fontSize: '1.2rem' }} onClick={() => navigate('/admin')}>Admin</button>
				<button style={{ padding: '1rem 2rem', fontSize: '1.2rem' }} onClick={() => navigate('/teacher/login')}>Teacher</button>
				<button style={{ padding: '1rem 2rem', fontSize: '1.2rem' }} onClick={() => navigate('/register')}>Student</button>
			</div>
		</div>
	);
};

export default LandingPage;
*/
