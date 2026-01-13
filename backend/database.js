const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'planner.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    
    db.serialize(() => {
      // 1. Users Table
      db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE,
        password TEXT,
        name TEXT
      )`);

      // 2. Habits Table
      // category: 'Personal Care', 'Fitness & Body', 'Self Growth', 'Learning & Skills', 'Career & Placement'
      // sub_category: 'Skin care', 'Facial hair', etc. (optional)
      db.run(`CREATE TABLE IF NOT EXISTS habits (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        title TEXT,
        category TEXT,
        sub_category TEXT,
        FOREIGN KEY(user_id) REFERENCES users(id)
      )`);

      // 3. Habit Logs (Tracking completion)
      db.run(`CREATE TABLE IF NOT EXISTS habit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        habit_id INTEGER,
        date TEXT, -- YYYY-MM-DD
        status INTEGER, -- 1 for completed
        FOREIGN KEY(user_id) REFERENCES users(id),
        FOREIGN KEY(habit_id) REFERENCES habits(id)
      )`);

      // 4. Daily Summary (Mood, One Line)
      db.run(`CREATE TABLE IF NOT EXISTS daily_summary (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        date TEXT, -- YYYY-MM-DD
        mood INTEGER, -- 1-5
        note TEXT,
        FOREIGN KEY(user_id) REFERENCES users(id)
      )`);

      // 5. Weekly Tasks
      // We will store tasks associated with a specific date
      db.run(`CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        date TEXT, -- YYYY-MM-DD (Specific date this task belongs to)
        content TEXT,
        completed INTEGER DEFAULT 0,
        FOREIGN KEY(user_id) REFERENCES users(id)
      )`);

      // Seed Default User
      const insertUser = 'INSERT OR IGNORE INTO users (email, password, name) VALUES (?, ?, ?)';
      db.run(insertUser, ['shreyakshz@gmail.com', '123456', 'Shrey'], function(err) {
        if (!err) {
          // If user was inserted or already exists, let's get the ID
          db.get("SELECT id FROM users WHERE email = ?", ['shreyakshz@gmail.com'], (err, row) => {
            if (row) {
              seedHabits(row.id);
            }
          });
        }
      });
    });
  }
});

function seedHabits(userId) {
  const habits = [
    // Personal Care
    { title: 'Brush', category: 'Personal Care', sub: null },
    { title: 'Bath', category: 'Personal Care', sub: null },
    { title: 'Face wash before gym', category: 'Personal Care', sub: null },
    { title: 'Face wash after gym', category: 'Personal Care', sub: null },
    { title: 'Diary writing', category: 'Personal Care', sub: null },
    { title: 'Rice powder face pack', category: 'Personal Care', sub: 'Skin care' },
    { title: 'Facial hair trimming', category: 'Personal Care', sub: 'Facial hair' },
    { title: 'Body shaving', category: 'Personal Care', sub: 'Facial hair' },
    { title: 'Hair wash anti dandruff shampoo', category: 'Personal Care', sub: 'Hair care' },
    { title: 'Light oil massage', category: 'Personal Care', sub: 'Hair care' },
    { title: 'Iron clothes', category: 'Personal Care', sub: 'Maintenance' },
    { title: 'Cloth washing', category: 'Personal Care', sub: 'Maintenance' },
    { title: 'Nail trimming', category: 'Personal Care', sub: 'Maintenance' },
    
    // Fitness & Body
    { title: 'Dance session', category: 'Fitness & Body', sub: null },
    { title: 'Gym workout session', category: 'Fitness & Body', sub: null },
    { title: 'Brisk walking 30 minutes', category: 'Fitness & Body', sub: null },
    { title: 'Night stretching routine', category: 'Fitness & Body', sub: null },
    { title: 'Cheat meals avoided', category: 'Fitness & Body', sub: null },

    // Self Growth
    { title: 'Solo walk without phone session', category: 'Self Growth', sub: null },

    // Learning & Skills
    { title: 'DSA problem solving practice', category: 'Learning & Skills', sub: null },
    { title: 'Operating systems revision', category: 'Learning & Skills', sub: null },
    { title: 'Database management revision', category: 'Learning & Skills', sub: null },
    { title: 'Computer networks revision', category: 'Learning & Skills', sub: null },
    { title: 'Aptitude practice session', category: 'Learning & Skills', sub: null },

    // Career & Placement
    { title: 'GitHub code push', category: 'Career & Placement', sub: null },
    { title: 'Project improvement task', category: 'Career & Placement', sub: null },
    { title: 'Resume update work', category: 'Career & Placement', sub: null },
    { title: 'Technical interview preparation', category: 'Career & Placement', sub: null },
    { title: 'HR interview answer practice', category: 'Career & Placement', sub: null },
  ];

  db.get("SELECT count(*) as count FROM habits WHERE user_id = ?", [userId], (err, row) => {
    if (err) return console.error(err);
    if (row.count === 0) {
      console.log('Seeding habits for user', userId);
      const stmt = db.prepare("INSERT INTO habits (user_id, title, category, sub_category) VALUES (?, ?, ?, ?)");
      habits.forEach(h => {
        stmt.run(userId, h.title, h.category, h.sub);
      });
      stmt.finalize();
    } else {
      console.log('Habits already seeded.');
    }
  });
}

module.exports = db;
