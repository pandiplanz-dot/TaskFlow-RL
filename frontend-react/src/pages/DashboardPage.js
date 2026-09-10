import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import TaskModal from '../components/TaskModal';
import NotificationBell from '../components/NotificationBell';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [stats, setStats]       = useState(null);
  const [tasks, setTasks]       = useState([]);
  const [projects, setProjects] = useState([]);
  const [filter, setFilter]     = useState({ status:'', priority:'' });
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask]   = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const [sRes, tRes, pRes] = await Promise.all([
        API.get('/tasks/stats'),
        API.get('/tasks', { params: filter }),
        API.get('/projects'),
      ]);
      setStats(sRes.data.data);
      setTasks(tRes.data.data);
      setProjects(pRes.data.data);
    } catch (err) { console.error(err); }
  }, [filter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    await API.delete(`/tasks/${id}`);
    fetchData();
  };

  const handleStatusChange = async (id, status) => {
    await API.patch(`/tasks/${id}/status`, { status });
    fetchData();
  };

  const priColor = { low:'#22c55e', medium:'#f59e0b', high:'#ef4444' };
  const staColor = { todo:'#6b7280', in_progress:'#3b82f6', done:'#22c55e' };

  return (
    <div style={S.page}>
      {/* SIDEBAR */}
      <aside style={S.sidebar}>
        <h2 style={S.logo}>✅ TaskFlow</h2>
        <p style={S.powered}>React + Laravel</p>
        <nav style={{ marginTop:'1rem' }}>
          <Link to="/dashboard" style={S.navLink}>📊 Dashboard</Link>
          <Link to="/projects"  style={S.navLink}>📁 Projects</Link>
        </nav>
        <div style={{ marginTop:'auto', paddingTop:'1rem', borderTop:'1px solid #2d3a5e' }}>
          <NotificationBell />
        </div>
        <div style={S.sidebarUser}>
          <div style={S.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
          <div>
            <div style={{ fontWeight:600, fontSize:'.9rem' }}>{user?.name}</div>
            <button onClick={logout} style={S.logoutBtn}>Sign out</button>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <main style={S.main}>
        <div style={S.header}>
          <h1 style={S.pageTitle}>Dashboard</h1>
          <button style={S.addBtn} onClick={() => { setEditTask(null); setShowModal(true); }}>
            + New Task
          </button>
        </div>

        {/* STATS */}
        {stats && (
          <div style={S.statsGrid}>
            {[
              { label:'Total Tasks',   value:stats.total,                 color:'#1A56DB' },
              { label:'To Do',         value:stats.todo,                  color:'#6b7280' },
              { label:'In Progress',   value:stats.in_progress,           color:'#3b82f6' },
              { label:'Done',          value:stats.done,                  color:'#22c55e' },
              { label:'Overdue',       value:stats.overdue,               color:'#ef4444' },
              { label:'High Priority', value:stats.high_priority_pending, color:'#f59e0b' },
            ].map(s => (
              <div key={s.label} style={{ ...S.statCard, borderTop:`3px solid ${s.color}` }}>
                <div style={{ ...S.statValue, color:s.color }}>{s.value || 0}</div>
                <div style={S.statLabel}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* FILTERS */}
        <div style={S.filters}>
          <select style={S.select} value={filter.status}
            onChange={e => setFilter({...filter, status:e.target.value})}>
            <option value="">All Statuses</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          <select style={S.select} value={filter.priority}
            onChange={e => setFilter({...filter, priority:e.target.value})}>
            <option value="">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        {/* TASK LIST */}
        <div style={S.taskList}>
          {tasks.length === 0 && <div style={S.empty}>No tasks found. Create one above!</div>}
          {tasks.map(task => (
            <div key={task.id} style={S.taskCard}>
              <div style={S.taskLeft}>
                <input type="checkbox" checked={task.status === 'done'}
                  onChange={e => handleStatusChange(task.id, e.target.checked ? 'done' : 'todo')}
                  style={{ marginRight:'10px', cursor:'pointer', width:'18px', height:'18px' }} />
                <div>
                  <div style={{ ...S.taskTitle, textDecoration: task.status==='done' ? 'line-through' : 'none', color: task.status==='done' ? '#aaa' : '#1A1A2E' }}>
                    {task.title}
                  </div>
                  <div style={S.taskMeta}>
                    <span style={{ ...S.badge, background:priColor[task.priority]+'20', color:priColor[task.priority] }}>{task.priority}</span>
                    <span style={{ ...S.badge, background:staColor[task.status]+'20', color:staColor[task.status] }}>{task.status.replace('_',' ')}</span>
                    {task.project && <span style={{ ...S.badge, background:'#e0e7ff', color:'#1A56DB' }}>📁 {task.project.name}</span>}
                    {task.due_date && <span style={{ fontSize:'.78rem', color:'#888' }}>📅 {new Date(task.due_date).toLocaleDateString('en-IN')}</span>}
                  </div>
                </div>
              </div>
              <div style={S.taskActions}>
                <button style={S.editBtn} onClick={() => { setEditTask(task); setShowModal(true); }}>Edit</button>
                <button style={S.deleteBtn} onClick={() => handleDelete(task.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {showModal && (
        <TaskModal task={editTask} projects={projects}
          onClose={() => { setShowModal(false); setEditTask(null); }}
          onSaved={() => { setShowModal(false); setEditTask(null); fetchData(); }} />
      )}
    </div>
  );
}

const S = {
  page:       { display:'flex', minHeight:'100vh', background:'#f0f4ff', fontFamily:'Arial,sans-serif' },
  sidebar:    { width:'220px', background:'#1A1A2E', color:'#fff', padding:'1.5rem 1rem', display:'flex', flexDirection:'column', position:'fixed', height:'100vh' },
  logo:       { color:'#5b8def', marginBottom:'2px', fontSize:'1.3rem' },
  powered:    { color:'#6c7086', fontSize:'10px', margin:'0 0 1rem' },
  navLink:    { display:'block', color:'#ccc', textDecoration:'none', padding:'10px 12px', borderRadius:'8px', marginBottom:'4px', fontSize:'.95rem' },
  sidebarUser:{ marginTop:'12px', display:'flex', alignItems:'center', gap:'10px' },
  avatar:     { width:'38px', height:'38px', borderRadius:'50%', background:'#1A56DB', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:'1.1rem' },
  logoutBtn:  { background:'none', border:'none', color:'#aaa', cursor:'pointer', fontSize:'.8rem', padding:0 },
  main:       { marginLeft:'220px', flex:1, padding:'2rem' },
  header:     { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' },
  pageTitle:  { fontSize:'1.8rem', color:'#1A1A2E', margin:0 },
  addBtn:     { background:'#1A56DB', color:'#fff', border:'none', padding:'10px 20px', borderRadius:'8px', cursor:'pointer', fontWeight:600, fontSize:'.95rem' },
  statsGrid:  { display:'grid', gridTemplateColumns:'repeat(6,1fr)', gap:'1rem', marginBottom:'1.5rem' },
  statCard:   { background:'#fff', borderRadius:'10px', padding:'1.2rem', boxShadow:'0 2px 8px rgba(0,0,0,.06)' },
  statValue:  { fontSize:'2rem', fontWeight:700 },
  statLabel:  { fontSize:'.78rem', color:'#666', marginTop:'4px' },
  filters:    { display:'flex', gap:'10px', marginBottom:'1rem' },
  select:     { padding:'8px 12px', border:'1.5px solid #d0d7f0', borderRadius:'8px', background:'#fff', fontSize:'.9rem', cursor:'pointer' },
  taskList:   { display:'flex', flexDirection:'column', gap:'10px' },
  taskCard:   { background:'#fff', borderRadius:'10px', padding:'14px 18px', display:'flex', justifyContent:'space-between', alignItems:'center', boxShadow:'0 2px 8px rgba(0,0,0,.05)' },
  taskLeft:   { display:'flex', alignItems:'center', flex:1 },
  taskTitle:  { fontWeight:600, fontSize:'.98rem', marginBottom:'4px' },
  taskMeta:   { display:'flex', gap:'6px', alignItems:'center', flexWrap:'wrap' },
  badge:      { padding:'2px 8px', borderRadius:'20px', fontSize:'.75rem', fontWeight:600 },
  taskActions:{ display:'flex', gap:'8px' },
  editBtn:    { background:'#e0e7ff', color:'#1A56DB', border:'none', padding:'6px 14px', borderRadius:'6px', cursor:'pointer', fontWeight:600, fontSize:'.82rem' },
  deleteBtn:  { background:'#fee2e2', color:'#ef4444', border:'none', padding:'6px 14px', borderRadius:'6px', cursor:'pointer', fontWeight:600, fontSize:'.82rem' },
  empty:      { textAlign:'center', padding:'3rem', color:'#888', background:'#fff', borderRadius:'10px' },
};
