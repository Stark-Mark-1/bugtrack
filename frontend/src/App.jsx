import { useState, useEffect } from 'react';
import axios from 'axios';
import Dashboard from './components/Dashboard';
import TeamMembers from './components/TeamMembers';
import Screens from './components/Screens';
import Tasks from './components/Tasks';
import TasksByPerson from './components/TasksByPerson';

const API_BASE = '/api';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [teamMembers, setTeamMembers] = useState([]);
  const [screens, setScreens] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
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
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'tasks', label: 'Tasks', icon: '🐛' },
    { id: 'team', label: 'Team Members', icon: '👥' },
    { id: 'screens', label: 'Screens', icon: '🖥️' },
    { id: 'assignments', label: 'Assignments', icon: '📋' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-gray-900">🐛 Bug Tracker</h1>
            <div className="flex space-x-1">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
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
      </main>
    </div>
  );
}

export default App;

