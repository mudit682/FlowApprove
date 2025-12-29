import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import Button from '../components/Button';
import Input from '../components/Input';

const Login = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const response = await api.post('/auth/login', formData);
            const { token, user } = response.data;

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            navigate('/');
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed. Please check your credentials.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="auth-layout">
            <div className="auth-card">
                <h1 className="auth-title">Welcome Back</h1>
                <p className="auth-subtitle">Sign in to continue to FlowApprove</p>

                <form onSubmit={handleSubmit}>
                    <Input
                        id="email"
                        type="email"
                        label="Email Address"
                        placeholder="name@company.com"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />

                    <Input
                        id="password"
                        type="password"
                        label="Password"
                        placeholder="Enter your password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />

                    {error && <div className="error-message">{error}</div>}

                    <div style={{ marginTop: '1.5rem' }}>
                        <Button type="submit" isLoading={isLoading}>
                            Sign In
                        </Button>
                    </div>
                </form>

                <p className="text-center" style={{ marginTop: '1.5rem', color: 'var(--color-text-secondary)' }}>
                    Don't have an account?{' '}
                    <Link to="/signup" className="link">
                        Sign up
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
