import { useEffect, useState } from 'react'
import { useStore } from '../store/useStore'
import { format, startOfWeek, addDays, isSameDay } from 'date-fns'
import { 
  Sparkles, 
  Dumbbell, 
  Sprout, 
  Smile, 
  Brain, 
  Briefcase, 
  PenTool, 
  CalendarDays,
  LogOut
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const user = useStore((state) => state.user)
  const logout = useStore((state) => state.logout)
  const navigate = useNavigate()
  const [data, setData] = useState({
    habits: [],
    logs: [],
    daily: { mood: 0, note: '' },
    tasks: []
  })
  const [loading, setLoading] = useState(true)

  const today = new Date()
  const weekStart = startOfWeek(today, { weekStartsOn: 1 }) // Monday start
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  useEffect(() => {
    if (user?.id) {
      fetchDashboardData()
    } else {
        // Redirect if no user, but let's handle graceful loading
    }
  }, [user])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const fetchDashboardData = async () => {
    try {
      const dateStr = format(today, 'yyyy-MM-dd')
      const res = await fetch(`http://localhost:5000/api/dashboard?userId=${user.id}&date=${dateStr}`)
      const dashboardData = await res.json()
      setData(dashboardData)
      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch dashboard data', error)
      setLoading(false)
    }
  }

  const toggleHabit = async (habitId, date) => {
    try {
      const dateStr = format(date, 'yyyy-MM-dd')
      const res = await fetch('http://localhost:5000/api/habits/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, habitId, date: dateStr })
      })
      
      if (res.ok) {
        const { status } = await res.json()
        setData(prev => {
          const newLogs = status === 'added'
            ? [...prev.logs, { habit_id: habitId, date: dateStr }]
            : prev.logs.filter(log => !(log.habit_id === habitId && log.date === dateStr))
          return { ...prev, logs: newLogs }
        })
      }
    } catch (error) {
      console.error('Failed to toggle habit', error)
    }
  }

  const updateMood = async (mood) => {
    try {
      const dateStr = format(today, 'yyyy-MM-dd')
      const res = await fetch('http://localhost:5000/api/daily', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, date: dateStr, mood })
      })
      if (res.ok) {
        setData(prev => ({ ...prev, daily: { ...prev.daily, mood } }))
      }
    } catch (error) {
      console.error('Failed to update mood', error)
    }
  }

  const updateNote = async (note) => {
    try {
      const dateStr = format(today, 'yyyy-MM-dd')
      const res = await fetch('http://localhost:5000/api/daily', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, date: dateStr, note })
      })
      if (res.ok) {
        setData(prev => ({ ...prev, daily: { ...prev.daily, note } }))
      }
    } catch (error) {
      console.error('Failed to update note', error)
    }
  }

  const updateTask = async (date, content) => {
    try {
      const dateStr = format(date, 'yyyy-MM-dd')
      const res = await fetch('http://localhost:5000/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, date: dateStr, content })
      })
      if (res.ok) {
        // Refetch or update local state
        fetchDashboardData()
      }
    } catch (error) {
      console.error('Failed to update task', error)
    }
  }

  const getHabitsByCategory = (category) => {
    return data.habits.filter(h => h.category === category)
  }

  const isCompleted = (habitId, date) => {
    const dateStr = format(date, 'yyyy-MM-dd')
    return data.logs.some(log => log.habit_id === habitId && log.date === dateStr)
  }

  const getTaskForDay = (date) => {
    const dateStr = format(date, 'yyyy-MM-dd')
    return data.tasks.find(t => t.date === dateStr)?.content || ''
  }

  if (loading) return <div className="loading">Loading...</div>

  return (
    <div className="dashboard-container">
      <div className="header">
        <div className="header-left">
          <h1>WEEK {format(today, 'w')} / {format(today, 'yyyy')}</h1>
          <div className="tagline">Routine over resolution</div>
        </div>
        <button className="logout-btn" onClick={handleLogout} title="Logout">
          <LogOut size={20} />
        </button>
      </div>

      <div className="dashboard-grid">
        {/* LEFT COLUMN */}
        <div className="column">
          {/* PERSONAL CARE */}
          <div className="card care">
            <h2><Sparkles size={18} className="icon" /> Personal Care</h2>
            
            {/* Grouped Rendering for Personal Care */}
            {Object.entries(
              getHabitsByCategory('Personal Care').reduce((acc, habit) => {
                const key = habit.sub_category || 'Main';
                if (!acc[key]) acc[key] = [];
                acc[key].push(habit);
                return acc;
              }, {})
            ).map(([sub, habits]) => (
              <div key={sub} className="group-section">
                {sub !== 'Main' && <div className="sub">{sub}</div>}
                {habits.map(habit => (
                  <div className="item" key={habit.id}>
                    <span>{habit.title}</span>
                    <div className="checks">
                      {weekDays.map(day => (
                        <div 
                          key={day.toString()} 
                          className={`box ${isCompleted(habit.id, day) ? 'checked' : ''} ${isSameDay(day, today) ? 'today' : ''}`}
                          onClick={() => toggleHabit(habit.id, day)}
                          title={format(day, 'EEE')}
                        ></div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="column">
          {/* FITNESS */}
          <div className="card fitness">
            <h2><Dumbbell size={18} className="icon" /> Fitness & Body</h2>
            {getHabitsByCategory('Fitness & Body').map(habit => (
              <div className="item" key={habit.id}>
                <span>{habit.title}</span>
                <div className="checks">
                  {weekDays.map(day => (
                    <div 
                      key={day.toString()} 
                      className={`box ${isCompleted(habit.id, day) ? 'checked' : ''} ${isSameDay(day, today) ? 'today' : ''}`}
                      onClick={() => toggleHabit(habit.id, day)}
                    ></div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* MOOD (Moved here) */}
          <div className="card note">
            <h2><Smile size={18} className="icon" /> Mood</h2>
            <div className="moods">
              {[1, 2, 3, 4, 5].map(m => (
                <div 
                  key={m} 
                  className={`circle mood-${m} ${data.daily.mood >= m ? 'selected' : ''}`}
                  onClick={() => updateMood(m)}
                ></div>
              ))}
            </div>
          </div>

          {/* SELF GROWTH (Moved here) */}
          <div className="card growth">
            <h2><Sprout size={18} className="icon" /> Self Growth & Enjoyment</h2>
            {getHabitsByCategory('Self Growth').map(habit => (
              <div className="item" key={habit.id}>
                <span>{habit.title}</span>
                <div className="checks">
                  {weekDays.map(day => (
                    <div 
                      key={day.toString()} 
                      className={`box ${isCompleted(habit.id, day) ? 'checked' : ''} ${isSameDay(day, today) ? 'today' : ''}`}
                      onClick={() => toggleHabit(habit.id, day)}
                    ></div>
                  ))}
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* LEARNING & CAREER SPLIT ROW */}
      <div className="split-row">
        {/* LEARNING */}
        <div className="card learn">
          <h2><Brain size={18} className="icon" /> Learning & Skills</h2>
          {getHabitsByCategory('Learning & Skills').map(habit => (
            <div className="item" key={habit.id}>
              <span>{habit.title}</span>
              <div className="checks">
                {weekDays.map(day => (
                  <div 
                    key={day.toString()} 
                    className={`box ${isCompleted(habit.id, day) ? 'checked' : ''} ${isSameDay(day, today) ? 'today' : ''}`}
                    onClick={() => toggleHabit(habit.id, day)}
                  ></div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* CAREER */}
        <div className="card career">
          <h2><Briefcase size={18} className="icon" /> Career & Placement</h2>
          {getHabitsByCategory('Career & Placement').map(habit => (
            <div className="item" key={habit.id}>
              <span>{habit.title}</span>
              <div className="checks">
                {weekDays.map(day => (
                  <div 
                    key={day.toString()} 
                    className={`box ${isCompleted(habit.id, day) ? 'checked' : ''} ${isSameDay(day, today) ? 'today' : ''}`}
                    onClick={() => toggleHabit(habit.id, day)}
                  ></div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FULL WIDTH BOTTOM SECTIONS */}
      <div className="full-section">
        {/* ONE LINE */}
        <div className="card note full">
          <h2><PenTool size={18} className="icon" /> One line about today</h2>
          <input 
            className="line-input"
            value={data.daily.note || ''}
            onChange={(e) => setData(prev => ({ ...prev, daily: { ...prev.daily, note: e.target.value } }))}
            onBlur={(e) => updateNote(e.target.value)}
            placeholder="How was your day? (Write and click away to save)"
          />
        </div>

        {/* TODO GRID */}
        <div className="card note full">
          <h2><CalendarDays size={18} className="icon" /> Weekly tasks and deadlines</h2>
          <div className="todo-grid">
            {weekDays.map((day, i) => (
              <div key={day.toString()} className={`todo-box ${format(day, 'EEE') === 'Sun' ? 'full-day' : ''} ${isSameDay(day, today) ? 'today-box' : ''}`}>
                <strong>{format(day, 'EEEE')} <span className="date-badge">{format(day, 'd MMM')}</span></strong>
                {/* Simple text area for tasks for that day */}
                <textarea
                   className="todo-input"
                   rows={3}
                   defaultValue={getTaskForDay(day)}
                   onBlur={(e) => updateTask(day, e.target.value)}
                   placeholder="..."
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
