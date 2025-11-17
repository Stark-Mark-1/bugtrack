import { useState, useEffect } from 'react';
import axios from 'axios';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import TeamMembers from './components/TeamMembers';
import Screens from './components/Screens';
import Tasks from './components/Tasks';
import TasksByPerson from './components/TasksByPerson';
import SpaceManagement from './components/SpaceManagement';
import { useTheme } from './components/ThemeProvider';
import Navbar from './components/Navbar';

const API_BASE = '/api';

function App() {
  const { theme, toggleTheme } = useTheme();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [teamMembers, setTeamMembers] = useState([]);
  const [screens, setScreens] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [currentSpace, setCurrentSpace] = useState(null);
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (user) {
      fetchCurrentSpace();
      fetchAllData();
    }
  }, [user]);

  const checkAuth = () => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    setLoading(false);
  };

  const handleAuthSuccess = (userData) => {
    setUser(userData);
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    setShowLogin(false);
    fetchCurrentSpace();
    fetchAllData();
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    setCurrentSpace(null);
    setTeamMembers([]);
    setScreens([]);
    setTasks([]);
  };

  const fetchCurrentSpace = async () => {
    try {
      const response = await axios.get(`${API_BASE}/spaces/current`);
      setCurrentSpace(response.data.space);
    } catch (error) {
      console.error('Error fetching current space:', error);
    }
  };

  const fetchAllData = async () => {
    if (!user) return;
    
    try {
      const [membersRes, screensRes, tasksRes] = await Promise.all([
        axios.get(`${API_BASE}/team-members`),
        axios.get(`${API_BASE}/screens`),
        axios.get(`${API_BASE}/tasks`)
      ]);
      setTeamMembers(membersRes.data);
      setScreens(screensRes.data);
      setTasks(tasksRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      if (error.response?.status === 401) {
        handleLogout();
      }
    }
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    if (token) {
      localStorage.setItem('token', token);
      axios.get(`${API_BASE}/spaces/current`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(() => {
        window.location.href = '/';
      });
    }
  }, []);

  const isDark = theme === 'dark';

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        isDark ? 'bg-black' : 'bg-white'
      }`}>
        <div className="text-center">
          <div className={`animate-spin rounded-full h-12 w-12 border-b-2 mx-auto ${
            isDark ? 'border-red-500' : 'border-red-600'
          }`}></div>
          <p className={`mt-4 font-mono ${
            isDark ? 'text-red-400' : 'text-red-600'
          }`}>Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <Navbar onSignInClick={() => setShowLogin(true)} />
        <LandingPage 
          onAuthSuccess={handleAuthSuccess}
          showLogin={showLogin}
          onCloseLogin={() => setShowLogin(false)}
        />
      </>
    );
  }

  if (!currentSpace) {
    return (
      <div className={`min-h-screen flex items-center justify-center px-4 ${
        isDark ? 'bg-black' : 'bg-white'
      }`}>
        <div className={`max-w-md w-full rounded-2xl shadow-2xl p-8 border-2 text-center ${
          isDark 
            ? 'bg-black/80 border-red-500/50 text-red-400' 
            : 'bg-white border-red-600/50 text-red-600'
        }`}>
          <h2 className={`text-2xl font-bold mb-4 font-mono ${
            isDark ? 'text-red-500' : 'text-red-600'
          }`}>No Active Space</h2>
          <p className={`mb-6 font-mono ${
            isDark ? 'text-red-400' : 'text-red-700'
          }`}>You need to create or join a space to get started.</p>
          <SpaceManagement
            onSpaceChange={fetchCurrentSpace}
            onLogout={handleLogout}
          />
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'tasks', label: 'Tasks', icon: '🐛' },
    { id: 'team', label: 'Team', icon: '👥' },
    { id: 'screens', label: 'Screens', icon: '🖥️' },
    { id: 'assignments', label: 'Assignments', icon: '📋' },
    { id: 'space', label: 'Space', icon: '⚙️' }
  ];

  return (
    <div className={`min-h-screen ${
      isDark ? 'bg-black text-red-400' : 'bg-white text-red-600'
    }`}>
      {/* Header */}
      <header className={`border-b-2 ${
        isDark 
          ? 'bg-black/90 backdrop-blur-sm border-red-500/30' 
          : 'bg-white/90 backdrop-blur-sm border-red-600/30'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <h1 className={`text-2xl font-bold font-mono ${
                isDark ? 'text-red-500' : 'text-red-600'
              }`} style={isDark ? { textShadow: '0 0 10px rgba(220, 38, 38, 0.5)' } : {}}>
                🐛 BugTag
              </h1>
              <span className={`text-sm font-mono ${
                isDark ? 'text-red-400' : 'text-red-700'
              }`}>| {currentSpace.name}</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex space-x-1">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium font-mono transition-all border-2 ${
                      activeTab === tab.id
                        ? isDark
                          ? 'bg-red-600 text-white border-red-500 shadow-[0_0_15px_rgba(220,38,38,0.5)]'
                          : 'bg-red-600 text-white border-red-700'
                        : isDark
                          ? 'text-red-400 border-red-500/30 hover:bg-red-500/10 hover:border-red-500/50'
                          : 'text-red-600 border-red-600/30 hover:bg-red-50 hover:border-red-600/50'
                    }`}
                  >
                    <span className="mr-2">{tab.icon}</span>
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className={`flex items-center gap-3 pl-4 border-l-2 ${
                isDark ? 'border-red-500/30' : 'border-red-600/30'
              }`}>
                <button
                  onClick={toggleTheme}
                  className={`px-3 py-1 text-sm font-mono border-2 rounded transition-all ${
                    isDark
                      ? 'border-red-500/50 text-red-400 hover:bg-red-500/10'
                      : 'border-red-600/50 text-red-600 hover:bg-red-50'
                  }`}
                >
                  {isDark ? '☀️' : '🌙'}
                </button>
                <span className={`text-sm font-mono ${
                  isDark ? 'text-red-400' : 'text-red-700'
                }`}>{user.name}</span>
                <button
                  onClick={handleLogout}
                  className={`px-3 py-1 text-sm font-mono transition-all border-2 rounded ${
                    isDark
                      ? 'border-red-500/50 text-red-400 hover:bg-red-500/10'
                      : 'border-red-600/50 text-red-600 hover:bg-red-50'
                  }`}
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <Dashboard
            teamMembers={teamMembers}
            screens={screens}
            tasks={tasks}
            onRefresh={fetchAllData}
          />
        )}
        {activeTab === 'tasks' && (
          <Tasks
            tasks={tasks}
            screens={screens}
            teamMembers={teamMembers}
            onRefresh={fetchAllData}
          />
        )}
        {activeTab === 'team' && (
          <TeamMembers
            teamMembers={teamMembers}
            onRefresh={fetchAllData}
            currentSpace={currentSpace}
          />
        )}
        {activeTab === 'screens' && (
          <Screens
            screens={screens}
            onRefresh={fetchAllData}
          />
        )}
        {activeTab === 'assignments' && (
          <TasksByPerson
            teamMembers={teamMembers}
            onRefresh={fetchAllData}
          />
        )}
        {activeTab === 'space' && (
          <SpaceManagement
            currentSpace={currentSpace}
            onSpaceChange={fetchCurrentSpace}
            onLogout={handleLogout}
          />
        )}
      </main>
    </div>
  );
}

export default App;
