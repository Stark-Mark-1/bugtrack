import { useState } from 'react';
import axios from 'axios';
import { useTheme } from './ThemeProvider';

const API_BASE = '/api';

export default function Tasks({ tasks, screens, teamMembers, onRefresh }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filterScreen, setFilterScreen] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    status: 'open',
    screen_id: '',
    assigned_to: ''
  });

  const handleAddTask = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE}/tasks`, taskForm);
      setTaskForm({ title: '', description: '', status: 'open', screen_id: '', assigned_to: '' });
      setShowAddForm(false);
      onRefresh();
    } catch (error) {
      console.error('Error adding task:', error);
      alert('Error adding task');
    }
  };

  const handleUpdateTask = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_BASE}/tasks/${editingTask.id}`, taskForm);
      setEditingTask(null);
      setTaskForm({ title: '', description: '', status: 'open', screen_id: '', assigned_to: '' });
      onRefresh();
    } catch (error) {
      console.error('Error updating task:', error);
      alert('Error updating task');
    }
  };

  const handleDeleteTask = async (id) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    
    try {
      await axios.delete(`${API_BASE}/tasks/${id}`);
      onRefresh();
    } catch (error) {
      console.error('Error deleting task:', error);
      alert('Error deleting task');
    }
  };

  const handleEditClick = (task) => {
    setEditingTask(task);
    setTaskForm({
      title: task.title,
      description: task.description || '',
      status: task.status,
      screen_id: task.screen_id || '',
      assigned_to: task.assigned_to || ''
    });
    setShowAddForm(false);
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const task = tasks.find(t => t.id === taskId);
      await axios.put(`${API_BASE}/tasks/${taskId}`, {
        ...task,
        status: newStatus
      });
      onRefresh();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Error updating status');
    }
  };

  const filteredTasks = tasks.filter(task => {
    if (filterScreen && task.screen_id !== parseInt(filterScreen)) return false;
    if (filterStatus && task.status !== filterStatus) return false;
    return true;
  });

  const getStatusStyles = (status) => {
    if (status === 'open') {
      return isDark 
        ? 'bg-red-900/30 text-red-400 border-red-500/50' 
        : 'bg-red-100 text-red-800 border-red-300';
    } else if (status === 'in_progress') {
      return isDark
        ? 'bg-yellow-900/30 text-yellow-400 border-yellow-500/50'
        : 'bg-yellow-100 text-yellow-800 border-yellow-300';
    } else if (status === 'resolved') {
      return isDark
        ? 'bg-green-900/30 text-green-400 border-green-500/50'
        : 'bg-green-100 text-green-800 border-green-300';
    } else {
      return isDark
        ? 'bg-gray-900/30 text-gray-400 border-gray-500/50'
        : 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className={`text-3xl font-bold font-mono ${
          isDark ? 'text-red-500' : 'text-red-600'
        }`} style={isDark ? { textShadow: '0 0 10px rgba(220, 38, 38, 0.5)' } : {}}>
          Tasks & Bugs
        </h2>
        <button
          onClick={() => {
            setShowAddForm(!showAddForm);
            setEditingTask(null);
            setTaskForm({ title: '', description: '', status: 'open', screen_id: '', assigned_to: '' });
          }}
          className={`px-4 py-2 rounded-lg font-mono border-2 transition-all ${
            isDark
              ? 'bg-red-600 text-white border-red-500 hover:bg-red-700 hover:shadow-[0_0_15px_rgba(220,38,38,0.5)]'
              : 'bg-red-600 text-white border-red-700 hover:bg-red-700'
          }`}
        >
          {showAddForm || editingTask ? 'Cancel' : '+ Add Task'}
        </button>
      </div>

      {/* Filters */}
      <div className={`rounded-lg border-2 p-4 ${
        isDark 
          ? 'bg-black/50 border-red-500/50' 
          : 'bg-white border-red-600/50'
      }`}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={`block text-sm font-medium mb-1 font-mono ${
              isDark ? 'text-red-400' : 'text-red-700'
            }`}>Filter by Screen</label>
            <select
              value={filterScreen}
              onChange={(e) => setFilterScreen(e.target.value)}
              className={`w-full px-3 py-2 rounded-lg border-2 font-mono ${
                isDark
                  ? 'bg-black border-red-500/50 text-red-400 focus:border-red-500 focus:ring-red-500/50'
                  : 'bg-white border-red-600/50 text-gray-900 focus:border-red-600 focus:ring-red-600/50'
              } focus:ring-2 focus:outline-none`}
            >
              <option value="">All Screens</option>
              {screens.map(screen => (
                <option key={screen.id} value={screen.id}>{screen.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={`block text-sm font-medium mb-1 font-mono ${
              isDark ? 'text-red-400' : 'text-red-700'
            }`}>Filter by Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className={`w-full px-3 py-2 rounded-lg border-2 font-mono ${
                isDark
                  ? 'bg-black border-red-500/50 text-red-400 focus:border-red-500 focus:ring-red-500/50'
                  : 'bg-white border-red-600/50 text-gray-900 focus:border-red-600 focus:ring-red-600/50'
              } focus:ring-2 focus:outline-none`}
            >
              <option value="">All Statuses</option>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Add/Edit Form */}
      {(showAddForm || editingTask) && (
        <div className={`rounded-lg border-2 p-6 ${
          isDark 
            ? 'bg-black/50 border-red-500/50' 
            : 'bg-white border-red-600/50'
        }`}>
          <h3 className={`text-xl font-semibold mb-4 font-mono ${
            isDark ? 'text-red-400' : 'text-red-600'
          }`}>
            {editingTask ? 'Edit Task' : 'Add New Task'}
          </h3>
          <form onSubmit={editingTask ? handleUpdateTask : handleAddTask} className="space-y-4">
            <div>
              <label className={`block text-sm font-medium mb-1 font-mono ${
                isDark ? 'text-red-400' : 'text-red-700'
              }`}>Title *</label>
              <input
                type="text"
                required
                value={taskForm.title}
                onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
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
                value={taskForm.description}
                onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                className={`w-full px-3 py-2 rounded-lg border-2 font-mono ${
                  isDark
                    ? 'bg-black border-red-500/50 text-red-400 focus:border-red-500 focus:ring-red-500/50'
                    : 'bg-white border-red-600/50 text-gray-900 focus:border-red-600 focus:ring-red-600/50'
                } focus:ring-2 focus:outline-none`}
                rows="3"
                placeholder="Enter task description"
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className={`block text-sm font-medium mb-1 font-mono ${
                  isDark ? 'text-red-400' : 'text-red-700'
                }`}>Status</label>
                <select
                  value={taskForm.status}
                  onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}
                  className={`w-full px-3 py-2 rounded-lg border-2 font-mono ${
                    isDark
                      ? 'bg-black border-red-500/50 text-red-400 focus:border-red-500 focus:ring-red-500/50'
                      : 'bg-white border-red-600/50 text-gray-900 focus:border-red-600 focus:ring-red-600/50'
                  } focus:ring-2 focus:outline-none`}
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
              <div>
                <label className={`block text-sm font-medium mb-1 font-mono ${
                  isDark ? 'text-red-400' : 'text-red-700'
                }`}>Screen</label>
                <select
                  value={taskForm.screen_id}
                  onChange={(e) => setTaskForm({ ...taskForm, screen_id: e.target.value })}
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
                  value={taskForm.assigned_to}
                  onChange={(e) => setTaskForm({ ...taskForm, assigned_to: e.target.value })}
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
              {editingTask ? 'Update Task' : 'Add Task'}
            </button>
          </form>
        </div>
      )}

      {/* Tasks List */}
      {filteredTasks.length === 0 ? (
        <div className={`rounded-lg border-2 p-12 text-center ${
          isDark 
            ? 'bg-black/50 border-red-500/50' 
            : 'bg-white border-red-600/50'
        }`}>
          <p className={`font-mono ${
            isDark ? 'text-red-400' : 'text-red-600'
          }`}>
            No tasks found. {tasks.length === 0 ? 'Add your first task above!' : 'Try adjusting your filters.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTasks.map(task => (
            <div key={task.id} className={`rounded-lg border-2 p-6 transition-all ${
              isDark
                ? 'bg-black/50 border-red-500/50 hover:bg-red-500/10'
                : 'bg-white border-red-600/50 hover:bg-red-50'
            }`}>
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className={`text-xl font-semibold font-mono ${
                      isDark ? 'text-red-400' : 'text-red-600'
                    }`}>{task.title}</h3>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditClick(task)}
                        className={`font-mono transition-colors ${
                          isDark ? 'text-red-400 hover:text-red-300' : 'text-red-600 hover:text-red-700'
                        }`}
                        title="Edit task"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        className={`font-mono transition-colors ${
                          isDark ? 'text-red-500 hover:text-red-400' : 'text-red-600 hover:text-red-700'
                        }`}
                        title="Delete task"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                  {task.description && (
                    <p className={`mb-4 font-mono ${
                      isDark ? 'text-red-500/70' : 'text-red-700/70'
                    }`}>{task.description}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-4 text-sm font-mono">
                    <div className="flex items-center gap-2">
                      <span className={isDark ? 'text-red-400' : 'text-red-700'}>Status:</span>
                      <select
                        value={task.status}
                        onChange={(e) => handleStatusChange(task.id, e.target.value)}
                        className={`px-3 py-1 rounded border-2 font-medium ${getStatusStyles(task.status)}`}
                      >
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>
                    {task.screen_name && (
                      <div className="flex items-center gap-2">
                        <span className={isDark ? 'text-red-400' : 'text-red-700'}>Screen:</span>
                        <span className={isDark ? 'text-red-500/70' : 'text-red-700/70'}>{task.screen_name}</span>
                      </div>
                    )}
                    {task.assigned_to_name && (
                      <div className="flex items-center gap-2">
                        <span className={isDark ? 'text-red-400' : 'text-red-700'}>Assigned to:</span>
                        <span className={isDark ? 'text-red-500/70' : 'text-red-700/70'}>{task.assigned_to_name}</span>
                      </div>
                    )}
                    {task.assigned_date && (
                      <div className="flex items-center gap-2">
                        <span className={isDark ? 'text-red-400' : 'text-red-700'}>Assigned:</span>
                        <span className={isDark ? 'text-red-500/70' : 'text-red-700/70'}>{new Date(task.assigned_date).toLocaleDateString()}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <span className={isDark ? 'text-red-400' : 'text-red-700'}>Last Updated:</span>
                      <span className={isDark ? 'text-red-500/70' : 'text-red-700/70'}>{new Date(task.last_updated).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
