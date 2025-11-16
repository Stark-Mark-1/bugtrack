import { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = '/api';

export default function TasksByPerson({ teamMembers, onRefresh }) {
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

  const statusColors = {
    open: 'bg-blue-100 text-blue-800 border-blue-200',
    in_progress: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    resolved: 'bg-green-100 text-green-800 border-green-200',
    closed: 'bg-gray-100 text-gray-800 border-gray-200'
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading assignments...</p>
      </div>
    );
  }

  if (tasksByPerson.length === 0) {
    return (
      <div className="space-y-6">
        <h2 className="text-3xl font-bold text-gray-900">Task Assignments</h2>
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-gray-500 text-lg">No assigned tasks yet. Assign tasks to team members to see them here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900">Task Assignments by Person</h2>
      
      <div className="space-y-6">
        {tasksByPerson.map(person => (
          <div key={person.person_id} className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                  {person.person_name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">{person.person_name}</h3>
                  <p className="text-gray-600">{person.tasks.length} task{person.tasks.length !== 1 ? 's' : ''} assigned</p>
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {person.tasks.map(task => (
                  <div key={task.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 text-lg">{task.title}</h4>
                        {task.description && (
                          <p className="text-gray-600 mt-1">{task.description}</p>
                        )}
                      </div>
                      <select
                        value={task.status}
                        onChange={(e) => handleStatusChange(task.id, e.target.value)}
                        className={`px-3 py-1 rounded border font-medium ${statusColors[task.status]}`}
                      >
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                      {task.screen_name && (
                        <span className="flex items-center gap-1">
                          <span>🖥️</span> {task.screen_name}
                        </span>
                      )}
                      {task.assigned_date && (
                        <span className="flex items-center gap-1">
                          <span>📅</span> Assigned: {new Date(task.assigned_date).toLocaleDateString()}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <span>🕒</span> Updated: {new Date(task.last_updated).toLocaleDateString()}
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
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {teamMembers.map(member => {
            const personTasks = tasksByPerson.find(p => p.person_id === member.id);
            const taskCount = personTasks ? personTasks.tasks.length : 0;
            return (
              <div key={member.id} className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-2xl font-bold text-gray-900">{taskCount}</p>
                <p className="text-sm text-gray-600 mt-1">{member.name}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

