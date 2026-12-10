import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginPage.css';

import { urlConfig } from '../../config';
import { useAppContext } from '../../context/AuthContext';

function LoginPage() {

    // Store login data
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    // Navigation and authentication context
    const navigate = useNavigate();
    const bearerToken = sessionStorage.getItem('auth-token');
    const { setIsLoggedIn, setUserName } = useAppContext();

    // Redirect if already logged in
    useEffect(() => {
        if (bearerToken) {
            navigate('/app');
        }
    }, [bearerToken, navigate]);

    // Handle Login button
    const handleLogin = async () => {
        try {
            setError('');

            // Step 1: Call Login API
            const response = await fetch(
                `${urlConfig.backendUrl}/api/auth/login`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        email,
                        password
                    })
                }
            );

            // Step 2: Handle response
            if (!response.ok) {
                const errorMessage = await response.text();

                if (errorMessage.toLowerCase().includes('password')) {
                    setPassword('');
                    setError('Incorrect password. Please try again.');
                } else {
                    setError(errorMessage || 'Login failed.');
                }

                return;
            }

            const data = await response.json();

            // Step 3: Store user details
            sessionStorage.setItem('auth-token', data.authtoken);
            sessionStorage.setItem('email', data.userEmail);
            sessionStorage.setItem('name', data.userName);

            // Step 4: Update authentication context
            setUserName(data.userName);
            setIsLoggedIn(true);

            // Step 5: Navigate to MainPage
            navigate('/app');

        } catch (e) {
            console.log("Error fetching details: " + e.message);
            setError('Unable to connect to the server. Please try again.');
        }
    };

    return (
        <div className="container mt-5">
            <div className="row justify-content-center">
                <div className="col-md-6 col-lg-4">
                    <div className="login-card p-4 border rounded">

                        <h2 className="text-center mb-4 font-weight-bold">
                            Login
                        </h2>

                        <div className="mb-3">
                            <label>Email</label>
                            <input
                                type="email"
                                className="form-control"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>

                        <div className="mb-3">
                            <label>Password</label>
                            <input
                                type="password"
                                className="form-control"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>

                        {error && (
                            <p className="text-danger mt-2">
                                {error}
                            </p>
                        )}

                        <button
                            className="btn btn-primary w-100"
                            onClick={handleLogin}
                        >
                            Login
                        </button>

                        <p className="mt-4 text-center">
                            New here? <a href="/app/register" className="text-primary">Register Here</a>
                        </p>

                    </div>
                </div>
            </div>
        </div>
    );
}

export default LoginPage;