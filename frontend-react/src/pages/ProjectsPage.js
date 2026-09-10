import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';

const COLORS = ['#1A56DB','#7c3aed','#dc2626','#059669','#d97706','#0891b2'];

export default function ProjectsPage() {
  const { user, logout } = useAuth();
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm]         = useState({ name:'', description:'', color:'#1A56DB' });
  const [error, setError]       = useState('');

  const fetchProjects = async () => {
    const res = await API.get('/projects');
    setProjects(res.data.data);
  };

  useEffect(() => { fetchProjects(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault(); setError('');
    try {
      await API.post('/projects', form);
      setForm({ name:'', description:'', color:'#1A56DB' });
      setShowForm(false);
      fetchProjects();
    } catch (err) { setError(err.response?.data?.message || 'Failed to create project.'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete project and all its tasks?')) return;
    await API.delete(`/projects/${id}`);
    fetchProjects();
  };

  return (
    <div style={S.page}>
      <aside style={S.sidebar}>
        <h2 style={S.logo}>✅ TaskFlow</h2>
        <p style={S.powered}>React + Laravel</p>
        <nav>
          <Link to="/dashboard" style={S.navLink}>📊 Dashboard</Link>
          <Link to="/projects"  style={{ ...S.navLink, background:'#2d3a5e', color:'#fff' }}>📁 Projects</Link>
        </nav>
        <div style={S.sidebarUser}>
          <div style={S.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
          <div>
            <div style={{ fontWeight:600, fontSize:'.9rem' }}>{user?.name}</div>
            <button onClick={logout} style={S.logoutBtn}>Sign out</button>
          </div>
        </div>
      </aside>

      <main style={S.main}>
        <div style={S.header}>
          <h1 style={S.pageTitle}>Projects</h1>
          <button style={S.addBtn} onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ New Project'}
          </button>
        </div>

        {showForm && (
          <div style={S.formCard}>
            <h3 style={{ margin:'0 0 1rem', color:'#1A1A2E' }}>Create New Project</h3>
            {error && <div style={S.errBox}>{error}</div>}
            <form onSubmit={handleCreate}>
              <label style={S.label}>Project Name *</label>
              <input style={S.input} required value={form.name}
                onChange={e => setForm({...form, name:e.target.value})} />
              <label style={S.label}>Description</label>
              <input style={S.input} value={form.description}
                onChange={e => setForm({...form, description:e.target.value})} />
              <label style={S.label}>Color</label>
              <div style={{ display:'flex', gap:'8px', marginTop:'4px' }}>
                {COLORS.map(c => (
                  <div key={c} onClick={() => setForm({...form, color:c})}
                    style={{ width:'28px', height:'28px', borderRadius:'50%', background:c, cursor:'pointer', border: form.color===c ? '3px solid #1A1A2E' : '3px solid transparent' }} />
                ))}
              </div>
              <button type="submit" style={{ ...S.addBtn, marginTop:'1rem' }}>Create Project</button>
            </form>
          </div>
        )}

        <div style={S.grid}>
          {projects.length === 0 && <div style={S.empty}>No projects yet. Create one above!</div>}
          {projects.map(p => (
            <div key={p.id} style={{ ...S.projectCard, borderLeft:`4px solid ${p.color}` }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                <h3 style={{ margin:0, color:'#1A1A2E', fontSize:'1rem' }}>{p.name}</h3>
                <button style={S.deleteBtn} onClick={() => handleDelete(p.id)}>✕</button>
              </div>
              {p.description && <p style={S.desc}>{p.description}</p>}
              <div style={S.progress}>
                <div style={{ background:'#e5e7eb', borderRadius:'99px', height:'6px', flex:1 }}>
                  <div style={{ width: p.tasks_count > 0 ? `${(p.completed_tasks_count/p.tasks_count)*100}%` : '0%', background:p.color, height:'6px', borderRadius:'99px', transition:'width .3s' }} />
                </div>
                <span style={{ fontSize:'.78rem', color:'#666', marginLeft:'8px' }}>
                  {p.completed_tasks_count||0}/{p.tasks_count||0} done
                </span>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

const S = {
  page:       { display:'flex', minHeight:'100vh', background:'#f0f4ff', fontFamily:'Arial,sans-serif' },
  sidebar:    { width:'220px', background:'#1A1A2E', color:'#fff', padding:'1.5rem 1rem', display:'flex', flexDirection:'column', position:'fixed', height:'100vh' },
  logo:       { color:'#5b8def', marginBottom:'2px', fontSize:'1.3rem' },
  powered:    { color:'#6c7086', fontSize:'10px', margin:'0 0 1rem' },
  navLink:    { display:'block', color:'#ccc', textDecoration:'none', padding:'10px 12px', borderRadius:'8px', marginBottom:'4px', fontSize:'.95rem' },
  sidebarUser:{ marginTop:'auto', display:'flex', alignItems:'center', gap:'10px' },
  avatar:     { width:'38px', height:'38px', borderRadius:'50%', background:'#1A56DB', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:'1.1rem' },
  logoutBtn:  { background:'none', border:'none', color:'#aaa', cursor:'pointer', fontSize:'.8rem', padding:0 },
  main:       { marginLeft:'220px', flex:1, padding:'2rem' },
  header:     { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' },
  pageTitle:  { fontSize:'1.8rem', color:'#1A1A2E', margin:0 },
  addBtn:     { background:'#1A56DB', color:'#fff', border:'none', padding:'10px 20px', borderRadius:'8px', cursor:'pointer', fontWeight:600, fontSize:'.95rem' },
  formCard:   { background:'#fff', borderRadius:'10px', padding:'1.5rem', marginBottom:'1.5rem', boxShadow:'0 2px 12px rgba(0,0,0,.08)' },
  label:      { display:'block', fontSize:'.83rem', fontWeight:600, color:'#555', marginBottom:'4px', marginTop:'12px' },
  input:      { width:'100%', padding:'9px 12px', border:'1.5px solid #d0d7f0', borderRadius:'8px', fontSize:'.92rem', boxSizing:'border-box' },
  errBox:     { background:'#fee', border:'1px solid #fcc', padding:'8px', borderRadius:'6px', color:'#c00', fontSize:'.88rem', marginBottom:'10px' },
  grid:       { display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px,1fr))', gap:'1rem' },
  projectCard:{ background:'#fff', borderRadius:'10px', padding:'1.2rem', boxShadow:'0 2px 8px rgba(0,0,0,.06)' },
  desc:       { fontSize:'.85rem', color:'#666', margin:'6px 0 12px' },
  progress:   { display:'flex', alignItems:'center', marginTop:'8px' },
  deleteBtn:  { background:'none', border:'none', color:'#ccc', cursor:'pointer', fontSize:'1rem' },
  empty:      { textAlign:'center', padding:'3rem', color:'#888', background:'#fff', borderRadius:'10px', gridColumn:'1/-1' },
};
