import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { FileText, History, LayoutDashboard, LogOut, Upload, User, Sparkles, LifeBuoy } from 'lucide-react';
import api, { message } from './api';

export function useApi(url, pollMs) {
  const [state, setState] = useState({ data: null, error: '' });
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let active = true;
    const load = () => api.get(url).then(r => active && setState({ data: r.data, error: '' })).catch(e => active && setState(s => ({ ...s, error: message(e) })));
    load(); const timer = pollMs && setInterval(load, pollMs);
    return () => { active = false; clearInterval(timer); };
  }, [url, version, pollMs]);
  return { ...state, reload: () => setVersion(v => v + 1) };
}

export const Brand = ({ light = false }) => <Link to="/" className={`brand ${light ? 'brand-light' : ''}`}><span className="brand-mark"><FileText size={20}/></span><span>Paper<span style={{color:'#8e83ff'}}>Pilot</span></span></Link>;
export const Error = ({ text }) => text ? <p role="alert" style={{margin:'12px 0',padding:'11px 13px',borderRadius:10,background:'#fff0f0',color:'#b83c49',fontSize:12}}>{text}</p> : null;
const links = [['/dashboard', 'Dashboard', LayoutDashboard], ['/upload', 'Upload PDF', Upload], ['/history', 'Chat history', History], ['/profile', 'My profile', User]];
const titles = {'/dashboard':'Dashboard','/upload':'Upload PDF','/history':'Chat history','/profile':'My profile'};
export function Layout() {
  const routeLocation = useLocation();
  if (!localStorage.getItem('token')) return <Navigate to="/login" replace />;
  const title = routeLocation.pathname.startsWith('/chat/') ? 'Document workspace' : (titles[routeLocation.pathname] || 'Workspace');
  return <div className="app-shell"><aside className="sidebar"><Brand light/><div className="nav-label">Workspace</div><nav className="side-nav">{links.map(([to,label,Icon]) => <NavLink key={to} to={to} className={({isActive})=>`side-link ${isActive?'active':''}`}><Icon size={17}/><span>{label}</span></NavLink>)}</nav><div className="side-bottom"><div className="help-card"><div style={{display:'flex',alignItems:'center',gap:8}}><LifeBuoy size={16}/><strong>Need a hand?</strong></div><p>Upload a PDF and ask PaperPilot anything about its content.</p><Link to="/upload">Start a new chat →</Link></div><button className="logout" onClick={()=>{localStorage.removeItem('token');window.location.href='/';}}><LogOut size={17}/>Log out</button></div></aside><div className="main-area"><header className="topbar"><div className="crumb">Workspace <span style={{padding:'0 7px',color:'#c1c5d0'}}>/</span><b>{title}</b></div><div className="top-actions"><span className="top-note">Your AI-powered reading space</span><div className="avatar"><Sparkles size={16}/></div></div></header><Outlet/></div></div>;
}
