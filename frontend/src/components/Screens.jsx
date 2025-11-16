import { useState } from 'react';
import axios from 'axios';

const API_BASE = '/api';

export default function Screens({ screens, onRefresh }) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newScreenName, setNewScreenName] = useState('');

  const handleAddScreen = async (e) => {
    e.preventDefault();
    if (!newScreenName.trim()) return;
    
    try {
      await axios.post(`${API_BASE}/screens`, { name: newScreenName.trim() });
      setNewScreenName('');
      setShowAddForm(false);
      onRefresh();
    } catch (error) {
      console.error('Error adding screen:', error);
      alert('Error adding screen');
    }
  };

  const handleDeleteScreen = async (id) => {
    if (!confirm('Are you sure you want to delete this screen? All associated tasks will be unassigned from this screen.')) return;
    
    try {
      await axios.delete(`${API_BASE}/screens/${id}`);
      onRefresh();
    } catch (error) {
      console.error('Error deleting screen:', error);
      alert('Error deleting screen');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">Screens / Projects</h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          {showAddForm ? 'Cancel' : '+ Add Screen'}
        </button>
      </div>

      {showAddForm && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl font-semibold mb-4">Add New Screen</h3>
          <form onSubmit={handleAddScreen} className="flex gap-4">
            <input
              type="text"
              required
              value={newScreenName}
              onChange={(e) => setNewScreenName(e.target.value)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter screen/project name"
            />
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Add
            </button>
          </form>
        </div>
      )}

      {screens.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-gray-500 text-lg">No screens yet. Add your first screen above!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {screens.map(screen => (
            <div key={screen.id} className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600 text-2xl">
                    🖥️
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-lg">{screen.name}</h3>
                    <p className="text-sm text-gray-500">
                      Created {new Date(screen.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteScreen(screen.id)}
                  className="text-red-500 hover:text-red-700 transition-colors"
                  title="Delete screen"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

