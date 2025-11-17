import { useState } from 'react';
import axios from 'axios';
import { useTheme } from './ThemeProvider';

const API_BASE = '/api';

export default function Screens({ screens, onRefresh }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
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
        <h2 className={`text-3xl font-bold font-mono ${
          isDark ? 'text-red-500' : 'text-red-600'
        }`} style={isDark ? { textShadow: '0 0 10px rgba(220, 38, 38, 0.5)' } : {}}>
          Screens / Projects
        </h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className={`px-4 py-2 rounded-lg font-mono border-2 transition-all ${
            isDark
              ? 'bg-red-600 text-white border-red-500 hover:bg-red-700 hover:shadow-[0_0_15px_rgba(220,38,38,0.5)]'
              : 'bg-red-600 text-white border-red-700 hover:bg-red-700'
          }`}
        >
          {showAddForm ? 'Cancel' : '+ Add Screen'}
        </button>
      </div>

      {showAddForm && (
        <div className={`rounded-lg border-2 p-6 ${
          isDark 
            ? 'bg-black/50 border-red-500/50' 
            : 'bg-white border-red-600/50'
        }`}>
          <h3 className={`text-xl font-semibold mb-4 font-mono ${
            isDark ? 'text-red-400' : 'text-red-600'
          }`}>Add New Screen</h3>
          <form onSubmit={handleAddScreen} className="flex gap-4">
            <input
              type="text"
              required
              value={newScreenName}
              onChange={(e) => setNewScreenName(e.target.value)}
              className={`flex-1 px-4 py-2 rounded-lg border-2 font-mono ${
                isDark
                  ? 'bg-black border-red-500/50 text-red-400 focus:border-red-500 focus:ring-red-500/50'
                  : 'bg-white border-red-600/50 text-gray-900 focus:border-red-600 focus:ring-red-600/50'
              } focus:ring-2 focus:outline-none`}
              placeholder="Enter screen/project name"
            />
            <button
              type="submit"
              className={`px-6 py-2 rounded-lg font-mono border-2 transition-all ${
                isDark
                  ? 'bg-red-600 text-white border-red-500 hover:bg-red-700 hover:shadow-[0_0_15px_rgba(220,38,38,0.5)]'
                  : 'bg-red-600 text-white border-red-700 hover:bg-red-700'
              }`}
            >
              Add
            </button>
          </form>
        </div>
      )}

      {screens.length === 0 ? (
        <div className={`rounded-lg border-2 p-12 text-center ${
          isDark 
            ? 'bg-black/50 border-red-500/50' 
            : 'bg-white border-red-600/50'
        }`}>
          <p className={`font-mono ${
            isDark ? 'text-red-400' : 'text-red-600'
          }`}>No screens yet. Add your first screen above!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {screens.map(screen => (
            <div key={screen.id} className={`rounded-lg border-2 p-6 transition-all ${
              isDark
                ? 'bg-black/50 border-red-500/50 hover:bg-red-500/10'
                : 'bg-white border-red-600/50 hover:bg-red-50'
            }`}>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl border-2 ${
                    isDark
                      ? 'bg-red-900/30 border-red-500/50'
                      : 'bg-red-100 border-red-300'
                  }`}>
                    🖥️
                  </div>
                  <div>
                    <h3 className={`font-semibold text-lg font-mono ${
                      isDark ? 'text-red-400' : 'text-red-600'
                    }`}>{screen.name}</h3>
                    <p className={`text-sm font-mono ${
                      isDark ? 'text-red-500/70' : 'text-red-700/70'
                    }`}>
                      Created {new Date(screen.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteScreen(screen.id)}
                  className={`transition-colors font-mono ${
                    isDark ? 'text-red-500 hover:text-red-400' : 'text-red-600 hover:text-red-700'
                  }`}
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
