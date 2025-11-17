import { useState } from 'react';
import axios from 'axios';
import { useTheme } from './ThemeProvider';

const API_BASE = '/api';

export default function Dashboard({ teamMembers, screens, tasks, onRefresh }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    status: 'open',
    screen_id: '',
    assigned_to: ''
  });

  const handleAddTask = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE}/tasks`, newTask);
      setNewTask({ title: '', description: '', status: 'open', screen_id: '', assigned_to: '' });
      setShowAddTask(false);
      onRefresh();
    } catch (error) {
      console.error('Error adding task:', error);
      alert('Error adding task');
    }
  };

  const statusCounts = {
    open: tasks.filter(t => t.status === 'open').length,
    in_progress: tasks.filter(t => t.status === 'in_progress').length,
    resolved: tasks.filter(t => t.status === 'resolved').length,
    closed: tasks.filter(t => t.status === 'closed').length
  };

  const recentTasks = tasks.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className={`text-3xl font-bold font-mono ${
          isDark ? 'text-red-500' : 'text-red-600'
        }`} style={isDark ? { textShadow: '0 0 10px rgba(220, 38, 38, 0.5)' } : {}}>
          Dashboard
        </h2>
        <button
          onClick={() => setShowAddTask(!showAddTask)}
          className={`px-4 py-2 rounded-lg font-mono border-2 transition-all ${
            isDark
              ? 'bg-red-600 text-white border-red-500 hover:bg-red-700 hover:shadow-[0_0_15px_rgba(220,38,38,0.5)]'
              : 'bg-red-600 text-white border-red-700 hover:bg-red-700'
          }`}
        >
          {showAddTask ? 'Cancel' : '+ Add Task'}
        </button>
      </div>

      {showAddTask && (
        <div className={`rounded-lg border-2 p-6 ${
          isDark 
            ? 'bg-black/50 border-red-500/50' 
            : 'bg-white border-red-600/50'
        }`}>
          <h3 className={`text-xl font-semibold mb-4 font-mono ${
            isDark ? 'text-red-400' : 'text-red-600'
          }`}>Add New Task</h3>
          <form onSubmit={handleAddTask} className="space-y-4">
            <div>
              <label className={`block text-sm font-medium mb-1 font-mono ${
                isDark ? 'text-red-400' : 'text-red-700'
              }`}>Title *</label>
              <input
                type="text"
                required
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                className={`w-full px-3 py-2 rounded-lg border-2 font-mono ${
                  isDark
                    ? 'bg-black border-red-500/50 text-red-400 focus:border-red-500 focus:ring-red-500/50'
                    : 'bg-white border-red-600/50 text-gray-900 focus:border-red-600 focus:ring-red-600/50'
                } focus:ring-2 focus:outline-none`}
                placeholder="Enter task title"
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-1 font-mono ${
                isDark ? 'text-red-400' : 'text-red-700'
              }`}>Description</label>
              <textarea
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                className={`w-full px-3 py-2 rounded-lg border-2 font-mono ${
                  isDark
                    ? 'bg-black border-red-500/50 text-red-400 focus:border-red-500 focus:ring-red-500/50'
                    : 'bg-white border-red-600/50 text-gray-900 focus:border-red-600 focus:ring-red-600/50'
                } focus:ring-2 focus:outline-none`}
                rows="3"
                placeholder="Enter task description"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={`block text-sm font-medium mb-1 font-mono ${
                  isDark ? 'text-red-400' : 'text-red-700'
                }`}>Screen</label>
                <select
                  value={newTask.screen_id}
                  onChange={(e) => setNewTask({ ...newTask, screen_id: e.target.value })}
                  className={`w-full px-3 py-2 rounded-lg border-2 font-mono ${
                    isDark
                      ? 'bg-black border-red-500/50 text-red-400 focus:border-red-500 focus:ring-red-500/50'
                      : 'bg-white border-red-600/50 text-gray-900 focus:border-red-600 focus:ring-red-600/50'
                  } focus:ring-2 focus:outline-none`}
                >
                  <option value="">Select a screen</option>
                  {screens.map(screen => (
                    <option key={screen.id} value={screen.id}>{screen.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={`block text-sm font-medium mb-1 font-mono ${
                  isDark ? 'text-red-400' : 'text-red-700'
                }`}>Assign To</label>
                <select
                  value={newTask.assigned_to}
                  onChange={(e) => setNewTask({ ...newTask, assigned_to: e.target.value })}
                  className={`w-full px-3 py-2 rounded-lg border-2 font-mono ${
                    isDark
                      ? 'bg-black border-red-500/50 text-red-400 focus:border-red-500 focus:ring-red-500/50'
                      : 'bg-white border-red-600/50 text-gray-900 focus:border-red-600 focus:ring-red-600/50'
                  } focus:ring-2 focus:outline-none`}
                >
                  <option value="">Unassigned</option>
                  {teamMembers.map(member => (
                    <option key={member.id} value={member.id}>{member.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="submit"
              className={`w-full px-4 py-2 rounded-lg font-mono border-2 transition-all ${
                isDark
                  ? 'bg-red-600 text-white border-red-500 hover:bg-red-700 hover:shadow-[0_0_15px_rgba(220,38,38,0.5)]'
                  : 'bg-red-600 text-white border-red-700 hover:bg-red-700'
              }`}
            >
              Add Task
            </button>
          </form>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className={`rounded-lg border-2 p-6 ${
          isDark 
            ? 'bg-black/50 border-red-500/50' 
            : 'bg-white border-red-600/50'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm font-mono ${
                isDark ? 'text-red-400' : 'text-red-700'
              }`}>Total Tasks</p>
              <p className={`text-3xl font-bold font-mono ${
                isDark ? 'text-red-500' : 'text-red-600'
              }`}>{tasks.length}</p>
            </div>
            <div className="text-4xl">📋</div>
          </div>
        </div>
        <div className={`rounded-lg border-2 p-6 ${
          isDark 
            ? 'bg-black/50 border-red-500/50' 
            : 'bg-white border-red-600/50'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm font-mono ${
                isDark ? 'text-red-400' : 'text-red-700'
              }`}>Open</p>
              <p className={`text-3xl font-bold font-mono ${
                isDark ? 'text-red-500' : 'text-red-600'
              }`}>{statusCounts.open}</p>
            </div>
            <div className="text-4xl">🔵</div>
          </div>
        </div>
        <div className={`rounded-lg border-2 p-6 ${
          isDark 
            ? 'bg-black/50 border-red-500/50' 
            : 'bg-white border-red-600/50'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm font-mono ${
                isDark ? 'text-red-400' : 'text-red-700'
              }`}>In Progress</p>
              <p className={`text-3xl font-bold font-mono ${
                isDark ? 'text-red-500' : 'text-red-600'
              }`}>{statusCounts.in_progress}</p>
            </div>
            <div className="text-4xl">🟡</div>
          </div>
        </div>
        <div className={`rounded-lg border-2 p-6 ${
          isDark 
            ? 'bg-black/50 border-red-500/50' 
            : 'bg-white border-red-600/50'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm font-mono ${
                isDark ? 'text-red-400' : 'text-red-700'
              }`}>Resolved</p>
              <p className={`text-3xl font-bold font-mono ${
                isDark ? 'text-red-500' : 'text-red-600'
              }`}>{statusCounts.resolved}</p>
            </div>
            <div className="text-4xl">✅</div>
          </div>
        </div>
      </div>

      {/* Recent Tasks */}
      <div className={`rounded-lg border-2 ${
        isDark 
          ? 'bg-black/50 border-red-500/50' 
          : 'bg-white border-red-600/50'
      }`}>
        <div className={`p-6 border-b-2 ${
          isDark ? 'border-red-500/30' : 'border-red-600/30'
        }`}>
          <h3 className={`text-xl font-semibold font-mono ${
            isDark ? 'text-red-400' : 'text-red-600'
          }`}>Recent Tasks</h3>
        </div>
        <div className="p-6">
          {recentTasks.length === 0 ? (
            <p className={`text-center py-8 font-mono ${
              isDark ? 'text-red-400' : 'text-red-600'
            }`}>No tasks yet. Add your first task above!</p>
          ) : (
            <div className="space-y-4">
              {recentTasks.map(task => (
                <div key={task.id} className={`border-2 rounded-lg p-4 transition-all ${
                  isDark
                    ? 'border-red-500/30 bg-black/30 hover:bg-red-500/10'
                    : 'border-red-600/30 bg-white hover:bg-red-50'
                }`}>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className={`font-semibold font-mono ${
                        isDark ? 'text-red-400' : 'text-red-600'
                      }`}>{task.title}</h4>
                      {task.description && (
                        <p className={`text-sm mt-1 font-mono ${
                          isDark ? 'text-red-500/70' : 'text-red-700/70'
                        }`}>{task.description}</p>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-sm font-mono">
                        {task.screen_name && (
                          <span className={isDark ? 'text-red-500/70' : 'text-red-700/70'}>
                            🖥️ {task.screen_name}
                          </span>
                        )}
                        {task.assigned_to_name && (
                          <span className={isDark ? 'text-red-500/70' : 'text-red-700/70'}>
                            👤 {task.assigned_to_name}
                          </span>
                        )}
                        <span className={`px-2 py-1 rounded text-xs font-medium border ${
                          task.status === 'open' 
                            ? isDark 
                              ? 'bg-red-900/30 text-red-400 border-red-500/50'
                              : 'bg-red-100 text-red-800 border-red-300'
                            : task.status === 'in_progress'
                            ? isDark
                              ? 'bg-yellow-900/30 text-yellow-400 border-yellow-500/50'
                              : 'bg-yellow-100 text-yellow-800 border-yellow-300'
                            : task.status === 'resolved'
                            ? isDark
                              ? 'bg-green-900/30 text-green-400 border-green-500/50'
                              : 'bg-green-100 text-green-800 border-green-300'
                            : isDark
                              ? 'bg-gray-900/30 text-gray-400 border-gray-500/50'
                              : 'bg-gray-100 text-gray-800 border-gray-300'
                        }`}>
                          {task.status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className={`rounded-lg border-2 p-6 ${
          isDark 
            ? 'bg-black/50 border-red-500/50' 
            : 'bg-white border-red-600/50'
        }`}>
          <h3 className={`text-lg font-semibold mb-4 font-mono ${
            isDark ? 'text-red-400' : 'text-red-600'
          }`}>Team Members</h3>
          <p className={`text-3xl font-bold font-mono ${
            isDark ? 'text-red-500' : 'text-red-600'
          }`}>{teamMembers.length}</p>
          <p className={`text-sm mt-2 font-mono ${
            isDark ? 'text-red-500/70' : 'text-red-700/70'
          }`}>Active team members</p>
        </div>
        <div className={`rounded-lg border-2 p-6 ${
          isDark 
            ? 'bg-black/50 border-red-500/50' 
            : 'bg-white border-red-600/50'
        }`}>
          <h3 className={`text-lg font-semibold mb-4 font-mono ${
            isDark ? 'text-red-400' : 'text-red-600'
          }`}>Screens</h3>
          <p className={`text-3xl font-bold font-mono ${
            isDark ? 'text-red-500' : 'text-red-600'
          }`}>{screens.length}</p>
          <p className={`text-sm mt-2 font-mono ${
            isDark ? 'text-red-500/70' : 'text-red-700/70'
          }`}>Active screens/projects</p>
        </div>
      </div>
    </div>
  );
}
