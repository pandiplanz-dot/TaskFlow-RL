import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]       = useState({ name:'', email:'', password:'', confirm:'' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    if (form.password !== form.confirm) return setError('Passwords do not match.');
    if (form.password.length < 6)      return setError('Password must be at least 6 characters.');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally { setLoading(false); }
  };

  const fields = [
    ['name','Name','text'],['email','Email','email'],
    ['password','Password','password'],['confirm','Confirm Password','password']
  ];

  return (
    <div style={S.page}>
      <div style={S.card}>
        <h1 style={S.logo}>✅ TaskFlow</h1>
        <p style={S.sub}>Create your account</p>
        {error && <div style={S.err}>{error}</div>}
        <form onSubmit={handleSubmit}>
          {fields.map(([k,l,t]) => (
            <div key={k}>
              <label style={S.label}>{l}</label>
              <input style={S.input} type={t} required value={form[k]}
                onChange={e => setForm({...form, [k]: e.target.value})} />
            </div>
          ))}
          <button style={S.btn} disabled={loading}>
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>
        <p style={S.link}>Already have an account? <Link to="/login">Sign in</Link></p>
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
