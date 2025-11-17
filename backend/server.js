import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';
import session from 'express-session';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || '';

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-session-secret',
  resave: false,
  saveUninitialized: false
}));
app.use(passport.initialize());
app.use(passport.session());

// Initialize database
const db = new Database(join(__dirname, 'bugtag.db'));

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    password_hash TEXT,
    google_id TEXT UNIQUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS spaces (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    created_by INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS space_members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    space_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    role TEXT NOT NULL DEFAULT 'member',
    joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (space_id) REFERENCES spaces(id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    UNIQUE(space_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS invites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    token TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL,
    space_id INTEGER NOT NULL,
    created_by INTEGER NOT NULL,
    used BOOLEAN DEFAULT 0,
    expires_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (space_id) REFERENCES spaces(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS team_members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    space_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (space_id) REFERENCES spaces(id)
  );

  CREATE TABLE IF NOT EXISTS screens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    space_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (space_id) REFERENCES spaces(id)
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'open',
    screen_id INTEGER,
    assigned_to INTEGER,
    space_id INTEGER NOT NULL,
    assigned_date DATETIME,
    last_updated DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (screen_id) REFERENCES screens(id),
    FOREIGN KEY (assigned_to) REFERENCES team_members(id),
    FOREIGN KEY (space_id) REFERENCES spaces(id)
  );
`);

// Passport Google OAuth Strategy
if (GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET) {
  passport.use(new GoogleStrategy({
    clientID: GOOGLE_CLIENT_ID,
    clientSecret: GOOGLE_CLIENT_SECRET,
    callbackURL: "/auth/google/callback"
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      let user = db.prepare('SELECT * FROM users WHERE google_id = ?').get(profile.id);
      
      if (!user) {
        // Check if user exists with this email
        user = db.prepare('SELECT * FROM users WHERE email = ?').get(profile.emails[0].value);
        
        if (user) {
          // Update existing user with Google ID
          db.prepare('UPDATE users SET google_id = ? WHERE id = ?').run(profile.id, user.id);
          user.google_id = profile.id;
        } else {
          // Create new user
          const result = db.prepare('INSERT INTO users (email, name, google_id) VALUES (?, ?, ?)').run(
            profile.emails[0].value,
            profile.displayName,
            profile.id
          );
          user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
        }
      }
      
      return done(null, user);
    } catch (error) {
      return done(error, null);
    }
  }));

  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  passport.deserializeUser((id, done) => {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    done(null, user);
  });
}

// JWT Authentication Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Helper to get user's space
const getUserSpace = (userId) => {
  const spaceMember = db.prepare(`
    SELECT space_id FROM space_members WHERE user_id = ? LIMIT 1
  `).get(userId);
  return spaceMember ? spaceMember.space_id : null;
};

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name are required' });
    }

    // Check if user exists
    const existingUser = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const result = db.prepare('INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?)').run(
      email,
      name,
      passwordHash
    );

    const user = db.prepare('SELECT id, email, name FROM users WHERE id = ?').get(result.lastInsertRowid);
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({ user, token });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Combined register and create space endpoint
app.post('/api/auth/register-and-create-space', async (req, res) => {
  try {
    const { email, password, name, space_name } = req.body;
    
    if (!email || !password || !name || !space_name) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if user exists
    const existingUser = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const userResult = db.prepare('INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?)').run(
      email,
      name,
      passwordHash
    );

    const user = db.prepare('SELECT id, email, name FROM users WHERE id = ?').get(userResult.lastInsertRowid);
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    // Create space
    const spaceResult = db.prepare('INSERT INTO spaces (name, created_by) VALUES (?, ?)').run(
      space_name.trim(),
      user.id
    );

    // Add creator as admin
    db.prepare('INSERT INTO space_members (space_id, user_id, role) VALUES (?, ?, ?)').run(
      spaceResult.lastInsertRowid,
      user.id,
      'admin'
    );

    const space = db.prepare('SELECT * FROM spaces WHERE id = ?').get(spaceResult.lastInsertRowid);

    res.json({ user, token, space });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (!user.password_hash) {
      return res.status(401).json({ error: 'Please sign in with Google or set a password' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ 
      user: { id: user.id, email: user.email, name: user.name },
      token 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Google OAuth Routes
app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: 'http://localhost:3000/login?error=google_failed' }),
  (req, res) => {
    const token = jwt.sign({ id: req.user.id, email: req.user.email }, JWT_SECRET, { expiresIn: '7d' });
    res.redirect(`http://localhost:3000/auth/callback?token=${token}`);
  }
);

// Space Routes
app.post('/api/spaces', authenticateToken, (req, res) => {
  try {
    const { name } = req.body;
    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Space name is required' });
    }

    // Create space
    const spaceResult = db.prepare('INSERT INTO spaces (name, created_by) VALUES (?, ?)').run(
      name.trim(),
      req.user.id
    );

    // Add creator as admin
    db.prepare('INSERT INTO space_members (space_id, user_id, role) VALUES (?, ?, ?)').run(
      spaceResult.lastInsertRowid,
      req.user.id,
      'admin'
    );

    const space = db.prepare('SELECT * FROM spaces WHERE id = ?').get(spaceResult.lastInsertRowid);
    res.json(space);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/spaces', authenticateToken, (req, res) => {
  try {
    const spaces = db.prepare(`
      SELECT s.* FROM spaces s
      INNER JOIN space_members sm ON s.id = sm.space_id
      WHERE sm.user_id = ?
      ORDER BY s.name
    `).all(req.user.id);
    res.json(spaces);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/spaces/current', authenticateToken, (req, res) => {
  try {
    const spaceId = getUserSpace(req.user.id);
    if (!spaceId) {
      return res.json({ space: null });
    }
    const space = db.prepare('SELECT * FROM spaces WHERE id = ?').get(spaceId);
    res.json({ space });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Invite Routes
app.post('/api/invites', authenticateToken, (req, res) => {
  try {
    const { email, space_id } = req.body;
    
    if (!email || !space_id) {
      return res.status(400).json({ error: 'Email and space_id are required' });
    }

    // Check if user is admin of the space
    const member = db.prepare(`
      SELECT role FROM space_members WHERE space_id = ? AND user_id = ?
    `).get(space_id, req.user.id);

    if (!member || member.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can create invites' });
    }

    // Generate token immediately
    const token = uuidv4();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiry

    db.prepare(`
      INSERT INTO invites (token, email, space_id, created_by, expires_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(token, email, space_id, req.user.id, expiresAt.toISOString());

    res.json({ token, email, expires_at: expiresAt.toISOString() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/invites/join', authenticateToken, (req, res) => {
  try {
    const { token } = req.body;
    
    if (!token) {
      return res.status(400).json({ error: 'Token is required' });
    }

    // Find invite
    const invite = db.prepare('SELECT * FROM invites WHERE token = ?').get(token);
    
    if (!invite) {
      return res.status(404).json({ error: 'Invalid invite token' });
    }

    if (invite.used) {
      return res.status(400).json({ error: 'This invite has already been used' });
    }

    if (new Date(invite.expires_at) < new Date()) {
      return res.status(400).json({ error: 'This invite has expired' });
    }

    // Check email match
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    if (user.email.toLowerCase() !== invite.email.toLowerCase()) {
      return res.status(403).json({ error: 'This invite is for a different email address' });
    }

    // Check if already a member
    const existingMember = db.prepare(`
      SELECT * FROM space_members WHERE space_id = ? AND user_id = ?
    `).get(invite.space_id, req.user.id);

    if (existingMember) {
      return res.status(400).json({ error: 'You are already a member of this space' });
    }

    // Add user to space
    db.prepare('INSERT INTO space_members (space_id, user_id, role) VALUES (?, ?, ?)').run(
      invite.space_id,
      req.user.id,
      'member'
    );

    // Mark invite as used
    db.prepare('UPDATE invites SET used = 1 WHERE id = ?').run(invite.id);

    const space = db.prepare('SELECT * FROM spaces WHERE id = ?').get(invite.space_id);
    res.json({ space, message: 'Successfully joined space' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Team Members Routes - Now using invite system
app.get('/api/team-members', authenticateToken, (req, res) => {
  try {
    const spaceId = getUserSpace(req.user.id);
    if (!spaceId) {
      return res.json([]);
    }
    // Return space members instead of team_members table
    const members = db.prepare(`
      SELECT u.id, u.name, u.email, sm.role, sm.joined_at as created_at
      FROM space_members sm
      INNER JOIN users u ON sm.user_id = u.id
      WHERE sm.space_id = ?
      ORDER BY u.name
    `).all(spaceId);
    res.json(members);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create invite for team member (same as space member)
app.post('/api/team-members', authenticateToken, (req, res) => {
  try {
    const spaceId = getUserSpace(req.user.id);
    if (!spaceId) {
      return res.status(400).json({ error: 'No active space' });
    }
    
    // Check if user is admin
    const member = db.prepare(`
      SELECT role FROM space_members WHERE space_id = ? AND user_id = ?
    `).get(spaceId, req.user.id);

    if (!member || member.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can invite team members' });
    }

    const { email } = req.body;
    if (!email || email.trim() === '') {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Generate token immediately
    const token = uuidv4();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    db.prepare(`
      INSERT INTO invites (token, email, space_id, created_by, expires_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(token, email.trim(), spaceId, req.user.id, expiresAt.toISOString());

    res.json({ token, email: email.trim(), expires_at: expiresAt.toISOString() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/team-members/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const spaceId = getUserSpace(req.user.id);
    if (!spaceId) {
      return res.status(400).json({ error: 'No active space' });
    }
    
    // Check if user is admin
    const member = db.prepare(`
      SELECT role FROM space_members WHERE space_id = ? AND user_id = ?
    `).get(spaceId, req.user.id);

    if (!member || member.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can remove team members' });
    }

    // Remove from space
    db.prepare('DELETE FROM space_members WHERE user_id = ? AND space_id = ?').run(id, spaceId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Screens Routes (space-scoped)
app.get('/api/screens', authenticateToken, (req, res) => {
  try {
    const spaceId = getUserSpace(req.user.id);
    if (!spaceId) {
      return res.json([]);
    }
    const screens = db.prepare('SELECT * FROM screens WHERE space_id = ? ORDER BY name').all(spaceId);
    res.json(screens);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/screens', authenticateToken, (req, res) => {
  try {
    const spaceId = getUserSpace(req.user.id);
    if (!spaceId) {
      return res.status(400).json({ error: 'No active space' });
    }
    const { name } = req.body;
    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Screen name is required' });
    }
    const result = db.prepare('INSERT INTO screens (name, space_id) VALUES (?, ?)').run(name.trim(), spaceId);
    res.json({ id: result.lastInsertRowid, name: name.trim() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/screens/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const spaceId = getUserSpace(req.user.id);
    if (!spaceId) {
      return res.status(400).json({ error: 'No active space' });
    }
    db.prepare('DELETE FROM screens WHERE id = ? AND space_id = ?').run(id, spaceId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Tasks Routes (space-scoped)
app.get('/api/tasks', authenticateToken, (req, res) => {
  try {
    const spaceId = getUserSpace(req.user.id);
    if (!spaceId) {
      return res.json([]);
    }
    const { screen_id, assigned_to } = req.query;
    let query = `
      SELECT 
        t.*,
        s.name as screen_name,
        u.name as assigned_to_name
      FROM tasks t
      LEFT JOIN screens s ON t.screen_id = s.id
      LEFT JOIN space_members sm ON t.assigned_to = sm.user_id AND sm.space_id = t.space_id
      LEFT JOIN users u ON sm.user_id = u.id
      WHERE t.space_id = ?
    `;
    const conditions = [];
    const params = [spaceId];
    
    if (screen_id) {
      conditions.push('t.screen_id = ?');
      params.push(screen_id);
    }
    if (assigned_to) {
      conditions.push('t.assigned_to = ?');
      params.push(assigned_to);
    }
    
    if (conditions.length > 0) {
      query += ' AND ' + conditions.join(' AND ');
    }
    
    query += ' ORDER BY t.last_updated DESC';
    
    const tasks = db.prepare(query).all(...params);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/tasks', authenticateToken, (req, res) => {
  try {
    const spaceId = getUserSpace(req.user.id);
    if (!spaceId) {
      return res.status(400).json({ error: 'No active space' });
    }
    const { title, description, status, screen_id, assigned_to } = req.body;
    if (!title || title.trim() === '') {
      return res.status(400).json({ error: 'Title is required' });
    }
    
    const assignedDate = assigned_to ? new Date().toISOString() : null;
    const taskStatus = status || 'open';
    
    const result = db.prepare(`
      INSERT INTO tasks (title, description, status, screen_id, assigned_to, space_id, assigned_date, last_updated)
      VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `).run(title.trim(), description || '', taskStatus, screen_id || null, assigned_to || null, spaceId, assignedDate);
    
    const newTask = db.prepare(`
      SELECT 
        t.*,
        s.name as screen_name,
        u.name as assigned_to_name
      FROM tasks t
      LEFT JOIN screens s ON t.screen_id = s.id
      LEFT JOIN space_members sm ON t.assigned_to = sm.user_id AND sm.space_id = t.space_id
      LEFT JOIN users u ON sm.user_id = u.id
      WHERE t.id = ?
    `).get(result.lastInsertRowid);
    
    res.json(newTask);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/tasks/:id', authenticateToken, (req, res) => {
  try {
    const spaceId = getUserSpace(req.user.id);
    if (!spaceId) {
      return res.status(400).json({ error: 'No active space' });
    }
    const { id } = req.params;
    const { title, description, status, screen_id, assigned_to } = req.body;
    
    const currentTask = db.prepare('SELECT * FROM tasks WHERE id = ? AND space_id = ?').get(id, spaceId);
    if (!currentTask) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    let assignedDate = currentTask.assigned_date;
    if (assigned_to && assigned_to !== currentTask.assigned_to) {
      assignedDate = new Date().toISOString();
    } else if (!assigned_to) {
      assignedDate = null;
    }
    
    db.prepare(`
      UPDATE tasks 
      SET title = ?, description = ?, status = ?, screen_id = ?, assigned_to = ?, assigned_date = ?, last_updated = CURRENT_TIMESTAMP
      WHERE id = ? AND space_id = ?
    `).run(
      title || currentTask.title,
      description !== undefined ? description : currentTask.description,
      status || currentTask.status,
      screen_id !== undefined ? screen_id : currentTask.screen_id,
      assigned_to !== undefined ? assigned_to : currentTask.assigned_to,
      assignedDate,
      id,
      spaceId
    );
    
    const updatedTask = db.prepare(`
      SELECT 
        t.*,
        s.name as screen_name,
        u.name as assigned_to_name
      FROM tasks t
      LEFT JOIN screens s ON t.screen_id = s.id
      LEFT JOIN space_members sm ON t.assigned_to = sm.user_id AND sm.space_id = t.space_id
      LEFT JOIN users u ON sm.user_id = u.id
      WHERE t.id = ?
    `).get(id);
    
    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/tasks/:id', authenticateToken, (req, res) => {
  try {
    const spaceId = getUserSpace(req.user.id);
    if (!spaceId) {
      return res.status(400).json({ error: 'No active space' });
    }
    const { id } = req.params;
    db.prepare('DELETE FROM tasks WHERE id = ? AND space_id = ?').run(id, spaceId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/tasks-by-person', authenticateToken, (req, res) => {
  try {
    const spaceId = getUserSpace(req.user.id);
    if (!spaceId) {
      return res.json([]);
    }
    const tasks = db.prepare(`
      SELECT 
        u.id as person_id,
        u.name as person_name,
        t.id as task_id,
        t.title,
        t.description,
        t.status,
        t.screen_id,
        s.name as screen_name,
        t.assigned_date,
        t.last_updated
      FROM space_members sm
      INNER JOIN users u ON sm.user_id = u.id
      LEFT JOIN tasks t ON u.id = t.assigned_to AND t.space_id = sm.space_id
      LEFT JOIN screens s ON t.screen_id = s.id
      WHERE sm.space_id = ? AND t.id IS NOT NULL
      ORDER BY u.name, t.last_updated DESC
    `).all(spaceId);
    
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
  console.log(`BugTag server running on http://localhost:${PORT}`);
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
    console.log('⚠️  Google OAuth not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env file');
  }
});
