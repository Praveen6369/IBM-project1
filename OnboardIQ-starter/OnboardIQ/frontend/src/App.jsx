import { useMemo, useState } from 'react'
import {
  LayoutDashboard, Users, ClipboardCheck, BookOpen, MessageSquare,
  Settings, Search, Bell, ChevronDown, Sparkles, ArrowUpRight,
  CheckCircle2, Circle, Clock3, CalendarDays, FileText, ShieldCheck,
  Send, Bot, PanelLeftClose, Plus, MoreHorizontal, Zap, UserRound,
  BriefcaseBusiness, CircleHelp, LogOut
} from 'lucide-react'

const initialTasks = [
  { id: 1, title: 'Complete your employee profile', detail: 'Add your contact and emergency details', category: 'Profile', due: 'Today', done: true },
  { id: 2, title: 'Review company handbook', detail: 'Read the workplace policies and guidelines', category: 'Documents', due: 'Today', done: false },
  { id: 3, title: 'Upload required documents', detail: 'Submit the documents requested by HR', category: 'Documents', due: 'Tomorrow', done: false },
  { id: 4, title: 'Meet your onboarding buddy', detail: 'Schedule a short introduction meeting', category: 'People', due: 'Jan 02', done: false },
]

const navItems = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'My onboarding', icon: ClipboardCheck },
  { label: 'People', icon: Users, hr: true },
  { label: 'Learning hub', icon: BookOpen },
  { label: 'Documents', icon: FileText },
]

function App() {
  const [role, setRole] = useState('Employee')
  const [active, setActive] = useState('Overview')
  const [tasks, setTasks] = useState(initialTasks)
  const [chatOpen, setChatOpen] = useState(false)
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([
    { from: 'ai', text: "Hi Alex! I'm your OnboardIQ assistant. Ask me about your onboarding tasks, company policies, or getting started." }
  ])
  const [sending, setSending] = useState(false)

  const completed = tasks.filter(t => t.done).length
  const progress = Math.round(completed / tasks.length * 100)
  const visibleNav = navItems.filter(n => !n.hr || role === 'HR')

  async function toggleTask(id) {
    const next = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t)
    setTasks(next)
    try {
      await fetch('/api/tasks/' + id, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ done: next.find(t => t.id === id).done })
      })
    } catch { /* UI remains usable while API is offline */ }
  }

  async function sendMessage(e) {
    e.preventDefault()
    const q = question.trim()
    if (!q || sending) return
    setMessages(m => [...m, { from: 'user', text: q }])
    setQuestion('')
    setSending(true)
    try {
      const res = await fetch('/api/agent/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: q, role, employee_name: 'Alex Morgan' })
      })
      const data = await res.json()
      setMessages(m => [...m, { from: 'ai', text: data.reply || 'I could not generate a response just now.' }])
    } catch {
      setMessages(m => [...m, { from: 'ai', text: 'I cannot reach the backend yet. Start the FastAPI server and try again.' }])
    } finally { setSending(false) }
  }

  const greeting = role === 'HR' ? 'Good morning, Jordan' : 'Good morning, Alex'
  const subtitle = role === 'HR'
    ? 'Here’s what’s happening across your onboarding workspace.'
    : 'Your new chapter starts here. Let’s make your first week count.'

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><Sparkles size={19}/></div><span>Onboard<span className="brand-iq">IQ</span></span></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav>
          {visibleNav.map(item => {
            const Icon = item.icon
            return <button key={item.label} className={`nav-item ${active === item.label ? 'active' : ''}`} onClick={() => setActive(item.label)}>
              <Icon size={18}/><span>{item.label}</span>{item.label === 'Documents' && <span className="nav-dot"/>}
            </button>
          })}
        </nav>
        <div className="sidebar-spacer"/>
        <div className="help-card">
          <div className="help-icon"><CircleHelp size={17}/></div>
          <strong>Need a hand?</strong>
          <p>Your AI assistant is ready to help you settle in.</p>
          <button onClick={() => setChatOpen(true)}>Ask OnboardIQ <ArrowUpRight size={14}/></button>
        </div>
        <button className="nav-item muted"><Settings size={18}/>Settings</button>
        <div className="profile-mini">
          <div className="avatar">AM</div><div><strong>{role === 'HR' ? 'Jordan Lee' : 'Alex Morgan'}</strong><small>{role === 'HR' ? 'HR administrator' : 'Product designer'}</small></div><MoreHorizontal size={18}/>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="crumb"><span>Workspace</span><span className="slash">/</span><strong>{active}</strong></div>
          <div className="top-actions">
            <div className="search-box"><Search size={16}/><input placeholder="Search anything..." /></div>
            <button className="icon-button notification"><Bell size={18}/><i/></button>
            <div className="role-switch"><span>Viewing as</span><select value={role} onChange={e => setRole(e.target.value)}><option>Employee</option><option>HR</option></select><ChevronDown size={14}/></div>
          </div>
        </header>

        <div className="page-wrap">
          <section className="welcome-row">
            <div><div className="eyebrow"><span className="eyebrow-line"/> TUESDAY, DECEMBER 29, 2026</div><h1>{greeting}<span className="wave"> ✦</span></h1><p>{subtitle}</p></div>
            <button className="primary-button" onClick={() => setChatOpen(true)}><Sparkles size={16}/> Ask AI assistant</button>
          </section>

          {active === 'Overview' ? (
            <>
              <section className="stat-grid">
                <div className="stat-card progress-card"><div className="stat-top"><span>Onboarding progress</span><span className="stat-icon purple"><Zap size={17}/></span></div><div className="stat-number">{progress}<small>%</small></div><div className="progress-track"><div style={{width: `${progress}%`}}/></div><div className="stat-foot">{completed} of {tasks.length} tasks completed <span>+1 this week</span></div></div>
                <div className="stat-card"><div className="stat-top"><span>Tasks remaining</span><span className="stat-icon blue"><ClipboardCheck size={17}/></span></div><div className="stat-number">{tasks.length - completed}<small> tasks</small></div><div className="stat-foot">Keep moving at your own pace</div></div>
                <div className="stat-card"><div className="stat-top"><span>Days to first review</span><span className="stat-icon orange"><CalendarDays size={17}/></span></div><div className="stat-number">12<small> days</small></div><div className="stat-foot">Your check-in is coming up</div></div>
              </section>

              <section className="content-grid">
                <div className="panel tasks-panel">
                  <div className="panel-heading"><div><div className="section-kicker">YOUR CHECKLIST</div><h2>Onboarding tasks</h2><p>Small steps make a great start.</p></div><button className="text-button" onClick={() => setActive('My onboarding')}>View all <ArrowUpRight size={15}/></button></div>
                  <div className="task-list">
                    {tasks.map(task => <div className={`task-row ${task.done ? 'is-done' : ''}`} key={task.id}>
                      <button className="check-control" onClick={() => toggleTask(task.id)} aria-label={task.done ? 'Mark incomplete' : 'Mark complete'}>{task.done ? <CheckCircle2 size={21}/> : <Circle size={21}/>}</button>
                      <div className="task-copy"><strong>{task.title}</strong><span>{task.detail}</span></div>
                      <span className={`task-tag ${task.category.toLowerCase()}`}>{task.category}</span><span className="task-due"><Clock3 size={13}/>{task.due}</span>
                    </div>)}
                  </div>
                  <div className="panel-footer"><span><span className="tiny-green"/> You're making progress — keep it up.</span><button onClick={() => setActive('My onboarding')}>Open checklist <ArrowUpRight size={14}/></button></div>
                </div>

                <div className="right-column">
                  <div className="panel assistant-card"><div className="assistant-orb"><Sparkles size={22}/></div><div className="section-kicker">YOUR AI COMPANION</div><h2>Meet your onboarding<br/>co-pilot.</h2><p>Get instant answers, find the right resources, and feel at home from day one.</p><button className="assistant-button" onClick={() => setChatOpen(true)}>Start a conversation <ArrowUpRight size={15}/></button><div className="assistant-glow"/></div>
                  <div className="panel next-card"><div className="panel-heading compact"><div><div className="section-kicker">UP NEXT</div><h3>Orientation session</h3></div><span className="calendar-icon"><CalendarDays size={17}/></span></div><strong>Company welcome & culture</strong><p>Meet the team and learn how we work.</p><div className="event-meta"><span><CalendarDays size={13}/> Jan 02, 2027</span><span><Clock3 size={13}/> 10:00 AM</span></div></div>
                </div>
              </section>

              <section className="bottom-grid">
                <div className="panel people-panel"><div className="panel-heading compact"><div><div className="section-kicker">YOUR PEOPLE</div><h3>Meet your support team</h3></div><button className="icon-button"><ArrowUpRight size={16}/></button></div><div className="people-row"><div className="person"><div className="person-avatar violet">JL</div><div><strong>Jordan Lee</strong><span>People & Culture · HR</span></div></div><div className="person"><div className="person-avatar teal">SK</div><div><strong>Sam Kim</strong><span>Your onboarding buddy</span></div></div><div className="person"><div className="person-avatar amber">RP</div><div><strong>Riley Park</strong><span>Design team lead</span></div></div></div></div>
                <div className="panel tip-panel"><div className="tip-icon"><BookOpen size={17}/></div><div><div className="section-kicker">A LITTLE TIP</div><strong>Curiosity is a superpower.</strong><p>There’s no such thing as a silly question. Ask, explore, and make this place yours.</p></div></div>
              </section>
            </>
          ) : active === 'My onboarding' ? (
            <section className="panel full-panel"><div className="panel-heading"><div><div className="section-kicker">YOUR CHECKLIST</div><h2>My onboarding</h2><p>Track each step of your onboarding journey.</p></div><span className="large-progress">{progress}% complete</span></div>{tasks.map(t => <div className="task-row expanded" key={t.id}><button className="check-control" onClick={() => toggleTask(t.id)}>{t.done ? <CheckCircle2/> : <Circle/>}</button><div className="task-copy"><strong>{t.title}</strong><span>{t.detail}</span></div><span className="task-due">{t.due}</span></div>)}</section>
          ) : active === 'People' ? (
            <section className="panel full-panel"><div className="panel-heading"><div><div className="section-kicker">TEAM DIRECTORY</div><h2>People</h2><p>Welcome new teammates and connect them with the right people.</p></div><button className="primary-button"><Plus size={16}/> Add employee</button></div><div className="people-table"><div className="table-head"><span>EMPLOYEE</span><span>ROLE</span><span>STATUS</span><span>PROGRESS</span></div>{[['Alex Morgan','Product designer','In progress','25%'],['Taylor Brooks','Software engineer','In progress','60%'],['Jamie Chen','Marketing associate','Completed','100%']].map(r=><div className="table-row" key={r[0]}><strong>{r[0]}</strong><span>{r[1]}</span><span><i className="status-dot"/> {r[2]}</span><span>{r[3]}</span></div>)}</div></section>
          ) : (
            <section className="panel full-panel"><div className="section-kicker">WORKSPACE</div><h2>{active}</h2><p>This area is ready for the next development stage. The core dashboard and onboarding checklist are working.</p><button className="primary-button" onClick={() => setChatOpen(true)}><Sparkles size={16}/> Ask the AI assistant</button></section>
          )}
          <footer className="footer"><span>© 2026 OnboardIQ</span><span><ShieldCheck size={13}/> Your onboarding, thoughtfully guided.</span><span>Built for better beginnings.</span></footer>
        </div>
      </main>

      {chatOpen && <div className="chat-overlay"><div className="chat-panel"><div className="chat-header"><div className="chat-title"><div className="chat-avatar"><Bot size={19}/></div><div><strong>OnboardIQ assistant</strong><span><i className="online-dot"/> Here to help you get started</span></div></div><button className="icon-button" onClick={() => setChatOpen(false)}>×</button></div><div className="chat-context"><Sparkles size={14}/> AI answers are based on your onboarding context. Verify important HR matters with your HR team.</div><div className="chat-messages">{messages.map((m,i)=><div className={`chat-message ${m.from}`} key={i}>{m.from === 'ai' && <div className="message-bot"><Bot size={15}/></div>}<div>{m.text}</div></div>)}{sending && <div className="chat-message ai"><div className="message-bot"><Bot size={15}/></div><div className="typing">Thinking<span>.</span><span>.</span><span>.</span></div></div>}</div><form className="chat-input" onSubmit={sendMessage}><input value={question} onChange={e => setQuestion(e.target.value)} placeholder="Ask about your onboarding..." /><button disabled={!question.trim() || sending}><Send size={17}/></button></form><div className="chat-disclaimer">OnboardIQ AI can make mistakes. Check official company guidance for important decisions.</div></div></div>}
    </div>
  )
}

export default App
