import React, { useState, useEffect } from 'react';
import API from '../api/axios';

export default function TaskModal({ task, projects, onClose, onSaved }) {
  const [form, setForm] = useState({
    title:'', description:'', status:'todo',
    priority:'medium', due_date:'', project_id:''
  });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (task) {
      setForm({
        title:       task.title || '',
        description: task.description || '',
        status:      task.status || 'todo',
        priority:    task.priority || 'medium',
        due_date:    task.due_date ? task.due_date.substring(0,10) : '',
        project_id:  task.project_id || '',
      });
    }
  }, [task]);

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    if (!form.project_id) return setError('Please select a project.');
    setLoading(true);
    try {
      if (task) await API.put(`/tasks/${task.id}`, form);
      else       await API.post('/tasks', form);
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save task.');
    } finally { setLoading(false); }
  };

  return (
    <div style={S.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={S.modal}>
        <div style={S.header}>
          <h2 style={S.title}>{task ? 'Edit Task' : 'New Task'}</h2>
          <button style={S.closeBtn} onClick={onClose}>✕</button>
        </div>
        {error && <div style={S.error}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <label style={S.label}>Title *</label>
          <input style={S.input} required value={form.title}
            onChange={e => setForm({...form, title:e.target.value})} />

          <label style={S.label}>Description</label>
          <textarea style={{ ...S.input, height:'70px', resize:'vertical' }}
            value={form.description}
            onChange={e => setForm({...form, description:e.target.value})} />

          <div style={S.row}>
            <div style={{ flex:1 }}>
              <label style={S.label}>Project *</label>
              <select style={S.input} value={form.project_id}
                onChange={e => setForm({...form, project_id:e.target.value})}>
                <option value="">Select project...</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div style={{ flex:1 }}>
              <label style={S.label}>Due Date</label>
              <input style={S.input} type="date" value={form.due_date}
                onChange={e => setForm({...form, due_date:e.target.value})} />
            </div>
          </div>

          <div style={S.row}>
            <div style={{ flex:1 }}>
              <label style={S.label}>Priority</label>
              <select style={S.input} value={form.priority}
                onChange={e => setForm({...form, priority:e.target.value})}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div style={{ flex:1 }}>
              <label style={S.label}>Status</label>
              <select style={S.input} value={form.status}
                onChange={e => setForm({...form, status:e.target.value})}>
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
          </div>

          <div style={S.footer}>
            <button type="button" style={S.cancelBtn} onClick={onClose}>Cancel</button>
            <button type="submit" style={S.saveBtn} disabled={loading}>
              {loading ? 'Saving...' : (task ? 'Update Task' : 'Create Task')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const S = {
  overlay:   { position:'fixed', inset:0, background:'rgba(0,0,0,.45)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000 },
  modal:     { background:'#fff', borderRadius:'12px', padding:'2rem', width:'520px', maxWidth:'95vw', boxShadow:'0 8px 32px rgba(0,0,0,.18)' },
  header:    { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.2rem' },
  title:     { margin:0, fontSize:'1.3rem', color:'#1A1A2E' },
  closeBtn:  { background:'none', border:'none', fontSize:'1.2rem', cursor:'pointer', color:'#888' },
  label:     { display:'block', fontSize:'.83rem', fontWeight:600, color:'#555', marginBottom:'4px', marginTop:'12px' },
  input:     { width:'100%', padding:'9px 12px', border:'1.5px solid #d0d7f0', borderRadius:'8px', fontSize:'.92rem', boxSizing:'border-box' },
  row:       { display:'flex', gap:'12px' },
  error:     { background:'#fee', border:'1px solid #fcc', padding:'8px 12px', borderRadius:'6px', color:'#c00', fontSize:'.88rem', marginBottom:'10px' },
  footer:    { display:'flex', justifyContent:'flex-end', gap:'10px', marginTop:'1.5rem' },
  cancelBtn: { padding:'9px 20px', background:'#f3f4f6', border:'none', borderRadius:'8px', cursor:'pointer', fontWeight:600 },
  saveBtn:   { padding:'9px 22px', background:'#1A56DB', color:'#fff', border:'none', borderRadius:'8px', cursor:'pointer', fontWeight:600 },
};
