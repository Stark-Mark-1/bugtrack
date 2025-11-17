import { useState, useEffect, useRef } from 'react';
import { useTheme } from './ThemeProvider';

export default function BugKillerGame() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameActive, setGameActive] = useState(false);
  const [bugs, setBugs] = useState([]);
  const [level, setLevel] = useState(1);
  const [combo, setCombo] = useState(0);
  const [misses, setMisses] = useState(0);
  const [gameAreaRef, setGameAreaRef] = useState(null);
  const gameArea = useRef(null);
  const lastSpawnTime = useRef(0);
  const bugIdCounter = useRef(0);

  useEffect(() => {
    if (gameActive && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          const newTime = prev - 1;
          // Increase level every 5 seconds
          if (newTime > 0 && newTime % 5 === 0) {
            setLevel(Math.floor((30 - newTime) / 5) + 1);
          }
          return newTime;
        });
      }, 1000);

      return () => clearInterval(timer);
    } else if (timeLeft === 0) {
      setGameActive(false);
    }
  }, [gameActive, timeLeft]);

  // Spawn bugs with increasing difficulty
  useEffect(() => {
    if (gameActive && timeLeft > 0) {
      const spawnInterval = setInterval(() => {
        const spawnRate = Math.max(300, 1000 - (level * 100)); // Faster spawning as level increases
        const maxBugs = Math.min(15, 5 + level * 2); // More bugs at higher levels
        
        if (bugs.length < maxBugs) {
          const bugTypes = [
            { emoji: '🐛', points: 10, speed: 0.3 + (level * 0.1), size: 'normal' },
            { emoji: '🪲', points: 20, speed: 0.5 + (level * 0.15), size: 'normal' },
            { emoji: '🦗', points: 15, speed: 0.7 + (level * 0.2), size: 'small' },
            { emoji: '🐞', points: 30, speed: 0.4 + (level * 0.12), size: 'normal' },
            { emoji: '🪰', points: 25, speed: 0.8 + (level * 0.25), size: 'small' }
          ];
          
          // Higher levels have more difficult bugs
          const availableTypes = level > 3 
            ? bugTypes 
            : bugTypes.slice(0, Math.min(3, level + 1));
          
          const bugType = availableTypes[Math.floor(Math.random() * availableTypes.length)];
          
          const newBug = {
            id: bugIdCounter.current++,
            x: Math.random() * 90,
            y: Math.random() * 80,
            speed: bugType.speed,
            points: bugType.points,
            emoji: bugType.emoji,
            size: bugType.size,
            direction: Math.random() * Math.PI * 2, // Random direction
            life: 1,
            spawnTime: Date.now()
          };
          
          setBugs((prev) => [...prev, newBug]);
        }
      }, spawnRate);

      return () => clearInterval(spawnInterval);
    }
  }, [gameActive, timeLeft, bugs.length, level]);

  // Move bugs with more complex patterns
  useEffect(() => {
    if (gameActive) {
      const moveBugs = setInterval(() => {
        setBugs((prev) =>
          prev.map((bug) => {
            // Some bugs change direction randomly
            let newDirection = bug.direction;
            if (Math.random() < 0.1) {
              newDirection = Math.random() * Math.PI * 2;
            }
            
            // Calculate movement
            const speedMultiplier = 1 + (level * 0.1); // Faster at higher levels
            const dx = Math.cos(newDirection) * bug.speed * speedMultiplier;
            const dy = Math.sin(newDirection) * bug.speed * speedMultiplier;
            
            let newX = bug.x + dx;
            let newY = bug.y + dy;
            
            // Bounce off walls
            if (newX < 0 || newX > 90) {
              newDirection = Math.PI - newDirection;
              newX = Math.max(0, Math.min(90, newX));
            }
            if (newY < 0 || newY > 80) {
              newDirection = -newDirection;
              newY = Math.max(0, Math.min(80, newY));
            }
            
            // Some bugs move in zigzag patterns
            if (bug.emoji === '🪰' || bug.emoji === '🦗') {
              newDirection += 0.2 * Math.sin(Date.now() / 200);
            }
            
            return {
              ...bug,
              x: newX,
              y: newY,
              direction: newDirection
            };
          })
        );
      }, 50); // Faster update rate for smoother movement

      return () => clearInterval(moveBugs);
    }
  }, [gameActive, level]);

  // Auto-remove bugs after certain time (they escape!)
  useEffect(() => {
    if (gameActive) {
      const escapeInterval = setInterval(() => {
        setBugs((prev) => {
          const escaped = prev.filter(bug => {
            const age = Date.now() - bug.spawnTime;
            const escapeTime = 5000 - (level * 300); // Bugs escape faster at higher levels
            if (age > escapeTime) {
              setMisses(prev => prev + 1);
              return false; // Remove escaped bug
            }
            return true;
          });
          return escaped;
        });
      }, 500);

      return () => clearInterval(escapeInterval);
    }
  }, [gameActive, level]);

  const startGame = () => {
    setScore(0);
    setTimeLeft(30);
    setBugs([]);
    setGameActive(true);
    setLevel(1);
    setCombo(0);
    setMisses(0);
    bugIdCounter.current = 0;
  };

  const killBug = (bugId) => {
    const bug = bugs.find(b => b.id === bugId);
    if (!bug) return;
    
    // Calculate points with combo multiplier
    const comboMultiplier = Math.min(3, 1 + (combo * 0.1)); // Up to 3x multiplier
    const pointsEarned = Math.floor(bug.points * comboMultiplier);
    
    setScore((prev) => prev + pointsEarned);
    setCombo((prev) => prev + 1);
    
    // Some bugs split into smaller bugs (harder to catch)
    if (bug.emoji === '🐛' && level > 2 && Math.random() < 0.3) {
      const newBugs = [
        {
          id: bugIdCounter.current++,
          x: bug.x + (Math.random() - 0.5) * 10,
          y: bug.y + (Math.random() - 0.5) * 10,
          speed: bug.speed * 1.5,
          points: Math.floor(bug.points / 2),
          emoji: '🦗',
          size: 'small',
          direction: Math.random() * Math.PI * 2,
          life: 1,
          spawnTime: Date.now()
        },
        {
          id: bugIdCounter.current++,
          x: bug.x + (Math.random() - 0.5) * 10,
          y: bug.y + (Math.random() - 0.5) * 10,
          speed: bug.speed * 1.5,
          points: Math.floor(bug.points / 2),
          emoji: '🦗',
          size: 'small',
          direction: Math.random() * Math.PI * 2,
          life: 1,
          spawnTime: Date.now()
        }
      ];
      setBugs((prev) => [...prev.filter(b => b.id !== bugId), ...newBugs]);
    } else {
      setBugs((prev) => prev.filter((bug) => bug.id !== bugId));
    }
    
    // Reset combo if you miss (handled by escape timer)
  };

  // Reset combo after 2 seconds of no kills
  useEffect(() => {
    if (gameActive && combo > 0) {
      const comboTimeout = setTimeout(() => {
        setCombo(0);
      }, 2000);
      return () => clearTimeout(comboTimeout);
    }
  }, [gameActive, combo, bugs.length]);

  const getBugSize = (size) => {
    if (size === 'small') return 'text-2xl';
    return 'text-4xl';
  };

  return (
    <div className="space-y-4">
      <div className={`flex justify-between items-center font-mono ${
        isDark ? 'text-red-400' : 'text-red-600'
      }`}>
        <div className="text-lg font-bold">Score: {score}</div>
        <div className="text-lg font-bold">Level: {level}</div>
        <div className="text-lg font-bold">Time: {timeLeft}s</div>
      </div>
      
      <div className={`flex justify-between items-center text-sm font-mono ${
        isDark ? 'text-red-500/70' : 'text-red-700/70'
      }`}>
        <div>Combo: {combo > 0 ? `x${(1 + combo * 0.1).toFixed(1)}` : 'None'}</div>
        <div>Missed: {misses}</div>
        <div>Bugs: {bugs.length}</div>
      </div>

      <div
        ref={gameArea}
        className={`relative rounded-lg h-64 overflow-hidden border-2 ${
          isDark
            ? 'bg-gradient-to-br from-red-900/30 to-black border-red-500/50'
            : 'bg-gradient-to-br from-red-100 to-red-200 border-red-600/50'
        }`}
        style={{ minHeight: '256px' }}
      >
        {bugs.map((bug) => (
          <button
            key={bug.id}
            onClick={() => killBug(bug.id)}
            className={`absolute transform transition-transform hover:scale-125 active:scale-150 cursor-crosshair ${getBugSize(bug.size)}`}
            style={{
              left: `${bug.x}%`,
              top: `${bug.y}%`,
              transition: 'all 0.1s',
              filter: bug.size === 'small' ? 'blur(0.5px)' : 'none'
            }}
            title={`${bug.points} points`}
          >
            {bug.emoji}
          </button>
        ))}
        
        {/* Combo indicator */}
        {combo > 3 && (
          <div className={`absolute top-2 left-1/2 transform -translate-x-1/2 font-mono font-bold animate-pulse ${
            isDark ? 'text-red-500' : 'text-red-600'
          }`} style={{ textShadow: '0 0 10px rgba(220, 38, 38, 0.8)' }}>
            COMBO x{(1 + combo * 0.1).toFixed(1)}!
          </div>
        )}
        
        {!gameActive && bugs.length === 0 && (
          <div className={`absolute inset-0 flex items-center justify-center ${
            isDark ? 'text-red-400' : 'text-red-600'
          }`}>
            <div className="text-center">
              <p className={`text-2xl font-bold mb-2 font-mono ${
                isDark ? 'text-red-500' : 'text-red-600'
              }`}>Ready to kill some bugs?</p>
              <p className={`text-sm mb-4 font-mono ${
                isDark ? 'text-red-500/70' : 'text-red-700/70'
              }`}>
                Higher levels = faster bugs, more spawns, and escaping bugs!
              </p>
              <button
                onClick={startGame}
                className={`px-6 py-3 rounded-lg font-bold font-mono border-2 transition-all ${
                  isDark
                    ? 'bg-red-600 text-white border-red-500 hover:bg-red-700 hover:shadow-[0_0_15px_rgba(220,38,38,0.5)]'
                    : 'bg-red-600 text-white border-red-700 hover:bg-red-700'
                }`}
              >
                Start Game
              </button>
            </div>
          </div>
        )}
        
        {timeLeft === 0 && !gameActive && bugs.length === 0 && (
          <div className={`absolute inset-0 flex items-center justify-center ${
            isDark ? 'bg-black/70 text-red-400' : 'bg-black/50 text-red-600'
          }`}>
            <div className="text-center">
              <p className={`text-3xl font-bold mb-2 font-mono ${
                isDark ? 'text-red-500' : 'text-red-600'
              }`}>Game Over!</p>
              <p className={`text-xl mb-1 font-mono ${
                isDark ? 'text-red-400' : 'text-red-700'
              }`}>Final Score: {score}</p>
              <p className={`text-sm mb-1 font-mono ${
                isDark ? 'text-red-500/70' : 'text-red-700/70'
              }`}>Level Reached: {level}</p>
              <p className={`text-sm mb-1 font-mono ${
                isDark ? 'text-red-500/70' : 'text-red-700/70'
              }`}>Bugs Missed: {misses}</p>
              <p className={`text-sm mb-4 font-mono ${
                isDark ? 'text-red-500/70' : 'text-red-700/70'
              }`}>Accuracy: {score > 0 || misses > 0 ? Math.round((score / (score + misses * 10)) * 100) : 0}%</p>
              <button
                onClick={startGame}
                className={`px-6 py-3 rounded-lg font-bold font-mono border-2 transition-all ${
                  isDark
                    ? 'bg-red-600 text-white border-red-500 hover:bg-red-700 hover:shadow-[0_0_15px_rgba(220,38,38,0.5)]'
                    : 'bg-red-600 text-white border-red-700 hover:bg-red-700'
                }`}
              >
                Play Again
              </button>
            </div>
          </div>
        )}
      </div>

      <div className={`text-xs font-mono text-center space-y-1 ${
        isDark ? 'text-red-500/70' : 'text-red-700/70'
      }`}>
        <p>🎯 Click bugs to eliminate them! Build combos for bonus points!</p>
        <p>⚡ Bugs escape if you don't catch them in time! Higher levels = faster & more bugs!</p>
        <p>💥 Some bugs split into smaller, faster bugs when killed!</p>
      </div>
    </div>
  );
}
