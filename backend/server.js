import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
const db = new Database(join(__dirname, 'bugtrack.db'));

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS team_members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS screens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'open',
    screen_id INTEGER,
    assigned_to INTEGER,
    assigned_date DATETIME,
    last_updated DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (screen_id) REFERENCES screens(id),
    FOREIGN KEY (assigned_to) REFERENCES team_members(id)
  );
`);

// Team Members Routes
app.get('/api/team-members', (req, res) => {
  try {
    const members = db.prepare('SELECT * FROM team_members ORDER BY name').all();
    res.json(members);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/team-members', (req, res) => {
  try {
    const { name } = req.body;
    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Name is required' });
    }
    const result = db.prepare('INSERT INTO team_members (name) VALUES (?)').run(name.trim());
    res.json({ id: result.lastInsertRowid, name: name.trim() });
  } catch (error) {
    if (error.message.includes('UNIQUE constraint')) {
      return res.status(400).json({ error: 'Team member already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/team-members/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM team_members WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Screens Routes
app.get('/api/screens', (req, res) => {
  try {
    const screens = db.prepare('SELECT * FROM screens ORDER BY name').all();
    res.json(screens);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/screens', (req, res) => {
  try {
    const { name } = req.body;
    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Screen name is required' });
    }
    const result = db.prepare('INSERT INTO screens (name) VALUES (?)').run(name.trim());
    res.json({ id: result.lastInsertRowid, name: name.trim() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/screens/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM screens WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Tasks Routes
app.get('/api/tasks', (req, res) => {
  try {
    const { screen_id, assigned_to } = req.query;
    let query = `
      SELECT 
        t.*,
        s.name as screen_name,
        tm.name as assigned_to_name
      FROM tasks t
      LEFT JOIN screens s ON t.screen_id = s.id
      LEFT JOIN team_members tm ON t.assigned_to = tm.id
    `;
    const conditions = [];
    const params = [];
    
    if (screen_id) {
      conditions.push('t.screen_id = ?');
      params.push(screen_id);
    }
    if (assigned_to) {
      conditions.push('t.assigned_to = ?');
      params.push(assigned_to);
    }
    
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    
    query += ' ORDER BY t.last_updated DESC';
    
    const tasks = db.prepare(query).all(...params);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;
    const task = db.prepare(`
      SELECT 
        t.*,
        s.name as screen_name,
        tm.name as assigned_to_name
      FROM tasks t
      LEFT JOIN screens s ON t.screen_id = s.id
      LEFT JOIN team_members tm ON t.assigned_to = tm.id
      WHERE t.id = ?
    `).get(id);
    
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/tasks', (req, res) => {
  try {
    const { title, description, status, screen_id, assigned_to } = req.body;
    if (!title || title.trim() === '') {
      return res.status(400).json({ error: 'Title is required' });
    }
    
    const assignedDate = assigned_to ? new Date().toISOString() : null;
    const taskStatus = status || 'open';
    
    const result = db.prepare(`
      INSERT INTO tasks (title, description, status, screen_id, assigned_to, assigned_date, last_updated)
      VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `).run(title.trim(), description || '', taskStatus, screen_id || null, assigned_to || null, assignedDate);
    
    const newTask = db.prepare(`
      SELECT 
        t.*,
        s.name as screen_name,
        tm.name as assigned_to_name
      FROM tasks t
      LEFT JOIN screens s ON t.screen_id = s.id
      LEFT JOIN team_members tm ON t.assigned_to = tm.id
      WHERE t.id = ?
    `).get(result.lastInsertRowid);
    
    res.json(newTask);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, status, screen_id, assigned_to } = req.body;
    
    // Get current task
    const currentTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    if (!currentTask) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    // Update assigned_date if assigned_to changed
    let assignedDate = currentTask.assigned_date;
    if (assigned_to && assigned_to !== currentTask.assigned_to) {
      assignedDate = new Date().toISOString();
    } else if (!assigned_to) {
      assignedDate = null;
    }
    
    db.prepare(`
      UPDATE tasks 
      SET title = ?, description = ?, status = ?, screen_id = ?, assigned_to = ?, assigned_date = ?, last_updated = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      title || currentTask.title,
      description !== undefined ? description : currentTask.description,
      status || currentTask.status,
      screen_id !== undefined ? screen_id : currentTask.screen_id,
      assigned_to !== undefined ? assigned_to : currentTask.assigned_to,
      assignedDate,
      id
    );
    
    const updatedTask = db.prepare(`
      SELECT 
        t.*,
        s.name as screen_name,
        tm.name as assigned_to_name
      FROM tasks t
      LEFT JOIN screens s ON t.screen_id = s.id
      LEFT JOIN team_members tm ON t.assigned_to = tm.id
      WHERE t.id = ?
    `).get(id);
    
    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get tasks by person
app.get('/api/tasks-by-person', (req, res) => {
  try {
    const tasks = db.prepare(`
      SELECT 
        tm.id as person_id,
        tm.name as person_name,
        t.id as task_id,
        t.title,
        t.description,
        t.status,
        t.screen_id,
        s.name as screen_name,
        t.assigned_date,
        t.last_updated
      FROM team_members tm
      LEFT JOIN tasks t ON tm.id = t.assigned_to
      LEFT JOIN screens s ON t.screen_id = s.id
      WHERE t.id IS NOT NULL
      ORDER BY tm.name, t.last_updated DESC
    `).all();
    
    // Group by person
    const grouped = {};
    tasks.forEach(task => {
      if (!grouped[task.person_id]) {
        grouped[task.person_id] = {
          person_id: task.person_id,
          person_name: task.person_name,
          tasks: []
        };
      }
      grouped[task.person_id].tasks.push({
        id: task.task_id,
        title: task.title,
        description: task.description,
        status: task.status,
        screen_id: task.screen_id,
        screen_name: task.screen_name,
        assigned_date: task.assigned_date,
        last_updated: task.last_updated
      });
    });
    
    res.json(Object.values(grouped));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

