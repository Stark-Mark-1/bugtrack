import { useState, useEffect } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import axios from 'axios';
import BugKillerGame from './BugKillerGame';
import { useTheme } from './ThemeProvider';

const API_BASE = '/api';

const jokesAndFacts = [
  "🐛 Did you know? The first computer bug was an actual bug - a moth found in a computer in 1947!",
  "💡 Fun fact: The term 'debugging' comes from removing that moth with tweezers!",
  "😄 Why do programmers prefer dark mode? Because light attracts bugs!",
  "🎯 Fact: 99% of bugs are caused by the other 1% of bugs!",
  "🤣 A SQL query walks into a bar, walks up to two tables and asks: 'Can I join you?'",
  "📊 Did you know? The average developer spends 75% of their time debugging!",
  "🎮 Fun fact: The first video game bug was found in 1947, same year as the computer bug!",
  "😅 Why did the developer go broke? Because he used up all his cache!",
  "🔍 Fact: Most bugs are found by users, not developers!",
  "🎪 A programmer's best friend is the undo button, second best is the delete key!",
  "⚡ Did you know? The word 'bug' predates computers - it was used for mechanical issues too!",
  "🎨 Fun fact: Some bugs are so rare, they're considered features!",
  "🚀 Why do bugs never sleep? Because they're always in production!",
  "📱 Fact: Mobile apps have 3x more bugs than desktop apps!",
  "🎭 A bug walks into a bar... the bartender says 'We don't serve bugs here'... the bug says 'But I'm a feature!'"
];

export default function LandingPage({ onAuthSuccess, showLogin: externalShowLogin, onCloseLogin }) {
  const { theme } = useTheme();
  const [showCreateSpace, setShowCreateSpace] = useState(false);
  const [showJoinSpace, setShowJoinSpace] = useState(false);
  const [internalShowLogin, setInternalShowLogin] = useState(false);
  const showLogin = externalShowLogin !== undefined ? externalShowLogin : internalShowLogin;
  const [createSpaceForm, setCreateSpaceForm] = useState({
    space_name: '',
    name: '',
    email: '',
    password: ''
  });
  const [joinSpaceForm, setJoinSpaceForm] = useState({
    token: '',
    name: '',
    email: '',
    password: ''
  });
  const [loginForm, setLoginForm] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentJokeIndex, setCurrentJokeIndex] = useState(0);

  // Rotate jokes/facts
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentJokeIndex((prev) => (prev + 1) % jokesAndFacts.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleGoogleSuccess = async () => {
    window.location.href = `http://localhost:3001/auth/google`;
  };

  const handleCreateSpaceAndRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await axios.post(`${API_BASE}/auth/register-and-create-space`, createSpaceForm);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      onAuthSuccess(response.data.user);
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to create space');
      setLoading(false);
    }
  };

  const handleJoinSpaceAndRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      // First register
      const registerResponse = await axios.post(`${API_BASE}/auth/register`, {
        name: joinSpaceForm.name,
        email: joinSpaceForm.email,
        password: joinSpaceForm.password
      });
      
      localStorage.setItem('token', registerResponse.data.token);
      localStorage.setItem('user', JSON.stringify(registerResponse.data.user));
      
      // Then join space with token
      await axios.post(
        `${API_BASE}/invites/join`,
        { token: joinSpaceForm.token },
        { headers: { Authorization: `Bearer ${registerResponse.data.token}` } }
      );
      
      onAuthSuccess(registerResponse.data.user);
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to join space');
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await axios.post(`${API_BASE}/auth/login`, loginForm);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      onAuthSuccess(response.data.user);
    } catch (error) {
      setError(error.response?.data?.error || 'Login failed');
      setLoading(false);
    }
  };

  const isDark = theme === 'dark';

  return (
    <div className={`min-h-screen relative overflow-hidden ${
      isDark 
        ? 'bg-black text-red-500' 
        : 'bg-white text-red-600'
    }`}>
      {/* Matrix-style background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {isDark && (
          <>
            <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-900 to-black opacity-90"></div>
            <div className="absolute inset-0" style={{
              backgroundImage: `linear-gradient(transparent 50%, rgba(220, 38, 38, 0.03) 50%)`,
              backgroundSize: '100% 4px'
            }}></div>
            <div className="absolute top-0 left-0 w-full h-full animate-pulse opacity-5">
              {[...Array(20)].map((_, i) => (
                <div
                  key={i}
                  className="absolute text-red-500 text-xs font-mono"
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                    animationDelay: `${Math.random() * 5}s`,
                    animation: 'matrix-rain 3s linear infinite'
                  }}
                >
                  {Math.random().toString(36).substring(7)}
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Jokes/Facts Ticker */}
      <div className={`absolute top-0 left-0 right-0 z-10 border-b ${
        isDark 
          ? 'bg-black/80 backdrop-blur-sm border-red-500/30' 
          : 'bg-white/90 backdrop-blur-sm border-red-600/30'
      }`}>
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center gap-3">
            <span className={`font-bold text-sm animate-pulse ${
              isDark ? 'text-red-500' : 'text-red-600'
            }`}>📢 LIVE</span>
            <div className="flex-1 overflow-hidden">
              <div 
                key={currentJokeIndex}
                className={`text-sm font-medium animate-slide-in ${
                  isDark ? 'text-red-400' : 'text-red-700'
                }`}
              >
                {jokesAndFacts[currentJokeIndex]}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-20 min-h-screen flex flex-col items-center justify-center px-4 py-20 pt-24">
        <div className="max-w-4xl w-full space-y-8">
          {/* Hero Section */}
          <div className="text-center space-y-6">
            <h1 className={`text-8xl font-bold drop-shadow-2xl font-mono ${
              isDark 
                ? 'text-red-500' 
                : 'text-red-600'
            }`} style={{ textShadow: isDark ? '0 0 20px rgba(220, 38, 38, 0.5)' : 'none' }}>
              🐛 BugTag
            </h1>
            <p className={`text-4xl font-light font-mono ${
              isDark ? 'text-red-400' : 'text-red-700'
            }`}>
              Track bugs for free
            </p>
            <div className={`h-1 w-32 mx-auto ${
              isDark ? 'bg-red-500' : 'bg-red-600'
            }`} style={{ boxShadow: isDark ? '0 0 10px rgba(220, 38, 38, 0.5)' : 'none' }}></div>
          </div>

          {/* Action Buttons */}
          {!showCreateSpace && !showJoinSpace && !showLogin && (
            <div className={`backdrop-blur-md rounded-2xl p-8 border-2 ${
              isDark 
                ? 'bg-black/50 border-red-500/50' 
                : 'bg-white/80 border-red-600/50'
            }`}>
              <div className="space-y-4">
                <button
                  onClick={() => {
                    setShowCreateSpace(true);
                    setError('');
                  }}
                  className={`w-full px-8 py-6 rounded-xl font-bold text-xl font-mono transition-all transform hover:scale-105 border-2 ${
                    isDark
                      ? 'bg-red-600 text-white border-red-500 hover:bg-red-700 hover:shadow-[0_0_20px_rgba(220,38,38,0.5)]'
                      : 'bg-red-600 text-white border-red-700 hover:bg-red-700'
                  }`}
                >
                  ✨ Create Space
                </button>
                <button
                  onClick={() => {
                    setShowJoinSpace(true);
                    setError('');
                  }}
                  className={`w-full px-8 py-6 rounded-xl font-bold text-xl font-mono transition-all transform hover:scale-105 border-2 ${
                    isDark
                      ? 'bg-black text-red-500 border-red-500 hover:bg-gray-900 hover:shadow-[0_0_20px_rgba(220,38,38,0.5)]'
                      : 'bg-white text-red-600 border-red-600 hover:bg-gray-50'
                  }`}
                >
                  🚀 Join Space
                </button>
              </div>
            </div>
          )}

          {/* Bug Killer Game */}
          {!showCreateSpace && !showJoinSpace && !showLogin && (
            <div className={`backdrop-blur-md rounded-2xl p-6 border-2 ${
              isDark 
                ? 'bg-black/50 border-red-500/50' 
                : 'bg-white/80 border-red-600/50'
            }`}>
              <h2 className={`text-2xl font-bold mb-4 text-center font-mono ${
                isDark ? 'text-red-500' : 'text-red-600'
              }`}>🎮 Bug Killer Game</h2>
              <BugKillerGame />
            </div>
          )}

          {/* Create Space Form */}
          {showCreateSpace && (
            <div className={`backdrop-blur-md rounded-2xl shadow-2xl p-8 border-2 ${
              isDark 
                ? 'bg-black/80 border-red-500/50' 
                : 'bg-white/95 border-red-600/50'
            }`}>
              <h2 className={`text-3xl font-bold mb-6 text-center font-mono ${
                isDark ? 'text-red-500' : 'text-red-600'
              }`}>Create Your Space</h2>
              {error && (
                <div className={`mb-4 p-4 rounded-lg border ${
                  isDark 
                    ? 'bg-red-900/30 text-red-400 border-red-500/50' 
                    : 'bg-red-100 text-red-700 border-red-300'
                }`}>{error}</div>
              )}
              <form onSubmit={handleCreateSpaceAndRegister} className="space-y-4">
                <div>
                  <label className={`block text-sm font-semibold mb-2 font-mono ${
                    isDark ? 'text-red-400' : 'text-red-700'
                  }`}>Space Name *</label>
                  <input
                    type="text"
                    required
                    value={createSpaceForm.space_name}
                    onChange={(e) => setCreateSpaceForm({ ...createSpaceForm, space_name: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl text-lg font-mono border-2 ${
                      isDark
                        ? 'bg-black border-red-500/50 text-red-400 focus:border-red-500 focus:ring-red-500/50'
                        : 'bg-white border-red-600/50 text-gray-900 focus:border-red-600 focus:ring-red-600/50'
                    } focus:ring-2 focus:outline-none`}
                    placeholder="My Awesome Project"
                  />
                </div>
                <div>
                  <label className={`block text-sm font-semibold mb-2 font-mono ${
                    isDark ? 'text-red-400' : 'text-red-700'
                  }`}>First Name *</label>
                  <input
                    type="text"
                    required
                    value={createSpaceForm.name}
                    onChange={(e) => setCreateSpaceForm({ ...createSpaceForm, name: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl text-lg font-mono border-2 ${
                      isDark
                        ? 'bg-black border-red-500/50 text-red-400 focus:border-red-500 focus:ring-red-500/50'
                        : 'bg-white border-red-600/50 text-gray-900 focus:border-red-600 focus:ring-red-600/50'
                    } focus:ring-2 focus:outline-none`}
                    placeholder="John"
                  />
                </div>
                <div>
                  <label className={`block text-sm font-semibold mb-2 font-mono ${
                    isDark ? 'text-red-400' : 'text-red-700'
                  }`}>Email *</label>
                  <input
                    type="email"
                    required
                    value={createSpaceForm.email}
                    onChange={(e) => setCreateSpaceForm({ ...createSpaceForm, email: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl text-lg font-mono border-2 ${
                      isDark
                        ? 'bg-black border-red-500/50 text-red-400 focus:border-red-500 focus:ring-red-500/50'
                        : 'bg-white border-red-600/50 text-gray-900 focus:border-red-600 focus:ring-red-600/50'
                    } focus:ring-2 focus:outline-none`}
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <label className={`block text-sm font-semibold mb-2 font-mono ${
                    isDark ? 'text-red-400' : 'text-red-700'
                  }`}>Password *</label>
                  <input
                    type="password"
                    required
                    value={createSpaceForm.password}
                    onChange={(e) => setCreateSpaceForm({ ...createSpaceForm, password: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl text-lg font-mono border-2 ${
                      isDark
                        ? 'bg-black border-red-500/50 text-red-400 focus:border-red-500 focus:ring-red-500/50'
                        : 'bg-white border-red-600/50 text-gray-900 focus:border-red-600 focus:ring-red-600/50'
                    } focus:ring-2 focus:outline-none`}
                    placeholder="••••••••"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full px-6 py-3 rounded-xl font-bold text-lg font-mono disabled:opacity-50 border-2 transition-all ${
                    isDark
                      ? 'bg-red-600 text-white border-red-500 hover:bg-red-700 hover:shadow-[0_0_20px_rgba(220,38,38,0.5)]'
                      : 'bg-red-600 text-white border-red-700 hover:bg-red-700'
                  }`}
                >
                  {loading ? 'Creating...' : 'Create Space'}
                </button>
                <div className="pt-4 border-t border-red-500/30">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateSpace(false);
                      if (onCloseLogin) {
                        onCloseLogin();
                        setTimeout(() => {
                          if (externalShowLogin !== undefined) {
                            // External control
                            onCloseLogin();
                          } else {
                            setInternalShowLogin(true);
                          }
                        }, 100);
                      } else {
                        setInternalShowLogin(true);
                      }
                      setError('');
                    }}
                    className={`w-full text-sm font-mono ${
                      isDark ? 'text-red-400 hover:text-red-300' : 'text-red-600 hover:text-red-700'
                    }`}
                  >
                    Already have an account? Login →
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateSpace(false);
                    setError('');
                    setCreateSpaceForm({ space_name: '', name: '', email: '', password: '' });
                  }}
                  className={`w-full px-4 py-2 border-2 rounded-xl font-semibold font-mono transition-colors ${
                    isDark
                      ? 'border-red-500/50 text-red-400 hover:bg-red-500/10'
                      : 'border-red-600/50 text-red-600 hover:bg-red-50'
                  }`}
                >
                  ← Back
                </button>
              </form>
            </div>
          )}

          {/* Join Space Form */}
          {showJoinSpace && (
            <div className={`backdrop-blur-md rounded-2xl shadow-2xl p-8 border-2 ${
              isDark 
                ? 'bg-black/80 border-red-500/50' 
                : 'bg-white/95 border-red-600/50'
            }`}>
              <h2 className={`text-3xl font-bold mb-6 text-center font-mono ${
                isDark ? 'text-red-500' : 'text-red-600'
              }`}>Join Space</h2>
              {error && (
                <div className={`mb-4 p-4 rounded-lg border ${
                  isDark 
                    ? 'bg-red-900/30 text-red-400 border-red-500/50' 
                    : 'bg-red-100 text-red-700 border-red-300'
                }`}>{error}</div>
              )}
              <form onSubmit={handleJoinSpaceAndRegister} className="space-y-4">
                <div>
                  <label className={`block text-sm font-semibold mb-2 font-mono ${
                    isDark ? 'text-red-400' : 'text-red-700'
                  }`}>Invite Token *</label>
                  <input
                    type="text"
                    required
                    value={joinSpaceForm.token}
                    onChange={(e) => setJoinSpaceForm({ ...joinSpaceForm, token: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl text-lg font-mono border-2 ${
                      isDark
                        ? 'bg-black border-red-500/50 text-red-400 focus:border-red-500 focus:ring-red-500/50'
                        : 'bg-white border-red-600/50 text-gray-900 focus:border-red-600 focus:ring-red-600/50'
                    } focus:ring-2 focus:outline-none`}
                    placeholder="Enter invite token"
                  />
                </div>
                <div>
                  <label className={`block text-sm font-semibold mb-2 font-mono ${
                    isDark ? 'text-red-400' : 'text-red-700'
                  }`}>First Name *</label>
                  <input
                    type="text"
                    required
                    value={joinSpaceForm.name}
                    onChange={(e) => setJoinSpaceForm({ ...joinSpaceForm, name: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl text-lg font-mono border-2 ${
                      isDark
                        ? 'bg-black border-red-500/50 text-red-400 focus:border-red-500 focus:ring-red-500/50'
                        : 'bg-white border-red-600/50 text-gray-900 focus:border-red-600 focus:ring-red-600/50'
                    } focus:ring-2 focus:outline-none`}
                    placeholder="John"
                  />
                </div>
                <div>
                  <label className={`block text-sm font-semibold mb-2 font-mono ${
                    isDark ? 'text-red-400' : 'text-red-700'
                  }`}>Email *</label>
                  <input
                    type="email"
                    required
                    value={joinSpaceForm.email}
                    onChange={(e) => setJoinSpaceForm({ ...joinSpaceForm, email: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl text-lg font-mono border-2 ${
                      isDark
                        ? 'bg-black border-red-500/50 text-red-400 focus:border-red-500 focus:ring-red-500/50'
                        : 'bg-white border-red-600/50 text-gray-900 focus:border-red-600 focus:ring-red-600/50'
                    } focus:ring-2 focus:outline-none`}
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <label className={`block text-sm font-semibold mb-2 font-mono ${
                    isDark ? 'text-red-400' : 'text-red-700'
                  }`}>Password *</label>
                  <input
                    type="password"
                    required
                    value={joinSpaceForm.password}
                    onChange={(e) => setJoinSpaceForm({ ...joinSpaceForm, password: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl text-lg font-mono border-2 ${
                      isDark
                        ? 'bg-black border-red-500/50 text-red-400 focus:border-red-500 focus:ring-red-500/50'
                        : 'bg-white border-red-600/50 text-gray-900 focus:border-red-600 focus:ring-red-600/50'
                    } focus:ring-2 focus:outline-none`}
                    placeholder="••••••••"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full px-6 py-3 rounded-xl font-bold text-lg font-mono disabled:opacity-50 border-2 transition-all ${
                    isDark
                      ? 'bg-black text-red-500 border-red-500 hover:bg-gray-900 hover:shadow-[0_0_20px_rgba(220,38,38,0.5)]'
                      : 'bg-white text-red-600 border-red-600 hover:bg-gray-50'
                  }`}
                >
                  {loading ? 'Joining...' : 'Join Space'}
                </button>
                <div className="pt-4 border-t border-red-500/30">
                  <button
                    type="button"
                    onClick={() => {
                      setShowJoinSpace(false);
                      if (onCloseLogin) {
                        onCloseLogin();
                        setTimeout(() => {
                          if (externalShowLogin !== undefined) {
                            onCloseLogin();
                          } else {
                            setInternalShowLogin(true);
                          }
                        }, 100);
                      } else {
                        setInternalShowLogin(true);
                      }
                      setError('');
                    }}
                    className={`w-full text-sm font-mono ${
                      isDark ? 'text-red-400 hover:text-red-300' : 'text-red-600 hover:text-red-700'
                    }`}
                  >
                    Already have an account? Login →
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowJoinSpace(false);
                    setError('');
                    setJoinSpaceForm({ token: '', name: '', email: '', password: '' });
                  }}
                  className={`w-full px-4 py-2 border-2 rounded-xl font-semibold font-mono transition-colors ${
                    isDark
                      ? 'border-red-500/50 text-red-400 hover:bg-red-500/10'
                      : 'border-red-600/50 text-red-600 hover:bg-red-50'
                  }`}
                >
                  ← Back
                </button>
              </form>
            </div>
          )}

          {/* Login Form */}
          {showLogin && (
            <div className={`backdrop-blur-md rounded-2xl shadow-2xl p-8 border-2 ${
              isDark 
                ? 'bg-black/80 border-red-500/50' 
                : 'bg-white/95 border-red-600/50'
            }`}>
              <h2 className={`text-3xl font-bold mb-6 text-center font-mono ${
                isDark ? 'text-red-500' : 'text-red-600'
              }`}>Login</h2>
              {error && (
                <div className={`mb-4 p-4 rounded-lg border ${
                  isDark 
                    ? 'bg-red-900/30 text-red-400 border-red-500/50' 
                    : 'bg-red-100 text-red-700 border-red-300'
                }`}>{error}</div>
              )}
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className={`block text-sm font-semibold mb-2 font-mono ${
                    isDark ? 'text-red-400' : 'text-red-700'
                  }`}>Email</label>
                  <input
                    type="email"
                    required
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl text-lg font-mono border-2 ${
                      isDark
                        ? 'bg-black border-red-500/50 text-red-400 focus:border-red-500 focus:ring-red-500/50'
                        : 'bg-white border-red-600/50 text-gray-900 focus:border-red-600 focus:ring-red-600/50'
                    } focus:ring-2 focus:outline-none`}
                    placeholder="your@email.com"
                  />
                </div>
                <div>
                  <label className={`block text-sm font-semibold mb-2 font-mono ${
                    isDark ? 'text-red-400' : 'text-red-700'
                  }`}>Password</label>
                  <input
                    type="password"
                    required
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl text-lg font-mono border-2 ${
                      isDark
                        ? 'bg-black border-red-500/50 text-red-400 focus:border-red-500 focus:ring-red-500/50'
                        : 'bg-white border-red-600/50 text-gray-900 focus:border-red-600 focus:ring-red-600/50'
                    } focus:ring-2 focus:outline-none`}
                    placeholder="••••••••"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full px-6 py-3 rounded-xl font-bold text-lg font-mono disabled:opacity-50 border-2 transition-all ${
                    isDark
                      ? 'bg-red-600 text-white border-red-500 hover:bg-red-700 hover:shadow-[0_0_20px_rgba(220,38,38,0.5)]'
                      : 'bg-red-600 text-white border-red-700 hover:bg-red-700'
                  }`}
                >
                  {loading ? 'Logging in...' : 'Login'}
                </button>
                <div className="mt-4">
                  <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={() => setError('Google authentication failed')}
                    useOneTap
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (onCloseLogin) {
                      onCloseLogin();
                    } else {
                      setInternalShowLogin(false);
                    }
                    setError('');
                    setLoginForm({ email: '', password: '' });
                  }}
                  className={`w-full px-4 py-2 border-2 rounded-xl font-semibold font-mono transition-colors mt-4 ${
                    isDark
                      ? 'border-red-500/50 text-red-400 hover:bg-red-500/10'
                      : 'border-red-600/50 text-red-600 hover:bg-red-50'
                  }`}
                >
                  ← Back
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes matrix-rain {
          0% { transform: translateY(-100vh); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(100vh); opacity: 0; }
        }
        @keyframes slide-in {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        .animate-slide-in {
          animation: slide-in 0.5s ease-out;
        }
      `}</style>
    </div>
  );
}
