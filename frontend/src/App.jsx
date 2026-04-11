import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Auth from './Auth';

// Updated: This is the base URL
const BASE_URL = "https://tuzamurane.onrender.com/api";

function App() {
    const [user, setUser] = useState(null);
    const [members, setMembers] = useState([]);
    const [form, setForm] = useState({ full_name: '', email: '', phone: '', status: 'Active' });
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => { 
        if (user) fetchMembers(); 
    }, [user]);

    const fetchMembers = async () => {
        setLoading(true);
        try {
            // Updated: Points specifically to the members endpoint
            const res = await axios.get(`${BASE_URL}/members`);
            // Safety Check: Ensure the response is actually an array
            setMembers(Array.isArray(res.data) ? res.data : []);
        } catch (error) {
            console.error("Error fetching members:", error);
            setMembers([]); // Set to empty array on error to prevent crash
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await axios.put(`${BASE_URL}/members/${editingId}`, form);
            } else {
                await axios.post(`${BASE_URL}/members`, form);
            }
            setForm({ full_name: '', email: '', phone: '', status: 'Active' });
            setEditingId(null);
            fetchMembers();
        } catch (error) {
            alert("Action failed. Check console for details.");
        }
    };

    const deleteMember = async (id) => {
        if (window.confirm("Are you sure you want to delete this member?")) {
            try {
                await axios.delete(`${BASE_URL}/members/${id}`);
                fetchMembers();
            } catch (error) {
                console.error("Delete failed:", error);
            }
        }
    };

    if (!user) {
        return <Auth onLoginSuccess={(loggedInUser) => setUser(loggedInUser)} />;
    }

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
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
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 mb-8">
                    <div className="mb-6">
                        <h2 className="text-2xl font-bold text-slate-800">
                            {editingId ? "Edit Member Records" : "Register New Member"}
                        </h2>
                    </div>

                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <input className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none" placeholder="Full Name" value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} required />
                        <input className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none" type="email" placeholder="Email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
                        <input className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none" placeholder="Phone" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} required />
                        <button className={`w-full font-bold py-3 rounded-xl text-white ${editingId ? 'bg-amber-500' : 'bg-blue-600'}`}>
                            {editingId ? 'Save Changes' : 'Register Member'}
                        </button>
                    </form>
                </div>

                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                        <h3 className="font-bold text-slate-800">Membership Directory</h3>
                        <span className="bg-blue-100 text-blue-700 text-xs font-black px-3 py-1 rounded-full">
                            {members.length} Total
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="text-slate-400 text-[11px] uppercase tracking-widest border-b border-slate-100">
                                    <th className="p-6">Member Name</th>
                                    <th className="p-6">Contact</th>
                                    <th className="p-6 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {loading ? (
                                    <tr><td colSpan="3" className="text-center p-10">Loading database...</td></tr>
                                ) : members.length === 0 ? (
                                    <tr><td colSpan="3" className="text-center p-10">No members found.</td></tr>
                                ) : (
                                    members.map(m => (
                                        <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                                            <td className="p-6 font-bold text-slate-800">{m.full_name}</td>
                                            <td className="p-6 text-sm text-slate-600">{m.email} <br/> <span className="text-slate-400">{m.phone}</span></td>
                                            <td className="p-6">
                                                <div className="flex justify-center gap-2">
                                                    <button onClick={() => {setForm(m); setEditingId(m.id); window.scrollTo(0,0);}} className="px-4 py-2 text-xs bg-slate-100 rounded-lg">Edit</button>
                                                    <button onClick={() => deleteMember(m.id)} className="px-4 py-2 text-xs bg-red-50 text-red-600 rounded-lg">Delete</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default App;