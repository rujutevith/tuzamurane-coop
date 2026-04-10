import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Auth from './Auth'; // Ensure you created the Auth.jsx file

const API_URL = "https://tuzamurane.onrender.com/api";

function App() {
    // 1. Authentication State
    const [user, setUser] = useState(null);

    // 2. Cooperative Members State
    const [members, setMembers] = useState([]);
    const [form, setForm] = useState({ full_name: '', email: '', phone: '', status: 'Active' });
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(false);

    // Fetch members only when a user is logged in
    useEffect(() => { 
        if (user) fetchMembers(); 
    }, [user]);

    const fetchMembers = async () => {
        setLoading(true);
        try {
            const res = await axios.get(API_URL);
            setMembers(res.data);
        } catch (error) {
            console.error("Error fetching members:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await axios.put(`${API_URL}/${editingId}`, form);
            } else {
                await axios.post(API_URL, form);
            }
            setForm({ full_name: '', email: '', phone: '', status: 'Active' });
            setEditingId(null);
            fetchMembers();
        } catch (error) {
            alert("Action failed. Check console for details.");
        }
    };

    const deleteMember = async (id) => {
        if (window.confirm("Are you sure you want to delete this member? This action cannot be undone.")) {
            await axios.delete(`${API_URL}/${id}`);
            fetchMembers();
        }
    };

    // --- GATE: Show Login Page if not logged in ---
    if (!user) {
        return <Auth onLoginSuccess={(loggedInUser) => setUser(loggedInUser)} />;
    }

    // --- DASHBOARD: Show this when logged in ---
    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            
            {/* Navigation Bar */}
            <nav className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center sticky top-0 z-10">
                <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">T</div>
                    <h1 className="text-xl font-bold text-slate-800 tracking-tight">TUZAMURANE <span className="text-blue-600">COOP</span></h1>
                </div>
                <div className="flex items-center gap-6">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-bold text-slate-800">{user.username}</p>
                        <p className="text-xs text-slate-400 uppercase tracking-widest">Administrator</p>
                    </div>
                    <button 
                        onClick={() => setUser(null)}
                        className="bg-red-50 text-red-600 px-4 py-2 rounded-xl font-semibold hover:bg-red-600 hover:text-white transition-all text-sm"
                    >
                        Logout
                    </button>
                </div>
            </nav>

            <div className="max-w-6xl mx-auto py-10 px-6">
                
                {/* 1. Registration/Edit Section */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 mb-8">
                    <div className="mb-6">
                        <h2 className="text-2xl font-bold text-slate-800">
                            {editingId ? "Edit Member Records" : "Register New Member"}
                        </h2>
                        <p className="text-slate-500 text-sm">Fill in the details below to update the cooperative database.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <input 
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                            placeholder="Full Name" 
                            value={form.full_name} 
                            onChange={e => setForm({...form, full_name: e.target.value})} 
                            required 
                        />
                        <input 
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                            type="email" 
                            placeholder="Email Address" 
                            value={form.email} 
                            onChange={e => setForm({...form, email: e.target.value})} 
                            required 
                        />
                        <input 
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                            placeholder="Phone Number" 
                            value={form.phone} 
                            onChange={e => setForm({...form, phone: e.target.value})} 
                            required 
                        />
                        <button className={`w-full font-bold py-3 rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-95 ${editingId ? 'bg-amber-500 hover:bg-amber-600' : 'bg-blue-600 hover:bg-blue-700'} text-white`}>
                            {editingId ? 'Save Changes' : 'Register Member'}
                        </button>
                    </form>
                    {editingId && (
                        <button 
                            onClick={() => {setEditingId(null); setForm({full_name:'', email:'', phone:'', status:'Active'});}}
                            className="mt-4 text-sm text-slate-400 hover:text-red-500 underline"
                        >
                            Cancel Edit
                        </button>
                    )}
                </div>

                {/* 2. Members List Section */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                        <h3 className="font-bold text-slate-800">Cooperative Membership Directory</h3>
                        <span className="bg-blue-100 text-blue-700 text-xs font-black px-3 py-1 rounded-full uppercase">
                            {members.length} Total
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="text-slate-400 text-[11px] uppercase tracking-widest border-b border-slate-100">
                                    <th className="p-6 font-bold">Member Name</th>
                                    <th className="p-6 font-bold">Contact</th>
                                    <th className="p-6 font-bold">Status</th>
                                    <th className="p-6 font-bold text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {loading ? (
                                    <tr><td colSpan="4" className="text-center p-20 text-slate-400 animate-pulse">Loading database records...</td></tr>
                                ) : members.length === 0 ? (
                                    <tr><td colSpan="4" className="text-center p-20 text-slate-400 font-medium">No members found in the system.</td></tr>
                                ) : (
                                    members.map(m => (
                                        <tr key={m.id} className="hover:bg-slate-50/80 transition-colors group">
                                            <td className="p-6">
                                                <p className="font-bold text-slate-800">{m.full_name}</p>
                                                <p className="text-[10px] text-slate-400 font-mono">UID-{m.id}</p>
                                            </td>
                                            <td className="p-6 text-sm text-slate-600">
                                                <p>{m.email}</p>
                                                <p className="text-slate-400 text-xs">{m.phone}</p>
                                            </td>
                                            <td className="p-6">
                                                <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase ${m.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                                    {m.status}
                                                </span>
                                            </td>
                                            <td className="p-6">
                                                <div className="flex justify-center gap-2">
                                                    <button 
                                                        onClick={() => {setForm(m); setEditingId(m.id); window.scrollTo({top: 0, behavior: 'smooth'});}}
                                                        className="px-4 py-2 text-xs font-bold bg-slate-100 text-slate-600 rounded-lg hover:bg-blue-600 hover:text-white transition-all"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button 
                                                        onClick={() => deleteMember(m.id)}
                                                        className="px-4 py-2 text-xs font-bold bg-slate-100 text-rose-600 rounded-lg hover:bg-rose-600 hover:text-white transition-all"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
                
                <footer className="mt-10 text-center text-slate-400 text-xs">
                    &copy; 2026 TUZAMURANE Cooperative System &bull; Secured Portal
                </footer>
            </div>
        </div>
    );
}

export default App;