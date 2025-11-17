import { useState } from 'react';
import axios from 'axios';
import { useTheme } from './ThemeProvider';

const API_BASE = '/api';

export default function TeamMembers({ teamMembers, onRefresh, currentSpace }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [showAddForm, setShowAddForm] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [generatedToken, setGeneratedToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreateInvite = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    
    setLoading(true);
    setError('');
    setGeneratedToken('');
    
    try {
      const response = await axios.post(`${API_BASE}/team-members`, {
        email: inviteEmail.trim()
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

  const handleDeleteMember = async (id) => {
    if (!confirm('Are you sure you want to remove this team member from the space?')) return;
    
    try {
      await axios.delete(`${API_BASE}/team-members/${id}`);
      onRefresh();
    } catch (error) {
      console.error('Error removing team member:', error);
      alert(error.response?.data?.error || 'Error removing team member');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className={`text-3xl font-bold font-mono ${
          isDark ? 'text-red-500' : 'text-red-600'
        }`} style={isDark ? { textShadow: '0 0 10px rgba(220, 38, 38, 0.5)' } : {}}>
          Team Members
        </h2>
        <button
          onClick={() => {
            setShowAddForm(!showAddForm);
            setError('');
            setGeneratedToken('');
            setInviteEmail('');
          }}
          className={`px-4 py-2 rounded-lg font-mono border-2 transition-all ${
            isDark
              ? 'bg-red-600 text-white border-red-500 hover:bg-red-700 hover:shadow-[0_0_15px_rgba(220,38,38,0.5)]'
              : 'bg-red-600 text-white border-red-700 hover:bg-red-700'
          }`}
        >
          {showAddForm ? 'Cancel' : '+ Invite Member'}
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
          }`}>Invite Team Member</h3>
          {error && (
            <div className={`mb-4 p-3 rounded-lg border ${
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
              <span className={isDark ? 'text-red-400' : 'text-red-600'}>Generating invite token...</span>
            </div>
          )}

          {generatedToken && (
            <div className="space-y-3 animate-fade-in">
              <div className={`p-4 rounded-lg border ${
                isDark 
                  ? 'bg-red-900/30 border-red-500/50' 
                  : 'bg-green-50 border-green-200'
              }`}>
                <p className={`text-sm font-semibold mb-2 font-mono ${
                  isDark ? 'text-red-400' : 'text-green-800'
                }`}>✅ Invite token generated!</p>
                <p className={`text-xs mb-3 font-mono ${
                  isDark ? 'text-red-500/70' : 'text-green-700'
                }`}>Share this token with your team member. They can use it to join the space:</p>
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
                + Invite Another Member
              </button>
            </div>
          )}

          {!loading && !generatedToken && (
            <form onSubmit={handleCreateInvite} className="space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-2 font-mono ${
                  isDark ? 'text-red-400' : 'text-red-700'
                }`}>Email Address *</label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className={`w-full px-4 py-2 rounded-lg border-2 font-mono ${
                    isDark
                      ? 'bg-black border-red-500/50 text-red-400 focus:border-red-500 focus:ring-red-500/50'
                      : 'bg-white border-red-600/50 text-gray-900 focus:border-red-600 focus:ring-red-600/50'
                  } focus:ring-2 focus:outline-none`}
                  placeholder="team.member@example.com"
                />
                <p className={`text-xs mt-1 font-mono ${
                  isDark ? 'text-red-500/70' : 'text-red-700/70'
                }`}>Enter the email address of the person you want to invite</p>
              </div>
              <button
                type="submit"
                disabled={loading}
                className={`w-full px-6 py-2 rounded-lg font-semibold font-mono border-2 transition-all disabled:opacity-50 ${
                  isDark
                    ? 'bg-red-600 text-white border-red-500 hover:bg-red-700 hover:shadow-[0_0_15px_rgba(220,38,38,0.5)]'
                    : 'bg-red-600 text-white border-red-700 hover:bg-red-700'
                }`}
              >
                {loading ? 'Generating...' : '🚀 Generate Invite Token'}
              </button>
            </form>
          )}
        </div>
      )}

      {teamMembers.length === 0 ? (
        <div className={`rounded-lg border-2 p-12 text-center ${
          isDark 
            ? 'bg-black/50 border-red-500/50' 
            : 'bg-white border-red-600/50'
        }`}>
          <p className={`font-mono ${
            isDark ? 'text-red-400' : 'text-red-600'
          }`}>No team members yet. Invite your first team member above!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {teamMembers.map(member => (
            <div key={member.id} className={`rounded-lg border-2 p-6 transition-all ${
              isDark
                ? 'bg-black/50 border-red-500/50 hover:bg-red-500/10'
                : 'bg-white border-red-600/50 hover:bg-red-50'
            }`}>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-semibold text-lg border-2 ${
                    isDark
                      ? 'bg-red-900/30 text-red-400 border-red-500/50'
                      : 'bg-red-100 text-red-600 border-red-300'
                  }`}>
                    {member.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className={`font-semibold text-lg font-mono ${
                      isDark ? 'text-red-400' : 'text-red-600'
                    }`}>{member.name}</h3>
                    <p className={`text-sm font-mono ${
                      isDark ? 'text-red-500/70' : 'text-red-700/70'
                    }`}>{member.email}</p>
                    <p className={`text-xs mt-1 font-mono ${
                      isDark ? 'text-red-500/50' : 'text-red-700/50'
                    }`}>
                      {member.role === 'admin' ? '👑 Admin' : '👤 Member'} • Joined {new Date(member.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                {member.role !== 'admin' && (
                  <button
                    onClick={() => handleDeleteMember(member.id)}
                    className={`transition-colors font-mono ${
                      isDark ? 'text-red-500 hover:text-red-400' : 'text-red-600 hover:text-red-700'
                    }`}
                    title="Remove member"
                  >
                    🗑️
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
