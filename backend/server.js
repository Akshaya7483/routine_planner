const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const db = require('./database');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());

// Login endpoint
app.post('/api/login', (req, res) => {
  const { identifier, password } = req.body;
  
  if (!identifier || !password) {
    return res.status(400).json({ message: 'Email/Phone and password are required' });
  }

  // Simple query to check user. 
  // Note: In a real app, password should be hashed.
  // The identifier could be email or phone, but for now we only stored email.
  // We'll check if the identifier matches the email.
  
  const sql = 'SELECT * FROM users WHERE email = ? AND password = ?';
  db.get(sql, [identifier, password], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    if (row) {
      res.json({
        message: 'Login successful',
        user: {
          id: row.id,
          email: row.email,
          name: row.name
        }
      });
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  });
});

// Dashboard Endpoints

// Get Dashboard Data (Habits, Logs, Mood, Notes, Tasks)
app.get('/api/dashboard', (req, res) => {
  const { userId, date, weekStart } = req.query; // date for daily logs, weekStart for weekly tasks

  if (!userId) {
    return res.status(400).json({ error: 'User ID is required' });
  }

  const response = {
    habits: [],
    logs: [],
    daily: {},
    tasks: []
  };

  // 1. Get Habits
  db.all('SELECT * FROM habits WHERE user_id = ?', [userId], (err, habits) => {
    if (err) return res.status(500).json({ error: err.message });
    response.habits = habits;

    // 2. Get Habit Logs for the week (or just today? The UI shows checkboxes for the week in the text file, but let's assume we load logs for the relevant period. Actually the UI in txt shows checkboxes for items. Some items have 7 boxes (daily), some have less.
    // We will fetch logs for the requested date (or range). Let's fetch all logs for now or filter by date if needed.
    // Simplification: Fetch logs for the current week? Or just all logs for simplicity in this demo.
    db.all('SELECT * FROM habit_logs WHERE user_id = ?', [userId], (err, logs) => {
      if (err) return res.status(500).json({ error: err.message });
      response.logs = logs;

      // 3. Get Daily Summary for the date
      db.get('SELECT * FROM daily_summary WHERE user_id = ? AND date = ?', [userId, date], (err, summary) => {
        if (err && err.message !== 'SQLITE_ERROR: no such table: daily_summary') console.error(err);
        response.daily = summary || { mood: 0, note: '' };

        // 4. Get Weekly Tasks
        // We'll fetch tasks that have a date within the week range, or just all future tasks?
        // Let's fetch tasks for the specific week.
        // Assuming weekStart is passed, or we just fetch all tasks for simplicity.
        db.all('SELECT * FROM tasks WHERE user_id = ?', [userId], (err, tasks) => {
          if (err) return res.status(500).json({ error: err.message });
          response.tasks = tasks;
          
          res.json(response);
        });
      });
    });
  });
});

// Toggle Habit Completion
app.post('/api/habits/toggle', (req, res) => {
  const { userId, habitId, date } = req.body;
  
  // Check if exists
  db.get('SELECT * FROM habit_logs WHERE user_id = ? AND habit_id = ? AND date = ?', [userId, habitId, date], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    
    if (row) {
      // Delete (Toggle off)
      db.run('DELETE FROM habit_logs WHERE id = ?', [row.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ status: 'removed' });
      });
    } else {
      // Insert (Toggle on)
      db.run('INSERT INTO habit_logs (user_id, habit_id, date, status) VALUES (?, ?, ?, 1)', [userId, habitId, date], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ status: 'added' });
      });
    }
  });
});

// Update Daily Summary (Mood/Note)
app.post('/api/daily', (req, res) => {
  const { userId, date, mood, note } = req.body;
  
  db.get('SELECT * FROM daily_summary WHERE user_id = ? AND date = ?', [userId, date], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });

    if (row) {
      const newMood = mood !== undefined ? mood : row.mood;
      const newNote = note !== undefined ? note : row.note;
      db.run('UPDATE daily_summary SET mood = ?, note = ? WHERE id = ?', [newMood, newNote, row.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Updated' });
      });
    } else {
      db.run('INSERT INTO daily_summary (user_id, date, mood, note) VALUES (?, ?, ?, ?)', [userId, date, mood || 0, note || ''], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Created' });
      });
    }
  });
});

// Update Task
app.post('/api/tasks', (req, res) => {
  const { userId, date, content } = req.body;
  // This is a simple upsert based on date for the "Weekly tasks" grid which has one box per day.
  // If we want multiple tasks per day, we need a different structure, but the UI shows one box per day.
  
  db.get('SELECT * FROM tasks WHERE user_id = ? AND date = ?', [userId, date], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });

    if (row) {
      db.run('UPDATE tasks SET content = ? WHERE id = ?', [content, row.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Updated' });
      });
    } else {
      db.run('INSERT INTO tasks (user_id, date, content) VALUES (?, ?, ?)', [userId, date, content], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Created' });
      });
    }
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
