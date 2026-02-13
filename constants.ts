import { LevelConfig, Theme, GameThemeMode } from './types';

export const COLORS = {
  // Default fallbacks and shared colors
  player: '#fbbf24',     // Amber 400
  playerDark: '#d97706', // Amber 600
  enemy: ['#f472b6', '#22d3ee', '#a78bfa'], // Pink, Cyan, Violet
  coin: '#fcd34d'
};

export const PLAYER_COLORS = [
  { name: 'Yellow', value: '#fbbf24' },
  { name: 'Red', value: '#ef4444' },
  { name: 'Green', value: '#22c55e' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Purple', value: '#a855f7' }
];

export const TILE_SIZE = 40; 
export const GAME_SPEED = 60;

// Global Visual Styles
export const VISUAL_STYLES: Record<GameThemeMode, Theme> = {
  light: {
    background: '#f0f9ff', // Sky 50
    wall: '#6366f1',       // Indigo 500
    wallDark: '#4338ca',   // Indigo 700
    text: '#1e293b'
  },
  dark: {
    background: '#0f172a', // Slate 900
    wall: '#334155',       // Slate 700
    wallDark: '#1e293b',   // Slate 800
    text: '#f8fafc'
  },
  evil: {
    background: '#1a0505', // Very dark red/black
    wall: '#ef4444',       // Red 500 (Base for fire)
    wallDark: '#7f1d1d',   // Red 900
    text: '#fecaca',
    isEvil: true
  }
};

const WORD_POOL = [
  { word: "PIG", hint: "Makes a snorting sound!", emoji: "🐷" },
  { word: "CAT", hint: "Loves to chase mice!", emoji: "🐱" },
  { word: "BED", hint: "You sleep on this!", emoji: "🛏️" },
  { word: "DOG", hint: "Man's best friend!", emoji: "🐶" },
  { word: "SUN", hint: "Shines in the sky!", emoji: "☀️" },
  { word: "BUS", hint: "Takes you to school!", emoji: "🚌" },
  { word: "COW", hint: "Makes milk!", emoji: "🐮" },
  { word: "ANT", hint: "Tiny insect!", emoji: "🐜" },
  { word: "FOX", hint: "Clever wild animal!", emoji: "🦊" },
  { word: "HAT", hint: "You wear it on your head!", emoji: "🎩" },
  { word: "BUG", hint: "Crawling creature!", emoji: "🪲" },
  { word: "BAT", hint: "Flies at night!", emoji: "🦇" },
  { word: "BOX", hint: "Put toys in it!", emoji: "📦" },
  { word: "CAR", hint: "Vroom vroom!", emoji: "🚗" },
  { word: "KEY", hint: "Opens doors!", emoji: "🔑" },
  { word: "EGG", hint: "Laid by chickens!", emoji: "🥚" },
  { word: "JAM", hint: "Sweet on toast!", emoji: "🍓" },
  { word: "MAP", hint: "Shows you the way!", emoji: "🗺️" },
  { word: "PAN", hint: "Cook food in this!", emoji: "🍳" },
  { word: "ZOO", hint: "Where wild animals live!", emoji: "🦓" }
];

// Added tunnels (.) at edges of row 6
const MAP_TEMPLATES = {
  OPEN: [
    "####################",
    "#S.................#",
    "#.##.##########.##.#",
    "#.#..............#.#",
    "#.################.#",
    "#..................#",
    "....................", // Tunnel
    "#.#.#..........#.#.#",
    "#.#.#.##.##.##.#.#.#",
    "#......#....#......#",
    "#.####.#.##.#.####.#",
    "#..................#",
    "####################",
  ],
  ROOMS: [
    "####################",
    "#S.......##........#",
    "#.######.##.######.#",
    "#.#..............#.#",
    "#.###.###..###.###.#",
    "#.....#......#.....#",
    "......#.####.#......", // Tunnel
    "#.....#......#.....#",
    "#.###.###..###.###.#",
    "#.#..............#.#",
    "#.######.##.######.#",
    "#........##........#",
    "####################",
  ],
  CITY: [
    "####################",
    "#S#....#....#....#.#",
    "#.#.##.#.##.#.##.#.#",
    "#..................#",
    "#.##.##.####.##.##.#",
    "#....#...##...#....#",
    "####.###.##.###.####", // No tunnel on this specific map style usually, but lets add one
    "#....#...##...#....#",
    "#.##.##.####.##.##.#",
    "#..................#",
    "#.#.##.#.##.#.##.#.#",
    "#.#....#....#....#.#",
    "####################",
  ]
};

// Modify CITY to have a tunnel for variety
const MAP_CITY_TUNNEL = [
    "####################",
    "#S#....#....#....#.#",
    "#.#.##.#.##.#.##.#.#",
    "#..................#",
    "#.##.##.####.##.##.#",
    ".....#...##...#.....", // Tunnel
    "####.###.##.###.####",
    "#....#...##...#....#",
    "#.##.##.####.##.##.#",
    "#..................#",
    "#.#.##.#.##.#.##.#.#",
    "#.#....#....#....#.#",
    "####################",
];

export const generateLevels = (): LevelConfig[] => {
  // Shuffle words
  const shuffledWords = [...WORD_POOL].sort(() => 0.5 - Math.random());
  
  // Create 5 levels
  return Array.from({ length: 5 }).map((_, i) => {
    const wordData = shuffledWords[i];
    let map = MAP_TEMPLATES.OPEN;
    let enemyCount = 2;
    let enemySpeed = 2;

    // Difficulty scaling
    if (i === 1) { map = MAP_TEMPLATES.ROOMS; enemyCount = 2; enemySpeed = 2.5; }
    if (i === 2) { map = MAP_CITY_TUNNEL; enemyCount = 3; enemySpeed = 3; }
    if (i === 3) { map = MAP_TEMPLATES.ROOMS; enemyCount = 3; enemySpeed = 3.5; }
    if (i === 4) { map = MAP_TEMPLATES.OPEN; enemyCount = 4; enemySpeed = 4; }

    return {
      id: i + 1,
      word: wordData.word,
      hint: wordData.hint,
      emoji: wordData.emoji,
      map: map,
      enemySpeed,
      enemyCount,
      // The actual theme will be overridden by the global game state theme
      theme: VISUAL_STYLES.light 
    };
  });
};