import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import Button from '../components/Button';
import Input from '../components/Input';

const Signup = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
    });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
        setError('');
    };

    const validatePassword = (password) => {
        const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
        return regex.test(password);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            setIsLoading(false);
            return;
        }

        if (!validatePassword(formData.password)) {
            setError('Password must be at least 8 characters with 1 uppercase, 1 lowercase, and 1 number.');
            setIsLoading(false);
            return;
        }

        try {
            const response = await api.post('/auth/signup', {
                email: formData.email,
                password: formData.password
            });
            const { token, user } = response.data;

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            navigate('/');
        } catch (err) {
            const msg = err.response?.data?.error ||
                (err.response?.data?.errors ? err.response.data.errors[0].msg : 'Signup failed. Please try again.');
            setError(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="auth-layout">
            <div className="auth-card">
                <h1 className="auth-title">Get Started</h1>
                <p className="auth-subtitle">Create your organization account</p>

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
                        placeholder="Min 8 chars, 1 upper, 1 lower, 1 num"
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />

                    <Input
                        id="confirmPassword"
                        type="password"
                        label="Confirm Password"
                        placeholder="Confirm your password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                    />

                    {error && <div className="error-message">{error}</div>}

                    <div style={{ marginTop: '1.5rem' }}>
                        <Button type="submit" isLoading={isLoading}>
                            Create Account
                        </Button>
                    </div>
                </form>

                <p className="text-center" style={{ marginTop: '1.5rem', color: 'var(--color-text-secondary)' }}>
                    Already have an account?{' '}
                    <Link to="/login" className="link">
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Signup;
