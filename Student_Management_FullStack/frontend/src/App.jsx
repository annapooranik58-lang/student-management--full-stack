import { useEffect, useMemo, useState } from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const API = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')
const emptyForm = { name:'', register_no:'', email:'', department:'ECE', course:'', year:'2' }
const colors = ['#6c63ff','#20b8a6','#f5a524','#ec6b91','#4d9de0','#9b72cf']
const nav = [
  ['Dashboard','▦'],['Students','♙'],['Registration','＋'],['Analytics','◔']
]

export default function App() {
  const [page,setPage] = useState('Dashboard')
  const [students,setStudents] = useState([])
  const [stats,setStats] = useState({total:0,departments:[]})
  const [search,setSearch] = useState('')
  const [form,setForm] = useState(emptyForm)
  const [editing,setEditing] = useState(null)
  const [busy,setBusy] = useState(false)
  const [notice,setNotice] = useState('')
  const [error,setError] = useState('')

  async function loadStudents(term='') {
    try {
      const r = await fetch(`${API}/api/students?search=${encodeURIComponent(term)}`)
      if (!r.ok) throw new Error('Unable to load students. Check that the backend is running.')
      setStudents(await r.json())
    } catch(e) { setError(e.message) }
  }
  async function loadStats() {
    try {
      const r = await fetch(`${API}/api/students/stats`)
      if (!r.ok) throw new Error('Unable to load dashboard data')
      setStats(await r.json())
    } catch(e) { setError(e.message) }
  }
  async function refresh(term=search) { await Promise.all([loadStudents(term),loadStats()]) }
  useEffect(()=>{ refresh('') },[])
  useEffect(()=>{ const t=setTimeout(()=>loadStudents(search),250); return ()=>clearTimeout(t) },[search])

  function startEdit(s) {
    setEditing(s.id)
    setForm({name:s.name,register_no:s.register_no,email:s.email,department:s.department,course:s.course,year:String(s.year)})
    setPage('Registration')
    setNotice('Editing student details')
  }
  function openNew() { setEditing(null); setForm(emptyForm); setNotice(''); setPage('Registration') }

  async function save(e) {
    e.preventDefault(); setBusy(true); setError(''); setNotice('')
    try {
      const r = await fetch(`${API}/api/students${editing ? `/${editing}` : ''}`, {
        method: editing ? 'PUT' : 'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...form,year:Number(form.year)})
      })
      const data = await r.json()
      if (!r.ok) throw new Error(data.message || 'Unable to save student')
      setNotice(editing ? 'Student updated successfully' : 'Student registered successfully')
      setForm(emptyForm); setEditing(null); await refresh(''); setSearch(''); setPage('Students')
    } catch(e) { setError(e.message) }
    finally { setBusy(false) }
  }
  async function remove(id) {
    if (!window.confirm('Delete this student record?')) return
    try {
      const r=await fetch(`${API}/api/students/${id}`,{method:'DELETE'})
      const data=await r.json()
      if(!r.ok) throw new Error(data.message || 'Delete failed')
      setNotice('Student deleted'); await refresh()
    } catch(e) { setError(e.message) }
  }

  const departments = stats.departments || []
  const recent = useMemo(()=>students.slice(0,5),[students])

  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">S</div><div><b>StudentHub</b><small>MANAGEMENT PORTAL</small></div></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{nav.map(([n,ic])=><button key={n} className={page===n?'nav-item active':'nav-item'} onClick={()=>{setPage(n);setError('');setNotice('')}}><span>{ic}</span>{n}</button>)}</nav>
      <div className="side-bottom"><div className="avatar">A</div><div><b>Admin</b><small>Administrator</small></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><span className="eyebrow">STUDENT MANAGEMENT</span><h1>{page}</h1></div><button className="primary" onClick={openNew}>＋ Add Student</button></header>
      {error && <div className="alert error">{error}</div>}
      {notice && <div className="alert success">{notice}</div>}

      {page==='Dashboard' && <section>
        <div className="welcome"><div><span className="eyebrow light">OVERVIEW</span><h2>Welcome to your student portal</h2><p>Manage student records and monitor department activity in one place.</p></div><div className="welcome-icon">▦</div></div>
        <div className="stat-grid">
          <Stat title="Total Students" value={stats.total} icon="♙" tone="purple"/>
          <Stat title="Departments" value={departments.length} icon="▤" tone="teal"/>
          <Stat title="Recently Added" value={recent.length} icon="＋" tone="orange"/>
        </div>
        <div className="panel"><div className="panel-head"><div><h3>Recent Students</h3><p>Latest student records</p></div><button className="text-btn" onClick={()=>setPage('Students')}>View all →</button></div><StudentTable rows={recent} onEdit={startEdit} onDelete={remove}/></div>
      </section>}

      {page==='Students' && <section className="panel"><div className="panel-head wrap"><div><h3>All Students</h3><p>Search and manage registered students</p></div><input className="search" placeholder="Search name, register no, department..." value={search} onChange={e=>setSearch(e.target.value)}/></div><StudentTable rows={students} onEdit={startEdit} onDelete={remove}/>{students.length===0&&<div className="empty">No student records found. Add your first student to get started.</div>}</section>}

      {page==='Registration' && <section className="panel form-panel"><div className="panel-head"><div><h3>{editing?'Update Student':'Student Registration'}</h3><p>Enter the student information below</p></div></div><form onSubmit={save} className="student-form">
        <Field label="Student Name"><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Enter full name"/></Field>
        <Field label="Register Number"><input required value={form.register_no} onChange={e=>setForm({...form,register_no:e.target.value})} placeholder="Enter register number"/></Field>
        <Field label="Email Address"><input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="student@example.com"/></Field>
        <Field label="Department"><select value={form.department} onChange={e=>setForm({...form,department:e.target.value})}><option>ECE</option><option>CSE</option><option>EEE</option><option>IT</option><option>Mechanical</option><option>Civil</option><option>AI & DS</option></select></Field>
        <Field label="Course"><input required value={form.course} onChange={e=>setForm({...form,course:e.target.value})} placeholder="e.g. B.E. Electronics and Communication"/></Field>
        <Field label="Year of Study"><select value={form.year} onChange={e=>setForm({...form,year:e.target.value})}><option value="1">First Year</option><option value="2">Second Year</option><option value="3">Third Year</option><option value="4">Fourth Year</option></select></Field>
        <div className="form-actions"><button type="button" className="secondary" onClick={()=>{setForm(emptyForm);setEditing(null)}}>Clear</button><button className="primary" disabled={busy}>{busy?'Saving...':editing?'Update Student':'Register Student'}</button></div>
      </form></section>}

      {page==='Analytics' && <div className="analytics-grid"><section className="panel"><div className="panel-head"><div><h3>Department Distribution</h3><p>Student count by department</p></div></div>{departments.length ? <div className="chart"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={departments} dataKey="value" nameKey="name" cx="50%" cy="48%" outerRadius={112} innerRadius={55} paddingAngle={3}>{departments.map((d,i)=><Cell key={d.name} fill={colors[i%colors.length]}/>)}</Pie><Tooltip/><Legend verticalAlign="bottom" height={42}/></PieChart></ResponsiveContainer></div>:<div className="empty">Add students to view the analytics chart.</div>}</section><section className="panel"><div className="panel-head"><div><h3>Department Summary</h3><p>Registered students by department</p></div></div>{departments.length?departments.map((d,i)=><div className="dept-row" key={d.name}><span className="dot" style={{background:colors[i%colors.length]}}></span><b>{d.name}</b><strong>{d.value}</strong></div>):<div className="empty">No department data yet.</div>}</section></div>}
      <footer>StudentHub · Full Stack Student Management System</footer>
    </main>
  </div>
}

function Stat({title,value,icon,tone}) { return <div className="stat-card"><div><p>{title}</p><strong>{value}</strong></div><div className={`stat-icon ${tone}`}>{icon}</div></div> }
function Field({label,children}) { return <label className="field"><span>{label}</span>{children}</label> }
function StudentTable({rows,onEdit,onDelete}) {
  if(!rows.length) return <div className="empty">No student records to display.</div>
  return <div className="table-wrap"><table><thead><tr><th>STUDENT</th><th>REGISTER NO.</th><th>DEPARTMENT</th><th>COURSE</th><th>YEAR</th><th>ACTIONS</th></tr></thead><tbody>{rows.map(s=><tr key={s.id}><td><div className="student-cell"><div className="mini-avatar">{s.name?.charAt(0)?.toUpperCase()}</div><div><b>{s.name}</b><small>{s.email}</small></div></div></td><td>{s.register_no}</td><td><span className="pill">{s.department}</span></td><td>{s.course}</td><td>Year {s.year}</td><td><div className="actions"><button title="Edit" onClick={()=>onEdit(s)}>✎</button><button title="Delete" className="delete" onClick={()=>onDelete(s.id)}>⌫</button></div></td></tr>)}</tbody></table></div>
}
