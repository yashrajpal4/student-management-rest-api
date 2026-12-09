const { useEffect, useMemo, useState } = React;
const API_BASE = '/api/students';

const seedStudents = [
  { id: 1, name: 'Aarav Mehta', email: 'aarav.mehta@campusly.edu', course: 'Computer Science', year: '2nd year', joined: '2026-01-08', status: 'Active' },
  { id: 2, name: 'Maya Patel', email: 'maya.patel@campusly.edu', course: 'Product Design', year: '3rd year', joined: '2026-01-12', status: 'Active' },
  { id: 3, name: 'Leo Wong', email: 'leo.wong@campusly.edu', course: 'Business Analytics', year: '1st year', joined: '2026-02-03', status: 'Active' },
  { id: 4, name: 'Zoya Khan', email: 'zoya.khan@campusly.edu', course: 'Digital Marketing', year: '2nd year', joined: '2026-02-17', status: 'On leave' },
  { id: 5, name: 'Noah Williams', email: 'noah.williams@campusly.edu', course: 'Computer Science', year: '4th year', joined: '2026-03-04', status: 'Active' },
];

const emptyForm = { name: '', email: '', course: '', year: '', joined: '', status: 'Active' };

function Icon({ name, size = 18 }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></>,
    trash: <><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 14h10l1-14M9 7V4h6v3" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    check: <><path d="m5 12 4 4L19 6" /></>,
    close: <><path d="M6 6l12 12M18 6 6 18" /></>,
    calendar: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function Avatar({ name, size = 'normal' }) {
  const initials = name.split(' ').map((word) => word[0]).join('').slice(0, 2);
  return <span className={`avatar avatar-${size}`}>{initials}</span>;
}

function StatCard({ label, value, detail, tone, icon }) {
  return <article className={`stat-card stat-${tone}`}>
    <div className="stat-icon"><Icon name={icon} size={18} /></div>
    <div><p>{label}</p><strong>{value}</strong><span>{detail}</span></div>
  </article>;
}

function StudentForm({ editingStudent, onSubmit, onCancel }) {
  const [form, setForm] = useState(editingStudent || emptyForm);
  const [errors, setErrors] = useState({});

  const change = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: '' }));
  };

  const submit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Please enter a full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = 'Enter a valid email address.';
    if (!form.course) nextErrors.course = 'Select a course.';
    if (!form.year) nextErrors.year = 'Select a study year.';
    if (!form.joined) nextErrors.joined = 'Choose a join date.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) onSubmit({ ...form, name: form.name.trim(), email: form.email.trim() });
  };

  return <form className="student-form" onSubmit={submit} noValidate>
    <div className="form-head"><div><p className="kicker">{editingStudent ? 'Update record' : 'New record'}</p><h2>{editingStudent ? 'Edit student' : 'Register a student'}</h2></div><button type="button" className="icon-button" onClick={onCancel} aria-label="Close form"><Icon name="close" /></button></div>
    <p className="form-intro">{editingStudent ? 'Make changes to this student profile.' : 'Add a new student to your campus directory.'}</p>
    <label className={errors.name ? 'has-error' : ''}>Full name<input name="name" value={form.name} onChange={change} placeholder="e.g. Sana Rao" autoFocus />{errors.name && <small>{errors.name}</small>}</label>
    <label className={errors.email ? 'has-error' : ''}>Email address<input name="email" type="email" value={form.email} onChange={change} placeholder="student@campusly.edu" />{errors.email && <small>{errors.email}</small>}</label>
    <div className="form-row"><label className={errors.course ? 'has-error' : ''}>Course<select name="course" value={form.course} onChange={change}><option value="">Select course</option><option>Computer Science</option><option>Product Design</option><option>Business Analytics</option><option>Digital Marketing</option><option>Mechanical Engineering</option></select>{errors.course && <small>{errors.course}</small>}</label><label className={errors.year ? 'has-error' : ''}>Year<select name="year" value={form.year} onChange={change}><option value="">Select year</option><option>1st year</option><option>2nd year</option><option>3rd year</option><option>4th year</option></select>{errors.year && <small>{errors.year}</small>}</label></div>
    <div className="form-row"><label className={errors.joined ? 'has-error' : ''}>Join date<div className="input-icon"><input name="joined" type="date" value={form.joined} onChange={change} /><Icon name="calendar" size={16} /></div>{errors.joined && <small>{errors.joined}</small>}</label><label>Status<select name="status" value={form.status} onChange={change}><option>Active</option><option>On leave</option></select></label></div>
    <div className="form-actions"><button type="button" className="button button-quiet" onClick={onCancel}>Cancel</button><button type="submit" className="button button-dark">{editingStudent ? 'Save changes' : 'Add student'} <Icon name="arrow" size={16} /></button></div>
  </form>;
}

function App() {
  const [students, setStudents] = useState(() => { try { return JSON.parse(localStorage.getItem('campusly-students')) || seedStudents; } catch { return seedStudents; } });
  const [query, setQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('All courses');
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [notice, setNotice] = useState('');
  const [apiReady, setApiReady] = useState(false);
  const today = new Date();
  const monthKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  const todayLabel = today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  useEffect(() => {
    fetch(API_BASE)
      .then((response) => { if (!response.ok) throw new Error('API unavailable'); return response.json(); })
      .then((data) => { setStudents(data); localStorage.setItem('campusly-students', JSON.stringify(data)); setApiReady(true); })
      .catch(() => setNotice('API unavailable — using local demo data'));
  }, []);

  const persist = (next) => { setStudents(next); localStorage.setItem('campusly-students', JSON.stringify(next)); };
  const filteredStudents = useMemo(() => students.filter((student) => {
    const matchesQuery = `${student.name} ${student.email} ${student.course}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (courseFilter === 'All courses' || student.course === courseFilter);
  }), [students, query, courseFilter]);
  const activeCount = students.filter((student) => student.status === 'Active').length;

  const openCreate = () => { setEditingStudent(null); setShowForm(true); };
  const saveStudent = async (student) => {
    try {
      const response = await fetch(editingStudent ? `${API_BASE}/${editingStudent.id}` : API_BASE, { method: editingStudent ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(student) });
      if (!response.ok) throw new Error('Could not save student');
      const saved = await response.json();
      persist(editingStudent ? students.map((item) => item.id === saved.id ? saved : item) : [saved, ...students]);
      setNotice(editingStudent ? 'Student details updated' : 'Student added to the directory');
    } catch {
      const localStudent = editingStudent ? student : { ...student, id: Date.now() };
      persist(editingStudent ? students.map((item) => item.id === localStudent.id ? localStudent : item) : [localStudent, ...students]);
      setNotice('Saved locally — start the API to sync with MySQL');
    }
    setShowForm(false); setEditingStudent(null); setTimeout(() => setNotice(''), 2800);
  };
  const removeStudent = async (student) => { if (window.confirm(`Remove ${student.name} from the directory?`)) { try { const response = await fetch(`${API_BASE}/${student.id}`, { method: 'DELETE' }); if (!response.ok) throw new Error('Could not delete'); } catch {} persist(students.filter((item) => item.id !== student.id)); setNotice(apiReady ? 'Student removed' : 'Student removed locally'); setTimeout(() => setNotice(''), 2800); } };

  return <div className="app-shell">
    <aside className="sidebar"><div className="logo"><span className="logo-mark">C</span><span>campusly<span className="logo-dot">.</span></span></div><div className="sidebar-label">Workspace</div><nav><a className="side-link active" href="#dashboard"><span className="nav-symbol">◈</span> Overview</a><a className="side-link" href="#students"><span className="nav-symbol">◎</span> Students <span className="nav-count">{students.length}</span></a><a className="side-link" href="#reports"><span className="nav-symbol">▥</span> Reports</a></nav><div className="sidebar-bottom"><div className="help-card"><span>✦</span><strong>Need a hand?</strong><p>Check our quick guide to get started.</p><a href="#help">View guide <Icon name="arrow" size={13} /></a></div><div className="profile"><Avatar name="yash" /><div><strong>yash</strong><span>Administrator</span></div><span className="profile-dots">•••</span></div></div></aside>
    <main className="main-content" id="dashboard"><header className="topbar"><div className="mobile-logo"><span className="logo-mark">C</span> campusly<span className="logo-dot">.</span></div><div className="topbar-actions"><span className="last-saved"><span className="online-dot"></span> All changes saved</span><button className="notification" aria-label="Notifications">♢<i></i></button><Avatar name="yash" /></div></header>
      <div className="content-wrap"><section className="page-heading"><div><p className="kicker">{todayLabel}</p><h1>Good morning, yash <span>✦</span></h1><p>Keep your campus directory organized and up to date.</p></div><button className="button button-primary" onClick={openCreate}><Icon name="plus" size={17} /> Add student</button></section>
        <section className="stats-grid"><StatCard label="Total students" value={students.length} detail="in your directory" tone="purple" icon="users" /><StatCard label="Active students" value={activeCount} detail={`${students.length ? Math.round((activeCount / students.length) * 100) : 0}% of total`} tone="mint" icon="check" /><StatCard label="New this month" value={students.filter((student) => student.joined.startsWith(monthKey)).length} detail={`since ${today.toLocaleDateString('en-US', { month: 'short' })} 1`} tone="yellow" icon="plus" /></section>
        <section className="directory-section" id="students"><div className="section-title"><div><p className="kicker">Directory</p><h2>All students <span>{students.length}</span></h2></div><button className="button button-outline" onClick={openCreate}><Icon name="plus" size={16} /> New record</button></div><div className="toolbar"><div className="search-box"><Icon name="search" size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name, email or course..." aria-label="Search students" /></div><select className="filter-select" value={courseFilter} onChange={(event) => setCourseFilter(event.target.value)}><option>All courses</option><option>Computer Science</option><option>Product Design</option><option>Business Analytics</option><option>Digital Marketing</option><option>Mechanical Engineering</option></select></div><div className="table-wrap"><table><thead><tr><th>Student</th><th>Course</th><th>Year</th><th>Joined</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{filteredStudents.length ? filteredStudents.map((student) => <tr key={student.id}><td><div className="student-cell"><Avatar name={student.name} /><div><strong>{student.name}</strong><span>{student.email}</span></div></div></td><td>{student.course}</td><td>{student.year}</td><td>{new Date(`${student.joined}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td><td><span className={`status status-${student.status === 'Active' ? 'active' : 'leave'}`}><i></i>{student.status}</span></td><td><div className="row-actions"><button onClick={() => { setEditingStudent(student); setShowForm(true); }} aria-label={`Edit ${student.name}`}><Icon name="edit" size={16} /></button><button onClick={() => removeStudent(student)} aria-label={`Delete ${student.name}`}><Icon name="trash" size={16} /></button></div></td></tr>) : <tr><td colSpan="6" className="empty-state"><span>⌕</span><strong>No students found</strong><p>Try another search or add a new student.</p></td></tr>}</tbody></table></div><div className="table-footer"><span>Showing {filteredStudents.length} of {students.length} students</span><span>Directory updates automatically</span></div></section>
        <section className="submit-banner"><div><span className="banner-spark">✦</span><div><p className="kicker">Project submission</p><h2>Share your work with the world.</h2><p>Add your repository and showcase links so your submission is easy to review.</p></div></div><div className="submission-links"><a href="https://github.com/your-username/student-registration-app" target="_blank" rel="noreferrer">GitHub repository <Icon name="arrow" size={15} /></a><a href="https://www.linkedin.com/in/your-profile/" target="_blank" rel="noreferrer">LinkedIn post <Icon name="arrow" size={15} /></a></div></section>
      </div><footer className="footer"><span>© 2026 Campusly</span><span>Built for better campus admin</span></footer>
    </main>
    {showForm && <div className="modal-backdrop" role="presentation"><div className="modal" role="dialog" aria-modal="true" aria-label={editingStudent ? 'Edit student' : 'Register a student'}><StudentForm editingStudent={editingStudent} onSubmit={saveStudent} onCancel={() => { setShowForm(false); setEditingStudent(null); }} /></div></div>}
    {notice && <div className="toast"><span><Icon name="check" size={15} /></span>{notice}</div>}
  </div>;
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
