import { useState, useEffect } from 'react';
import axios from 'axios';
import { useTheme } from './ThemeProvider';

const API_BASE = '/api';

export default function SpaceManagement({ currentSpace, onSpaceChange, onLogout }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [spaces, setSpaces] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [newSpaceName, setNewSpaceName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [generatedToken, setGeneratedToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    fetchSpaces();
    checkAdminStatus();
  }, [currentSpace]);

  const fetchSpaces = async () => {
    try {
      const response = await axios.get(`${API_BASE}/spaces`);
      setSpaces(response.data);
    } catch (error) {
      console.error('Error fetching spaces:', error);
    }
  };

  const checkAdminStatus = async () => {
    if (currentSpace) {
      setIsAdmin(true);
    }
  };

  const handleCreateSpace = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await axios.post(`${API_BASE}/spaces`, { name: newSpaceName });
      setNewSpaceName('');
      setShowCreateForm(false);
      fetchSpaces();
      onSpaceChange();
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to create space');
      setLoading(false);
    }
  };

  const handleCreateInvite = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setGeneratedToken('');
    try {
      const response = await axios.post(`${API_BASE}/invites`, {
        email: inviteEmail,
        space_id: currentSpace.id
      });
      setGeneratedToken(response.data.token);
      setInviteEmail('');
      setLoading(false);
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to create invite');
      setLoading(false);
    }
  };

  const copyToken = () => {
    navigator.clipboard.writeText(generatedToken);
    alert('Token copied to clipboard!');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className={`text-3xl font-bold font-mono ${
          isDark ? 'text-red-500' : 'text-red-600'
        }`} style={isDark ? { textShadow: '0 0 10px rgba(220, 38, 38, 0.5)' } : {}}>
          Space Management
        </h2>
      </div>

      {currentSpace && (
        <div className={`rounded-lg border-2 p-6 ${
          isDark 
            ? 'bg-black/50 border-red-500/50' 
            : 'bg-white border-red-600/50'
        }`}>
          <h3 className={`text-xl font-semibold mb-4 font-mono ${
            isDark ? 'text-red-400' : 'text-red-600'
          }`}>Current Space: {currentSpace.name}</h3>
          {isAdmin && (
            <div className="mt-4">
              <button
                onClick={() => {
                  setShowInviteForm(!showInviteForm);
                  setError('');
                  setGeneratedToken('');
                }}
                className={`px-4 py-2 rounded-lg font-mono border-2 transition-all ${
                  isDark
                    ? 'bg-red-600 text-white border-red-500 hover:bg-red-700 hover:shadow-[0_0_15px_rgba(220,38,38,0.5)]'
                    : 'bg-red-600 text-white border-red-700 hover:bg-red-700'
                }`}
              >
                {showInviteForm ? 'Cancel' : '+ Create Invite'}
              </button>
            </div>
          )}

          {showInviteForm && (
            <div className={`mt-4 p-4 rounded-lg border-2 ${
              isDark 
                ? 'bg-black/30 border-red-500/30' 
                : 'bg-gray-50 border-red-600/30'
            }`}>
              <h4 className={`font-semibold mb-3 font-mono ${
                isDark ? 'text-red-400' : 'text-red-600'
              }`}>Create Invite</h4>
              {error && (
                <div className={`mb-3 p-2 rounded border ${
                  isDark 
                    ? 'bg-red-900/30 text-red-400 border-red-500/50' 
                    : 'bg-red-100 text-red-700 border-red-300'
                }`}>{error}</div>
              )}
              {loading && !generatedToken && (
                <div className="flex items-center gap-3 py-4">
                  <div className={`animate-spin rounded-full h-6 w-6 border-b-2 ${
                    isDark ? 'border-red-500' : 'border-red-600'
                  }`}></div>
                  <span className={isDark ? 'text-red-400' : 'text-red-600'}>Generating token...</span>
                </div>
              )}
              {generatedToken && (
                <div className="space-y-3 animate-fade-in">
                  <div className={`p-3 rounded-lg border ${
                    isDark 
                      ? 'bg-red-900/30 border-red-500/50' 
                      : 'bg-green-50 border-green-200'
                  }`}>
                    <p className={`text-sm font-semibold mb-2 font-mono ${
                      isDark ? 'text-red-400' : 'text-green-800'
                    }`}>✅ Invite token generated!</p>
                    <p className={`text-xs mb-3 font-mono ${
                      isDark ? 'text-red-500/70' : 'text-green-700'
                    }`}>Share this token with your team member:</p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        readOnly
                        value={generatedToken}
                        className={`flex-1 px-3 py-2 rounded-lg border-2 font-mono text-sm font-bold ${
                          isDark
                            ? 'bg-black border-red-500/50 text-red-400'
                            : 'bg-white border-green-300 text-gray-900'
                        }`}
                      />
                      <button
                        onClick={copyToken}
                        className={`px-4 py-2 rounded-lg font-semibold font-mono transition-colors ${
                          isDark
                            ? 'bg-red-600 text-white hover:bg-red-700'
                            : 'bg-green-600 text-white hover:bg-green-700'
                        }`}
                      >
                        📋 Copy
                      </button>
                    </div>
                    <p className={`text-xs mt-2 font-mono ${
                      isDark ? 'text-red-500/70' : 'text-green-600'
                    }`}>⚠️ This token can only be used once and expires in 7 days.</p>
                  </div>
                  <button
                    onClick={() => {
                      setGeneratedToken('');
                      setInviteEmail('');
                    }}
                    className={`text-sm font-semibold font-mono ${
                      isDark ? 'text-red-400 hover:text-red-300' : 'text-red-600 hover:text-red-700'
                    }`}
                  >
                    + Create Another Invite
                  </button>
                </div>
              )}
              {!loading && !generatedToken && (
                <form onSubmit={handleCreateInvite} className="space-y-3">
                  <div>
                    <label className={`block text-sm font-medium mb-1 font-mono ${
                      isDark ? 'text-red-400' : 'text-red-700'
                    }`}>Email</label>
                    <input
                      type="email"
                      required
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      className={`w-full px-3 py-2 rounded-lg border-2 font-mono ${
                        isDark
                          ? 'bg-black border-red-500/50 text-red-400 focus:border-red-500 focus:ring-red-500/50'
                          : 'bg-white border-red-600/50 text-gray-900 focus:border-red-600 focus:ring-red-600/50'
                      } focus:ring-2 focus:outline-none`}
                      placeholder="team.member@example.com"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className={`px-4 py-2 rounded-lg font-semibold font-mono border-2 transition-all disabled:opacity-50 ${
                        isDark
                          ? 'bg-red-600 text-white border-red-500 hover:bg-red-700 hover:shadow-[0_0_15px_rgba(220,38,38,0.5)]'
                          : 'bg-red-600 text-white border-red-700 hover:bg-red-700'
                      }`}
                    >
                      {loading ? 'Generating...' : '🚀 Generate Token'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      )}

      <div className={`rounded-lg border-2 p-6 ${
        isDark 
          ? 'bg-black/50 border-red-500/50' 
          : 'bg-white border-red-600/50'
      }`}>
        <div className="flex justify-between items-center mb-4">
          <h3 className={`text-xl font-semibold font-mono ${
            isDark ? 'text-red-400' : 'text-red-600'
          }`}>Your Spaces</h3>
          <button
            onClick={() => {
              setShowCreateForm(!showCreateForm);
              setError('');
            }}
            className={`px-4 py-2 rounded-lg font-mono border-2 transition-all ${
              isDark
                ? 'bg-red-600 text-white border-red-500 hover:bg-red-700 hover:shadow-[0_0_15px_rgba(220,38,38,0.5)]'
                : 'bg-red-600 text-white border-red-700 hover:bg-red-700'
            }`}
          >
            {showCreateForm ? 'Cancel' : '+ Create Space'}
          </button>
        </div>

        {showCreateForm && (
          <div className={`mb-6 p-4 rounded-lg border-2 ${
            isDark 
              ? 'bg-black/30 border-red-500/30' 
              : 'bg-gray-50 border-red-600/30'
          }`}>
            <form onSubmit={handleCreateSpace} className="space-y-3">
              {error && (
                <div className={`p-2 rounded border ${
                  isDark 
                    ? 'bg-red-900/30 text-red-400 border-red-500/50' 
                    : 'bg-red-100 text-red-700 border-red-300'
                }`}>{error}</div>
              )}
              <div>
                <label className={`block text-sm font-medium mb-1 font-mono ${
                  isDark ? 'text-red-400' : 'text-red-700'
                }`}>Space Name</label>
                <input
                  type="text"
                  required
                  value={newSpaceName}
                  onChange={(e) => setNewSpaceName(e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border-2 font-mono ${
                    isDark
                      ? 'bg-black border-red-500/50 text-red-400 focus:border-red-500 focus:ring-red-500/50'
                      : 'bg-white border-red-600/50 text-gray-900 focus:border-red-600 focus:ring-red-600/50'
                  } focus:ring-2 focus:outline-none`}
                  placeholder="Enter space name"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className={`px-4 py-2 rounded-lg font-mono border-2 transition-all disabled:opacity-50 ${
                  isDark
                    ? 'bg-red-600 text-white border-red-500 hover:bg-red-700 hover:shadow-[0_0_15px_rgba(220,38,38,0.5)]'
                    : 'bg-red-600 text-white border-red-700 hover:bg-red-700'
                }`}
              >
                {loading ? 'Creating...' : 'Create'}
              </button>
            </form>
          </div>
        )}

        {spaces.length === 0 ? (
          <p className={`text-center py-8 font-mono ${
            isDark ? 'text-red-400' : 'text-red-600'
          }`}>No spaces yet. Create your first space above!</p>
        ) : (
          <div className="space-y-2">
            {spaces.map(space => (
              <div
                key={space.id}
                className={`p-4 rounded-lg border-2 ${
                  currentSpace?.id === space.id
                    ? isDark
                      ? 'border-red-500 bg-red-900/20'
                      : 'border-red-500 bg-red-50'
                    : isDark
                      ? 'border-red-500/30 bg-black/30 hover:bg-red-500/10'
                      : 'border-red-600/30 bg-white hover:bg-red-50'
                }`}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className={`font-semibold font-mono ${
                      isDark ? 'text-red-400' : 'text-red-600'
                    }`}>{space.name}</h4>
                    <p className={`text-sm font-mono ${
                      isDark ? 'text-red-500/70' : 'text-red-700/70'
                    }`}>
                      Created {new Date(space.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  {currentSpace?.id !== space.id && (
                    <button
                      onClick={() => {
                        onSpaceChange();
                      }}
                      className={`px-3 py-1 text-sm rounded font-mono border-2 transition-colors ${
                        isDark
                          ? 'bg-black border-red-500/50 text-red-400 hover:bg-red-500/10'
                          : 'bg-gray-200 border-red-600/50 text-red-700 hover:bg-gray-300'
                      }`}
                    >
                      Switch
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={`rounded-lg border-2 p-6 ${
        isDark 
          ? 'bg-black/50 border-red-500/50' 
          : 'bg-white border-red-600/50'
      }`}>
        <h3 className={`text-xl font-semibold mb-4 font-mono ${
          isDark ? 'text-red-400' : 'text-red-600'
        }`}>Account</h3>
        <button
          onClick={onLogout}
          className={`px-4 py-2 rounded-lg font-mono border-2 transition-all ${
            isDark
              ? 'bg-red-600 text-white border-red-500 hover:bg-red-700 hover:shadow-[0_0_15px_rgba(220,38,38,0.5)]'
              : 'bg-red-600 text-white border-red-700 hover:bg-red-700'
          }`}
        >
          Logout
        </button>
      </div>
    </div>
  );
}
