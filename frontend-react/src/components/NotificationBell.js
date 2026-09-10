import React, { useState, useEffect, useRef } from 'react';
import API from '../api/axios';

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount]     = useState(0);
  const [open, setOpen]                   = useState(false);
  const dropdownRef                       = useRef(null);

  const fetchNotifications = async () => {
    try {
      const res = await API.get('/notifications');
      setNotifications(res.data.data);
      setUnreadCount(res.data.data.filter(n => !n.is_read).length);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleMarkAllRead = async () => {
    await API.patch('/notifications/read-all');
    fetchNotifications();
  };

  const handleMarkRead = async (id) => {
    await API.patch(`/notifications/${id}/read`);
    fetchNotifications();
  };

  const timeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr);
    const mins = Math.floor(diff / 60000);
    if (mins < 1)  return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24)  return `${hrs}h ago`;
    return `${Math.floor(hrs/24)}d ago`;
  };

  const getIcon = (type) => ({
    task_created:    '📝',
    task_completed:  '✅',
    task_overdue:    '⚠️',
    project_created: '📁',
  }[type] || '🔔');

  return (
    <div ref={dropdownRef} style={{ position:'relative' }}>
      <button onClick={() => setOpen(!open)} style={S.bell}>
        🔔
        {unreadCount > 0 && (
          <span style={S.badge}>{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
      </button>

      {open && (
        <div style={S.dropdown}>
          <div style={S.dropHead}>
            <span style={{ fontWeight:700, fontSize:13 }}>Notifications</span>
            {unreadCount > 0 && (
              <button onClick={handleMarkAllRead} style={S.readAllBtn}>Mark all read</button>
            )}
          </div>

          {notifications.length === 0 && (
            <div style={S.empty}>No notifications yet 🎉</div>
          )}

          {notifications.map(n => (
            <div key={n.id} onClick={() => handleMarkRead(n.id)}
              style={{ ...S.item, background: n.is_read ? '#fff' : '#eff6ff' }}>
              <div style={{ display:'flex', alignItems:'flex-start', gap:8 }}>
                <span style={{ fontSize:16 }}>{getIcon(n.type)}</span>
                <div style={{ flex:1 }}>
                  {!n.is_read && <span style={S.dot}></span>}
                  <div style={S.nTitle}>{n.title}</div>
                  <div style={S.nMsg}>{n.message}</div>
                  <div style={S.nTime}>{timeAgo(n.created_at)}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const S = {
  bell:      { background:'none', border:'none', fontSize:20, cursor:'pointer', position:'relative', padding:'4px', color:'#fff' },
  badge:     { position:'absolute', top:-2, right:-4, background:'#ef4444', color:'#fff', fontSize:9, fontWeight:700, width:16, height:16, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center' },
  dropdown:  { position:'absolute', left:0, bottom:'110%', width:290, background:'#fff', border:'1px solid #e0e7ff', borderRadius:12, boxShadow:'0 8px 24px rgba(0,0,0,.12)', zIndex:1000, maxHeight:380, overflowY:'auto' },
  dropHead:  { padding:'12px 14px', display:'flex', justifyContent:'space-between', alignItems:'center', borderBottom:'1px solid #e0e7ff' },
  readAllBtn:{ fontSize:11, background:'none', border:'none', color:'#1A56DB', cursor:'pointer', fontWeight:600 },
  item:      { padding:'10px 14px', borderBottom:'1px solid #f0f4ff', cursor:'pointer' },
  dot:       { display:'inline-block', width:7, height:7, borderRadius:'50%', background:'#1A56DB', marginRight:4, marginBottom:2 },
  nTitle:    { fontSize:12, fontWeight:700, color:'#1a1a2e' },
  nMsg:      { fontSize:12, color:'#555', marginTop:2 },
  nTime:     { fontSize:11, color:'#aaa', marginTop:3 },
  empty:     { padding:'24px', textAlign:'center', color:'#888', fontSize:13 },
};
