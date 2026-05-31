import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../utils/axios';

const Login = () => {
    const [credentials, setCredentials] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => setCredentials({ ...credentials, [e.target.name]: e.target.value });

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        try {
            // WAJIB: memanggil laravel csrf-cookie sebelum attempt login di SPA
            await axios.get('/sanctum/csrf-cookie');
            await axios.post('/api/login', credentials);

            // Redirect ke dashboard admin setelah succesful request
            navigate('/admin');
        } catch (err) {
            setError('Login gagal. Periksa kembali email dan kredensial Anda.');
        }
    };

    return (
        <div className="flex h-screen items-center justify-center bg-gray-100">
            <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-sm border border-gray-100">
                <h2 className="text-2xl font-extrabold text-center mb-6 text-gray-800">Admin Area</h2>
                {error && <div className="bg-red-50 text-red-500 p-3 rounded-lg mb-4 text-sm font-medium border border-red-100">{error}</div>}

                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700">Email Login</label>
                        <input type="email" name="email" onChange={handleChange} required
                            className="mt-1 block w-full p-2.5 border rounded-lg focus:ring-gray-900 focus:border-gray-900 outline-none transition" />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700">Password</label>
                        <input type="password" name="password" onChange={handleChange} required
                            className="mt-1 block w-full p-2.5 border rounded-lg focus:ring-gray-900 focus:border-gray-900 outline-none transition" />
                    </div>
                    <button type="submit" className="w-full bg-gray-900 text-white font-bold py-2.5 rounded-lg hover:bg-gray-800 transition shadow-sm mt-3">
                        Secure Login
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;
