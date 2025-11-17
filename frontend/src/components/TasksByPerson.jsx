import { useState, useEffect } from 'react';
import axios from 'axios';
import { useTheme } from './ThemeProvider';

const API_BASE = '/api';

export default function TasksByPerson({ teamMembers, onRefresh }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [tasksByPerson, setTasksByPerson] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasksByPerson();
  }, []);

  const fetchTasksByPerson = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE}/tasks-by-person`);
      setTasksByPerson(response.data);
    } catch (error) {
      console.error('Error fetching tasks by person:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const task = tasksByPerson
        .flatMap(p => p.tasks)
        .find(t => t.id === taskId);
      
      if (!task) return;
      
      await axios.put(`${API_BASE}/tasks/${taskId}`, {
        ...task,
        status: newStatus
      });
      fetchTasksByPerson();
      onRefresh();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Error updating status');
    }
  };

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

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className={`animate-spin rounded-full h-12 w-12 border-b-2 mx-auto ${
          isDark ? 'border-red-500' : 'border-red-600'
        }`}></div>
        <p className={`mt-4 font-mono ${
          isDark ? 'text-red-400' : 'text-red-600'
        }`}>Loading assignments...</p>
      </div>
    );
  }

  if (tasksByPerson.length === 0) {
    return (
      <div className="space-y-6">
        <h2 className={`text-3xl font-bold font-mono ${
          isDark ? 'text-red-500' : 'text-red-600'
        }`} style={isDark ? { textShadow: '0 0 10px rgba(220, 38, 38, 0.5)' } : {}}>
          Task Assignments
        </h2>
        <div className={`rounded-lg border-2 p-12 text-center ${
          isDark 
            ? 'bg-black/50 border-red-500/50' 
            : 'bg-white border-red-600/50'
        }`}>
          <p className={`font-mono ${
            isDark ? 'text-red-400' : 'text-red-600'
          }`}>No assigned tasks yet. Assign tasks to team members to see them here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className={`text-3xl font-bold font-mono ${
        isDark ? 'text-red-500' : 'text-red-600'
      }`} style={isDark ? { textShadow: '0 0 10px rgba(220, 38, 38, 0.5)' } : {}}>
        Task Assignments by Person
      </h2>
      
      <div className="space-y-6">
        {tasksByPerson.map(person => (
          <div key={person.person_id} className={`rounded-lg border-2 ${
            isDark 
              ? 'bg-black/50 border-red-500/50' 
              : 'bg-white border-red-600/50'
          }`}>
            <div className={`p-6 border-b-2 ${
              isDark 
                ? 'border-red-500/30 bg-red-900/20' 
                : 'border-red-600/30 bg-red-50'
            }`}>
              <div className="flex items-center gap-4">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center font-bold text-2xl border-2 ${
                  isDark
                    ? 'bg-red-600 text-white border-red-500'
                    : 'bg-red-600 text-white border-red-700'
                }`}>
                  {person.person_name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className={`text-2xl font-bold font-mono ${
                    isDark ? 'text-red-400' : 'text-red-600'
                  }`}>{person.person_name}</h3>
                  <p className={`font-mono ${
                    isDark ? 'text-red-500/70' : 'text-red-700/70'
                  }`}>{person.tasks.length} task{person.tasks.length !== 1 ? 's' : ''} assigned</p>
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {person.tasks.map(task => (
                  <div key={task.id} className={`border-2 rounded-lg p-4 transition-all ${
                    isDark
                      ? 'border-red-500/30 bg-black/30 hover:bg-red-500/10'
                      : 'border-red-600/30 bg-white hover:bg-red-50'
                  }`}>
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <h4 className={`font-semibold text-lg font-mono ${
                          isDark ? 'text-red-400' : 'text-red-600'
                        }`}>{task.title}</h4>
                        {task.description && (
                          <p className={`mt-1 font-mono ${
                            isDark ? 'text-red-500/70' : 'text-red-700/70'
                          }`}>{task.description}</p>
                        )}
                      </div>
                      <select
                        value={task.status}
                        onChange={(e) => handleStatusChange(task.id, e.target.value)}
                        className={`px-3 py-1 rounded border-2 font-medium font-mono ${getStatusStyles(task.status)}`}
                      >
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm font-mono">
                      {task.screen_name && (
                        <span className={isDark ? 'text-red-500/70' : 'text-red-700/70'}>
                          🖥️ {task.screen_name}
                        </span>
                      )}
                      {task.assigned_date && (
                        <span className={isDark ? 'text-red-500/70' : 'text-red-700/70'}>
                          📅 Assigned: {new Date(task.assigned_date).toLocaleDateString()}
                        </span>
                      )}
                      <span className={isDark ? 'text-red-500/70' : 'text-red-700/70'}>
                        🕒 Updated: {new Date(task.last_updated).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary Stats */}
      <div className={`rounded-lg border-2 p-6 ${
        isDark 
          ? 'bg-black/50 border-red-500/50' 
          : 'bg-white border-red-600/50'
      }`}>
        <h3 className={`text-lg font-semibold mb-4 font-mono ${
          isDark ? 'text-red-400' : 'text-red-600'
        }`}>Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {teamMembers.map(member => {
            const personTasks = tasksByPerson.find(p => p.person_id === member.id);
            const taskCount = personTasks ? personTasks.tasks.length : 0;
            return (
              <div key={member.id} className={`text-center p-4 rounded-lg border-2 ${
                isDark
                  ? 'bg-black/30 border-red-500/30'
                  : 'bg-red-50 border-red-300'
              }`}>
                <p className={`text-2xl font-bold font-mono ${
                  isDark ? 'text-red-500' : 'text-red-600'
                }`}>{taskCount}</p>
                <p className={`text-sm mt-1 font-mono ${
                  isDark ? 'text-red-500/70' : 'text-red-700/70'
                }`}>{member.name}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
