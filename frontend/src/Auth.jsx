import React, { useState } from 'react';
import axios from 'axios';
import { GoogleLogin } from '@react-oauth/google'; // Import Google Login

const Auth = ({ onLoginSuccess }) => {
    const [isRegistering, setIsRegistering] = useState(false);
    const [form, setForm] = useState({ username: '', password: '' });
    const [message, setMessage] = useState({ text: '', isError: false });

    const handleSubmit = async (e) => {
        e.preventDefault();
        const endpoint = isRegistering ? 'register' : 'login';
        try {
            const res = await axios.post(`http://localhost:5000/api/${endpoint}`, form);
            if (isRegistering) {
                setMessage({ text: "Registration successful!", isError: false });
                setIsRegistering(false);
            } else {
                onLoginSuccess(res.data.user);
            }
        } catch (err) {
            setMessage({ text: err.response?.data?.error || "Error", isError: true });
        }
    };

    // Handle Google Success
    const handleGoogleSuccess = (credentialResponse) => {
        console.log("Google Login Success:", credentialResponse);
        // Usually, you'd send this token to your backend to verify
        // For now, we will mock a success for the UI
        onLoginSuccess({ username: "Google User" });
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-900 px-4">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-10">
                <div className="text-center mb-8">
                    <h2 className="text-4xl font-extrabold text-slate-800">TUZAMURANE</h2>
                    <p className="text-slate-500 mt-2">Sign in to your dashboard</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
                    <input 
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Username"
                        value={form.username}
                        onChange={(e) => setForm({...form, username: e.target.value})}
                        required
                    />
                    <input 
                        type="password"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Password"
                        value={form.password}
                        onChange={(e) => setForm({...form, password: e.target.value})}
                        required
                    />
                    <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-lg transition-all">
                        {isRegistering ? 'Create Account' : 'Sign In'}
                    </button>
                </form>

                {/* --- SEPARATOR --- */}
                <div className="flex items-center my-6">
                    <div className="flex-1 h-px bg-slate-200"></div>
                    <span className="px-3 text-slate-400 text-xs uppercase font-bold">Or continue with</span>
                    <div className="flex-1 h-px bg-slate-200"></div>
                </div>

                {/* --- SOCIAL BUTTONS --- */}
                <div className="flex flex-col gap-3 items-center">
                    <GoogleLogin 
                        onSuccess={handleGoogleSuccess}
                        onError={() => setMessage({ text: "Google Login Failed", isError: true })}
                        theme="outline"
                        shape="pill"
                        width="100%"
                    />
                    
                    {/* Placeholder for Microsoft/Other */}
                    <button className="w-full flex items-center justify-center gap-3 border border-slate-200 py-2.5 rounded-full text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all">
                        <img src="https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg" alt="MS" className="w-4 h-4" />
                        Continue with Microsoft
                    </button>
                </div>

                <div className="mt-8 text-center">
                    <button onClick={() => setIsRegistering(!isRegistering)} className="text-blue-600 font-semibold text-sm hover:underline">
                        {isRegistering ? 'Already have an account? Sign In' : 'Need an account? Register'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Auth;