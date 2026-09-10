import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [form, setForm]       = useState({ email: '', password: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed.');
    } finally { setLoading(false); }
  };

  return (
    <div style={S.page}>
      <div style={S.card}>
        <h1 style={S.logo}>✅ TaskFlow</h1>
        <p style={S.sub}>React + Laravel</p>
        {error && <div style={S.err}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <label style={S.label}>Email</label>
          <input style={S.input} type="email" required value={form.email}
            onChange={e => setForm({...form, email: e.target.value})} />
          <label style={S.label}>Password</label>
          <input style={S.input} type="password" required value={form.password}
            onChange={e => setForm({...form, password: e.target.value})} />
          <button style={S.btn} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <p style={S.link}>No account? <Link to="/register">Register here</Link></p>
      </div>
    </div>
  );
}

const S = {
  page:  { minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#f0f4ff' },
  card:  { background:'#fff', padding:'2.5rem', borderRadius:'12px', width:'380px', boxShadow:'0 4px 24px rgba(0,0,0,.10)' },
  logo:  { color:'#1A56DB', fontSize:'1.8rem', margin:'0 0 4px', textAlign:'center' },
  sub:   { textAlign:'center', color:'#888', fontSize:'12px', marginBottom:'1.5rem' },
  label: { display:'block', fontSize:'.85rem', fontWeight:600, color:'#555', marginBottom:'4px', marginTop:'12px' },
  input: { width:'100%', padding:'10px 12px', border:'1.5px solid #d0d7f0', borderRadius:'8px', fontSize:'.95rem', boxSizing:'border-box' },
  btn:   { width:'100%', marginTop:'1.5rem', padding:'12px', background:'#1A56DB', color:'#fff', border:'none', borderRadius:'8px', fontSize:'1rem', fontWeight:600, cursor:'pointer' },
  err:   { background:'#fee', border:'1px solid #fcc', padding:'10px', borderRadius:'6px', color:'#c00', fontSize:'.9rem', marginBottom:'1rem' },
  link:  { textAlign:'center', marginTop:'1rem', fontSize:'.9rem', color:'#666' },
};
