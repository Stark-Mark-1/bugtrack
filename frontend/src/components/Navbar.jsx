import { useTheme } from './ThemeProvider';

export default function Navbar({ onSignInClick }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 border-b-2 ${
      isDark 
        ? 'bg-black/90 backdrop-blur-sm border-red-500/30' 
        : 'bg-white/90 backdrop-blur-sm border-red-600/30'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-4">
            <h1 className={`text-xl font-bold font-mono ${
              isDark ? 'text-red-500' : 'text-red-600'
            }`} style={isDark ? { textShadow: '0 0 10px rgba(220, 38, 38, 0.5)' } : {}}>
              🐛 BugTag
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={toggleTheme}
              className={`px-3 py-1 text-sm font-mono border-2 rounded transition-all ${
                isDark
                  ? 'border-red-500/50 text-red-400 hover:bg-red-500/10'
                  : 'border-red-600/50 text-red-600 hover:bg-red-50'
              }`}
            >
              {isDark ? '☀️ Light' : '🌙 Dark'}
            </button>
            <button
              onClick={onSignInClick}
              className={`px-4 py-2 font-mono border-2 rounded transition-all ${
                isDark
                  ? 'bg-red-600 text-white border-red-500 hover:bg-red-700 hover:shadow-[0_0_15px_rgba(220,38,38,0.5)]'
                  : 'bg-red-600 text-white border-red-700 hover:bg-red-700'
              }`}
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

