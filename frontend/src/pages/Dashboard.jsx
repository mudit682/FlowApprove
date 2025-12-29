import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';

const Dashboard = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <div style={{ padding: '2rem' }} className="container">
            <div style={{
                background: 'var(--glass-bg)',
                border: '1px solid var(--glass-border)',
                borderRadius: '1rem',
                padding: '2rem',
                color: 'var(--color-text-primary)'
            }}>
                <h1 style={{ marginBottom: '1rem' }}>Welcome, {user.email || 'User'}!</h1>
                <p style={{ marginBottom: '2rem', color: 'var(--color-text-secondary)' }}>
                    You have successfully logged in to FlowApprove.
                </p>
                <div style={{ maxWidth: '200px' }}>
                    <Button variant="secondary" onClick={handleLogout}>
                        Sign Out
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
