# BugTag

Track bugs for free. A modern bug tracking tool with Google OAuth and email/password authentication, space-based organization, and invite system.

## Features

- 🔐 **Authentication**: Google OAuth + Email/Password login
- 🏢 **Spaces**: Create and manage separate workspaces
- 🔗 **Invite System**: Generate one-time tokens to invite team members
- 👥 **Team member management**
- 🖥️ **Screen/Project management**
- 🐛 **Task/Bug tracking** with status updates
- 📋 **Task assignment** to team members
- 📊 **Dashboard** with overview statistics
- 📅 **Automatic date tracking** (assigned date, last updated)
- 🎨 **Clean, modern UI**

## Tech Stack

- **Backend**: Node.js + Express + SQLite
- **Frontend**: React + Vite + Tailwind CSS
- **Database**: SQLite (better-sqlite3)
- **Authentication**: Passport.js (Google OAuth) + JWT + bcrypt

## Prerequisites

Before you begin, make sure you have the following installed on your system:

- **Node.js** (version 16 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js) - Verify by running `npm --version` in your terminal

To check if you have Node.js installed, open your terminal and run:
```bash
node --version
npm --version
```

If these commands return version numbers, you're good to go! If not, install Node.js from the link above.

### Google OAuth Setup (Optional but Recommended)

To enable Google OAuth login:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select an existing one)
3. Enable the **Google+ API** (or Google Identity Services)
4. Go to **Credentials** → **Create Credentials** → **OAuth 2.0 Client ID**
5. Choose **Web application**
6. Add authorized redirect URI: `http://localhost:3001/auth/google/callback`
7. Copy the **Client ID** and **Client Secret**
8. Add them to your `.env` file (see setup instructions below)

## Local Setup Guide

Follow these steps to run the project locally on your machine.

### Step 1: Navigate to Project Directory

Open your terminal and navigate to the project root directory:
```bash
cd /path/to/bugtrack
```

Or if you're already in the project directory, you can skip this step.

### Step 2: Set Up Backend

1. **Navigate to the backend folder:**
   ```bash
   cd backend
   ```

2. **Create environment file:**
   ```bash
   cp env.example .env
   ```
   
   Then edit `.env` and add your configuration:
   ```env
   GOOGLE_CLIENT_ID=your_google_client_id_here
   GOOGLE_CLIENT_SECRET=your_google_client_secret_here
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   SESSION_SECRET=your-session-secret-here
   ```
   
   > 💡 **Note**: Google OAuth is optional. If you don't set it up, users can still use email/password authentication.

3. **Install backend dependencies:**
   ```bash
   npm install
   ```
   
   This will install all required packages (Express, SQLite, Passport, etc.). This may take a minute or two.

4. **Start the backend server:**
   ```bash
   npm start
   ```
   
   You should see a message like:
   ```
   BugTag server running on http://localhost:3001
   ```
   
   If Google OAuth is not configured, you'll see a warning (this is fine if you're only using email/password).
   
   **Keep this terminal window open** - the backend server needs to keep running.

   > 💡 **Tip**: If port 3001 is already in use, you'll get an error. You can either:
   > - Close the application using port 3001, or
   > - Change the port in `backend/server.js` (line 11)

### Step 3: Set Up Frontend (New Terminal Window)

Open a **new terminal window** (keep the backend terminal running) and:

1. **Navigate to the frontend folder:**
   ```bash
   cd /path/to/bugtrack/frontend
   ```
   
   (Or if you're in the project root: `cd frontend`)

2. **Create environment file (if using Google OAuth):**
   ```bash
   # Create .env file
   echo "VITE_GOOGLE_CLIENT_ID=your_google_client_id_here" > .env
   ```
   
   Replace `your_google_client_id_here` with your actual Google Client ID (same one from backend `.env`).
   
   > 💡 **Note**: This is optional. If you don't set it up, Google OAuth button won't work, but email/password will still work.

3. **Install frontend dependencies:**
   ```bash
   npm install
   ```
   
   This will install React, Vite, Tailwind CSS, and other frontend packages. This may take a few minutes.

4. **Start the frontend development server:**
   ```bash
   npm run dev
   ```
   
   You should see output like:
   ```
   VITE v5.x.x  ready in xxx ms
   
   ➜  Local:   http://localhost:3000/
   ➜  Network: use --host to expose
   ```

### Step 4: Open the Application

1. Open your web browser (Chrome, Firefox, Safari, etc.)
2. Navigate to: **http://localhost:3000**
3. You should see the Bug Tracker dashboard!

## Quick Start Guide

Once the application is running:

1. **Sign Up/Login**: 
   - Use email/password to create an account, or
   - Click "Sign in with Google" (if configured)
   
2. **Create or Join a Space**:
   - **Create Space**: Enter a name for your workspace
   - **Join Space**: Enter an invite token provided by your team admin
   
3. **Add Team Members**: Click on the "Team Members" tab and add your team members
4. **Add Screens**: Click on the "Screens" tab and create screens/projects (e.g., "Homepage", "Login Page", etc.)
5. **Create Tasks**: Go to the "Tasks" tab or use the Dashboard to add your first bug/task
6. **Assign Tasks**: When creating a task, select a team member to assign it to
7. **Update Status**: Click on the status dropdown in any task to update its progress
8. **View Assignments**: Check the "Assignments" tab to see all tasks grouped by person
9. **Invite Team Members**: Go to the "Space" tab, enter an email, and generate an invite token to share

## How Invites Work

1. **Admin creates invite**: Go to Space tab → Create Invite → Enter team member's email
2. **System generates token**: A unique one-time-use token is created
3. **Share token**: Admin shares the token with the team member
4. **Team member joins**: 
   - Team member signs up/logs in
   - Clicks "Join Space" on landing page
   - Enters the token
   - System validates: email matches, token not used, not expired
   - Team member is added to the space

## Troubleshooting

### Backend won't start

- **Error: "Port 3001 already in use"**
  - Another application is using port 3001
  - Solution: Close that application or change the port in `backend/server.js`

- **Error: "Cannot find module"**
  - Dependencies aren't installed
  - Solution: Run `npm install` in the `backend` directory

- **Error: "better-sqlite3" installation fails**
  - This usually happens on Windows or if build tools are missing
  - Solution: Install build tools:
    - **Windows**: Install [Visual Studio Build Tools](https://visualstudio.microsoft.com/downloads/)
    - **macOS**: Run `xcode-select --install`
    - **Linux**: Install `build-essential`: `sudo apt-get install build-essential`

### Frontend won't start

- **Error: "Port 3000 already in use"**
  - Another application is using port 3000
  - Solution: Close that application or Vite will automatically use the next available port

- **Error: "Cannot find module"**
  - Dependencies aren't installed
  - Solution: Run `npm install` in the `frontend` directory

### Application loads but shows errors

- **"Network Error" or "Failed to fetch"**
  - Backend server is not running
  - Solution: Make sure the backend is running on port 3001 (check the backend terminal)

- **Blank page or React errors**
  - Check the browser console (F12) for error messages
  - Make sure both servers are running
  - Try refreshing the page

### Database issues

- **Data not persisting**
  - The SQLite database file (`bugtrack.db`) should be in the `backend` directory
  - If it's missing, restart the backend server - it will create a new database automatically

## Running in Development Mode

- **Backend**: The server runs in standard mode. For auto-restart on file changes, you can use `npm run dev` (if available) or install `nodemon` globally: `npm install -g nodemon` and run `nodemon server.js`
- **Frontend**: Vite automatically reloads when you make changes to frontend files - no need to restart!

## Stopping the Servers

To stop the servers:
- Press `Ctrl + C` in each terminal window where a server is running
- Or simply close the terminal windows

## Usage

1. Start both the backend and frontend servers (as described above)
2. Open your browser to `http://localhost:3000`
3. Start by adding team members and screens
4. Create tasks and assign them to team members
5. Update task statuses as work progresses
6. View assignments by person in the Assignments tab

## API Endpoints

### Team Members
- `GET /api/team-members` - Get all team members
- `POST /api/team-members` - Add a new team member
- `DELETE /api/team-members/:id` - Delete a team member

### Screens
- `GET /api/screens` - Get all screens
- `POST /api/screens` - Add a new screen
- `DELETE /api/screens/:id` - Delete a screen

### Tasks
- `GET /api/tasks` - Get all tasks (supports `?screen_id=` and `?assigned_to=` query params)
- `GET /api/tasks/:id` - Get a specific task
- `POST /api/tasks` - Create a new task
- `PUT /api/tasks/:id` - Update a task
- `DELETE /api/tasks/:id` - Delete a task
- `GET /api/tasks-by-person` - Get tasks grouped by assigned person

## Task Statuses

- `open` - Newly created task
- `in_progress` - Task is being worked on
- `resolved` - Task has been fixed/completed
- `closed` - Task is closed

## Database

The SQLite database (`bugtrack.db`) is automatically created in the backend directory when you first run the server. All data is stored locally.

