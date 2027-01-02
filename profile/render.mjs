import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Optional dependencies with fallbacks
let getIcon;
try {
  const simpleIcons = await import('simple-icons');
  getIcon = simpleIcons.getIcon;
} catch {
  getIcon = null;
  console.warn('simple-icons not available, using fallback icons');
}

let subsetFont;
try {
  const subsetFontModule = await import('subset-font');
  subsetFont = subsetFontModule.subsetFont;
} catch {
  subsetFont = null;
  console.warn('subset-font not available, using system fonts');
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROFILE_DIR = __dirname;
const CONFIG_PATH = path.join(PROFILE_DIR, 'config.json');
const DATA_PATH = path.join(PROFILE_DIR, 'data', 'github.json');
const CARDS_DIR = path.join(PROFILE_DIR, 'cards');
const README_PATH = path.join(PROFILE_DIR, '..', 'README.md');

const FULL_WIDTH = 1280;
const HALF_WIDTH = 630;
const CARD_HEIGHTS = {
  header: 420,
  about: 300,
  stack: 200,
  stats: 320,
  languages: 320,
  streak: 400,
  projectsHeader: 120,
  project: 280,
  links: 120,
  footer: 120
};

const ANIMATION_DURATIONS = {
  build: 2000,
  hold: 8000,
  clear: 1500,
  total: 11500
};

function readConfig() {
  return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
}

function readData() {
  try {
    return JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'));
  } catch {
    return { sampleData: true, contributions: { days: [], totalContributions: 0, currentStreak: 0, longestStreak: 0 }, stats: {}, languages: {}, repos: [] };
  }
}

function getColors(theme) {
  return readConfig().colors[theme];
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function createSvg(width, height, theme, content, animationStyle = '') {
  const colors = getColors(theme);
  const reducedMotion = `
    @media (prefers-reduced-motion: reduce) {
      .animated { animation: none !important; opacity: 1 !important; transform: none !important; }
      .square { opacity: 1 !important; }
    }
  `;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img">
  <defs>
    <style><![CDATA[
      ${animationStyle}
      ${reducedMotion}
    ]]></style>
  </defs>
  <rect width="${width}" height="${height}" fill="${colors.card}" rx="12"/>
  <rect width="${width}" height="${height}" fill="none" stroke="${colors.border}" stroke-width="2" rx="12"/>
  ${content}
</svg>`;
}

function base64Font() {
  // JetBrains Mono subset - we'll generate a minimal subset
  // For now, return a placeholder - in production, use subset-font
  return '';
}

async function generateFontSubset(text) {
  try {
    // This would use subset-font in production
    // For now, we'll use system fonts via CSS
    return '';
  } catch {
    return '';
  }
}

// ===== CARD 1: HEADER =====
function renderHeaderCard(config, data, theme) {
  const colors = getColors(theme);
  const { headerName, role, location } = config;
  const isSample = data.sampleData;

  // 40x40 grid for avatar
  const gridSize = 40;
  const squareSize = 8;
  const avatarSize = gridSize * squareSize; // 320
  const avatarX = 60;
  const avatarY = 50;

  // Name in 5x7 pixel font on grid
  const nameGridCols = headerName.length * 5 + (headerName.length - 1);
  const nameGridRows = 7;
  const nameSquareSize = 12;
  const nameGridWidth = nameGridCols * nameSquareSize;
  const nameGridHeight = nameGridRows * nameSquareSize;
  const nameX = avatarX + avatarSize + 80;
  const nameY = 80;

  let squares = '';
  let nameSquares = '';
  let animationStyle = '';

  // Avatar squares - random contribution graph initially
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      const delay = (row * gridSize + col) * 2;
      const shadeIndex = Math.floor(Math.random() * 5);
      squares += `<rect class="square avatar-square" x="${avatarX + col * squareSize}" y="${avatarY + row * squareSize}" width="${squareSize}" height="${squareSize}" rx="1" fill="${colors.squares[shadeIndex]}" style="animation-delay: ${delay}ms"/>`;
    }
  }

  // Name grid - 5x7 pixel font representation
  const pixelFont = {
    'C': [
      '11111',
      '10001',
      '10000',
      '10000',
      '10000',
      '10001',
      '11111'
    ],
    'a': [
      '00000',
      '00000',
      '11110',
      '10001',
      '11111',
      '10001',
      '10001'
    ],
    'r': [
      '00000',
      '00000',
      '11110',
      '10001',
      '11110',
      '10000',
      '10000'
    ],
    'l': [
      '11110',
      '10000',
      '10000',
      '10000',
      '10000',
      '10001',
      '11111'
    ],
    't': [
      '00100',
      '00100',
      '01110',
      '00100',
      '00100',
      '00101',
      '01110'
    ],
    'o': [
      '00000',
      '00000',
      '11110',
      '10001',
      '10001',
      '10001',
      '11110'
    ],
    'n': [
      '00000',
      '00000',
      '11110',
      '10001',
      '10001',
      '10001',
      '10001'
    ],
    'A': [
      '01110',
      '10001',
      '10001',
      '11111',
      '10001',
      '10001',
      '10001'
    ],
    'I': [
      '11111',
      '00100',
      '00100',
      '00100',
      '00100',
      '00100',
      '11111'
    ],
    'E': [
      '11111',
      '10000',
      '10000',
      '11110',
      '10000',
      '10000',
      '11111'
    ],
    'N': [
      '10001',
      '11001',
      '10101',
      '10011',
      '10001',
      '10001',
      '10001'
    ],
    'G': [
      '01111',
      '10000',
      '10000',
      '10111',
      '10001',
      '10001',
      '01111'
    ],
    ' ': [
      '00000',
      '00000',
      '00000',
      '00000',
      '00000',
      '00000',
      '00000'
    ]
  };

  let charIndex = 0;
  for (const char of headerName.toUpperCase()) {
    const glyph = pixelFont[char] || pixelFont[' '];
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 5; col++) {
        if (glyph[row][col] === '1') {
          const delay = (charIndex * 35 + row * 5 + col) * 8;
          nameSquares += `<rect class="square name-square" x="${nameX + charIndex * 6 * nameSquareSize + col * nameSquareSize}" y="${nameY + row * nameSquareSize}" width="${nameSquareSize}" height="${nameSquareSize}" rx="1" fill="${colors.squares[4]}" style="opacity: 0; animation: popIn 400ms ease-out ${delay}ms forwards, sweep 3000ms ease-in-out ${delay + 500}ms infinite"/>`;
        }
      }
    }
    charIndex++;
  }

  animationStyle = `
    @keyframes popIn {
      0% { opacity: 0; transform: scale(0.5); }
      100% { opacity: 1; transform: scale(1); }
    }
    @keyframes sweep {
      0%, 100% { filter: brightness(1); }
      50% { filter: brightness(1.3); }
    }
    @keyframes avatarBuild {
      0% { opacity: 0.3; }
      50% { opacity: 1; }
      100% { opacity: 0.3; }
    }
    .avatar-square { animation: avatarBuild 10s ease-in-out infinite; }
  `;

  const roleY = nameY + nameGridHeight + 30;
  const locationY = roleY + 35;

  return createSvg(FULL_WIDTH, CARD_HEIGHTS.header, theme, `
    ${squares}
    ${nameSquares}
    <text x="${nameX}" y="${roleY}" font-family="JetBrains Mono, monospace" font-size="28" fill="${colors.text}" font-weight="600">${escapeXml(role)}</text>
    <text x="${nameX}" y="${locationY}" font-family="JetBrains Mono, monospace" font-size="20" fill="${colors.secondaryText}">${escapeXml(location)}</text>
    ${isSample ? `<text x="${FULL_WIDTH - 140}" y="${CARD_HEIGHTS.header - 20}" font-family="JetBrains Mono, monospace" font-size="12" fill="${colors.secondaryText}" opacity="0.7">Sample data</text>` : ''}
  `, animationStyle);
}

// ===== CARD 2: ABOUT =====
function renderAboutCard(config, data, theme) {
  const colors = getColors(theme);
  const { about } = config;
  const isSample = data.sampleData;

  let content = '';
  let animationStyle = '';
  let y = 50;

  // Git log --graph style
  about.forEach((msg, i) => {
    const isHead = i === 0;
    const hash = Array.from(msg).reduce((acc, ch) => ((acc << 5) - acc + ch.charCodeAt(0)) & 0xffffffff, 0).toString(16).slice(0, 7);
    const date = new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const delay = i * 300;

    // Branch line
    const lineX = 80;
    const dotX = 60;
    const msgX = 110;

    content += `
      <g style="animation: slideIn 500ms ease-out ${delay}ms forwards; opacity: 0;">
        <circle cx="${dotX}" cy="${y + 12}" r="5" fill="${colors.squares[4]}"/>
        ${i < about.length - 1 ? `<line x1="${dotX}" y1="${y + 17}" x2="${dotX}" y2="${y + 57}" stroke="${colors.squares[3]}" stroke-width="2" stroke-dasharray="4,4"/>` : ''}
        <text x="${msgX}" y="${y + 16}" font-family="JetBrains Mono, monospace" font-size="14" fill="${colors.text}">${escapeXml(hash)}</text>
        <text x="${msgX + 80}" y="${y + 16}" font-family="JetBrains Mono, monospace" font-size="14" fill="${colors.secondaryText}">${escapeXml(msg.slice(0, 80))}${msg.length > 80 ? '...' : ''}</text>
        <text x="${FULL_WIDTH - 160}" y="${y + 16}" font-family="JetBrains Mono, monospace" font-size="12" fill="${colors.secondaryText}" opacity="0.7">${date}</text>
        ${isHead ? `<text x="${msgX}" y="${y - 8}" font-family="JetBrains Mono, monospace" font-size="12" fill="${colors.squares[4]}" font-weight="bold">(HEAD → main)</text>` : ''}
      </g>
    `;
    y += 60;
  });

  animationStyle = `
    @keyframes slideIn {
      0% { opacity: 0; transform: translateX(-20px); }
      100% { opacity: 1; transform: translateX(0); }
    }
  `;

  return createSvg(FULL_WIDTH, CARD_HEIGHTS.about, theme, content, animationStyle);
}

// ===== CARD 3: STACK =====
function renderStackCard(config, data, theme) {
  const colors = getColors(theme);
  const { stack } = config;
  const isSample = data.sampleData;

  const tilesPerRow = 8;
  const tileSize = 70;
  const gap = 16;
  const startX = (FULL_WIDTH - (tilesPerRow * (tileSize + gap) - gap)) / 2;
  const startY = 40;

  let content = '';
  let animationStyle = '';

  stack.forEach((tool, i) => {
    const row = Math.floor(i / tilesPerRow);
    const col = i % tilesPerRow;
    const x = startX + col * (tileSize + gap);
    const y = startY + row * (tileSize + gap);
    const delay = i * 150;

    // Try to get icon from simple-icons
    let iconSvg = '';
    try {
      const icon = getIcon(tool.toLowerCase().replace(/[^a-z0-9]/g, '-'));
      if (icon) {
        iconSvg = `<svg x="${x + 10}" y="${y + 10}" width="${tileSize - 20}" height="${tileSize - 20}" viewBox="0 0 24 24" fill="${colors.text}"><path d="${icon.path}"/></svg>`;
      }
    } catch {
      // Fallback: draw simple square with first letter
      iconSvg = `<text x="${x + tileSize/2}" y="${y + tileSize/2 + 6}" font-family="JetBrains Mono, monospace" font-size="20" fill="${colors.text}" text-anchor="middle" dominant-baseline="middle">${escapeXml(tool[0])}</text>`;
    }

    content += `
      <g style="animation: flipIn 600ms ease-out ${delay}ms forwards; opacity: 0; transform-origin: center center;">
        <rect x="${x}" y="${y}" width="${tileSize}" height="${tileSize}" rx="8" fill="${colors.card}" stroke="${colors.border}" stroke-width="1.5"/>
        ${iconSvg}
        <text x="${x + tileSize/2}" y="${y + tileSize - 12}" font-family="JetBrains Mono, monospace" font-size="11" fill="${colors.secondaryText}" text-anchor="middle">${escapeXml(tool)}</text>
      </g>
    `;
  });

  animationStyle = `
    @keyframes flipIn {
      0% { opacity: 0; transform: rotateY(90deg) scale(0.8); }
      100% { opacity: 1; transform: rotateY(0) scale(1); }
    }
  `;

  return createSvg(FULL_WIDTH, CARD_HEIGHTS.stack, theme, content, animationStyle);
}

// ===== CARD 4: STATS =====
function renderStatsCard(config, data, theme) {
  const colors = getColors(theme);
  const { stats } = data;
  const isSample = data.sampleData;

  const statItems = [
    { label: 'Commits', value: stats.commits || 0 },
    { label: 'Pull Requests', value: stats.pullRequests || 0 },
    { label: 'Issues', value: stats.issues || 0 },
    { label: 'Stars', value: stats.stars || 0 },
    { label: 'Repos', value: stats.repos || 0 }
  ];

  const maxVal = Math.max(...statItems.map(s => s.value), 1);
  const logMax = Math.log10(maxVal + 1);
  const towerMaxHeight = 200;
  const towerWidth = 80;
  const gap = 30;
  const startX = (HALF_WIDTH - (5 * (towerWidth + gap) - gap)) / 2;
  const baseY = 280;

  let content = '';
  let animationStyle = '';

  statItems.forEach((item, i) => {
    const logVal = Math.log10(item.value + 1);
    const height = (logVal / logMax) * towerMaxHeight;
    const x = startX + i * (towerWidth + gap);
    const delay = i * 200;

    // Tower blocks (each block = 10 units)
    const blockCount = Math.max(1, Math.ceil(height / 15));
    let blocks = '';
    for (let b = 0; b < blockCount; b++) {
      const blockH = height / blockCount;
      const blockY = baseY - (b + 1) * blockH;
      const shadeIndex = Math.min(4, Math.floor((b / blockCount) * 5));
      blocks += `<rect class="stat-block" x="${x + 10}" y="${blockY}" width="${towerWidth - 20}" height="${blockH - 2}" rx="2" fill="${colors.squares[shadeIndex]}" style="animation: dropIn 400ms cubic-bezier(0.34, 1.56, 0.64, 1) ${delay + b * 80}ms forwards; opacity: 0; transform: translateY(100px);"/>`;
    }

    content += `
      <g>
        ${blocks}
        <text x="${x + towerWidth/2}" y="${baseY + 35}" font-family="JetBrains Mono, monospace" font-size="24" fill="${colors.text}" text-anchor="middle" font-weight="bold">${item.value.toLocaleString()}</text>
        <text x="${x + towerWidth/2}" y="${baseY + 60}" font-family="JetBrains Mono, monospace" font-size="13" fill="${colors.secondaryText}" text-anchor="middle">${escapeXml(item.label)}</text>
      </g>
    `;
  });

  animationStyle = `
    @keyframes dropIn {
      0% { opacity: 0; transform: translateY(100px); }
      100% { opacity: 1; transform: translateY(0); }
    }
  `;

  return createSvg(HALF_WIDTH, CARD_HEIGHTS.stats, theme, content, animationStyle);
}

// ===== CARD 5: LANGUAGES =====
function renderLanguagesCard(config, data, theme) {
  const colors = getColors(theme);
  const { languages } = data;
  const isSample = data.sampleData;

  const gridSize = 10;
  const squareSize = 28;
  const gap = 4;
  const gridWidth = gridSize * (squareSize + gap) - gap;
  const startX = (HALF_WIDTH - gridWidth) / 2;
  const startY = 50;

  // Sort languages by percentage
  const sortedLangs = Object.entries(languages)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  let content = '';
  let animationStyle = '';
  let filled = 0;
  const totalPercent = sortedLangs.reduce((sum, [, v]) => sum + v, 0) || 100;

  sortedLangs.forEach(([lang, percent], li) => {
    const count = Math.max(1, Math.round((percent / totalPercent) * 100));
    const langColors = [
      '#e34c26', '#f1e05a', '#3572A5', '#f7df1e', '#563d7c',
      '#b07219', '#3178c6', '#00ADD8', '#e34c26', '#6e4c13'
    ];

    for (let i = 0; i < count && filled < 100; i++) {
      const row = Math.floor(filled / gridSize);
      const col = filled % gridSize;
      const x = startX + col * (squareSize + gap);
      const y = startY + row * (squareSize + gap);
      const delay = filled * 30;

      content += `<rect class="lang-square" x="${x}" y="${y}" width="${squareSize}" height="${squareSize}" rx="4" fill="${langColors[li % langColors.length]}" style="animation: scaleIn 300ms ease-out ${delay}ms forwards; opacity: 0; transform: scale(0); transform-origin: center;"/>`;
      filled++;
    }
  });

  // Legend
  let legendY = startY + gridSize * (squareSize + gap) + 20;
  sortedLangs.slice(0, 6).forEach(([lang, percent], i) => {
    const langColors = [
      '#e34c26', '#f1e05a', '#3572A5', '#f7df1e', '#563d7c',
      '#b07219', '#3178c6', '#00ADD8', '#e34c26', '#6e4c13'
    ];
    content += `
      <rect x="60" y="${legendY}" width="16" height="16" rx="3" fill="${langColors[i % langColors.length]}"/>
      <text x="85" y="${legendY + 12}" font-family="JetBrains Mono, monospace" font-size="12" fill="${colors.text}">${escapeXml(lang)} ${percent}%</text>
    `;
    legendY += 22;
  });

  animationStyle = `
    @keyframes scaleIn {
      0% { opacity: 0; transform: scale(0); }
      100% { opacity: 1; transform: scale(1); }
    }
  `;

  return createSvg(HALF_WIDTH, CARD_HEIGHTS.languages, theme, content, animationStyle);
}

// ===== CARD 6: STREAK =====
function renderStreakCard(config, data, theme) {
  const colors = getColors(theme);
  const { contributions } = data;
  const { days, currentStreak, longestStreak, totalContributions } = contributions;
  const isSample = data.sampleData;

  const cellSize = 12;
  const gap = 2;
  const weeks = 53;
  const startX = 60;
  const startY = 50;

  let content = '';
  let animationStyle = '';

  // Full year grid
  for (let week = 0; week < weeks; week++) {
    for (let day = 0; day < 7; day++) {
      const x = startX + week * (cellSize + gap);
      const y = startY + day * (cellSize + gap);
      const idx = week * 7 + day;
      const dayData = days[idx];
      const count = dayData ? dayData.count : 0;
      const shadeIndex = Math.min(4, count > 0 ? Math.min(4, Math.floor(count / 3)) : 0);
      const delay = idx * 5;

      content += `<rect class="streak-cell" x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="2" fill="${colors.squares[shadeIndex]}" style="animation: popIn 200ms ease-out ${delay}ms forwards; opacity: 0.3;"/>`;
    }
  }

  // Highlight longest streak
  if (days.length > 0) {
    let maxStreak = 0;
    let maxStreakEnd = -1;
    let current = 0;

    days.forEach((d, i) => {
      if (d.count > 0) {
        current++;
        if (current > maxStreak) {
          maxStreak = current;
          maxStreakEnd = i;
        }
      } else {
        current = 0;
      }
    });

    if (maxStreak > 0) {
      for (let i = maxStreakEnd - maxStreak + 1; i <= maxStreakEnd; i++) {
        const week = Math.floor(i / 7);
        const day = i % 7;
        const x = startX + week * (cellSize + gap);
        const y = startY + day * (cellSize + gap);
        content += `<rect class="streak-highlight" x="${x - 1}" y="${y - 1}" width="${cellSize + 2}" height="${cellSize + 2}" rx="2" fill="none" stroke="${colors.squares[4]}" stroke-width="2" style="animation: pulse 1000ms ease-in-out ${i * 50}ms infinite;"/>`;
      }
    }
  }

  // Stats on the right
  const statsX = startX + weeks * (cellSize + gap) + 40;
  const statsY = startY + 50;

  content += `
    <text x="${statsX}" y="${statsY}" font-family="JetBrains Mono, monospace" font-size="14" fill="${colors.secondaryText}">Total Contributions</text>
    <text x="${statsX}" y="${statsY + 30}" font-family="JetBrains Mono, monospace" font-size="36" fill="${colors.text}" font-weight="bold">${totalContributions.toLocaleString()}</text>
    <text x="${statsX}" y="${statsY + 70}" font-family="JetBrains Mono, monospace" font-size="14" fill="${colors.secondaryText}">Current Streak</text>
    <text x="${statsX}" y="${statsY + 100}" font-family="JetBrains Mono, monospace" font-size="28" fill="${colors.squares[4]}" font-weight="bold">${currentStreak} days</text>
    <text x="${statsX}" y="${statsY + 140}" font-family="JetBrains Mono, monospace" font-size="14" fill="${colors.secondaryText}">Longest Streak</text>
    <text x="${statsX}" y="${statsY + 170}" font-family="JetBrains Mono, monospace" font-size="28" fill="${colors.squares[3]}" font-weight="bold">${longestStreak} days</text>
  `;

  animationStyle = `
    @keyframes popIn {
      0% { opacity: 0.3; transform: scale(0.5); }
      100% { opacity: 1; transform: scale(1); }
    }
    @keyframes pulse {
      0%, 100% { opacity: 0.5; }
      50% { opacity: 1; }
    }
  `;

  return createSvg(FULL_WIDTH, CARD_HEIGHTS.streak, theme, content, animationStyle);
}

// ===== CARD 7: PROJECTS HEADER =====
function renderProjectsHeaderCard(config, data, theme) {
  const colors = getColors(theme);
  const isSample = data.sampleData;

  const content = `
    <text x="${HALF_WIDTH}" y="70" font-family="JetBrains Mono, monospace" font-size="32" fill="${colors.text}" text-anchor="middle" font-weight="bold">Featured Projects</text>
    <text x="${HALF_WIDTH}" y="100" font-family="JetBrains Mono, monospace" font-size="14" fill="${colors.secondaryText}" text-anchor="middle">Pinned repositories</text>
  `;

  return createSvg(FULL_WIDTH, CARD_HEIGHTS.projectsHeader, theme, content, '');
}

// ===== CARD 8: PROJECT CARDS =====
function renderProjectCard(config, project, index, theme) {
  const colors = getColors(theme);
  const { name, url, description, language, tags } = project;
  const isSample = !config.projects || config.projects.length < 4;

  let content = '';
  let animationStyle = '';

  // Language color
  const langColors = {
    'TypeScript': '#3178c6',
    'Python': '#3572A5',
    'JavaScript': '#f1e05a',
    'CSS': '#563d7c',
    'Java': '#b07219',
    'C': '#555555'
  };
  const langColor = langColors[language] || '#888';

  const delay = index * 200;

  content += `
    <g style="animation: slideUp 500ms ease-out ${delay}ms forwards; opacity: 0; transform: translateY(20px);">
      <text x="40" y="50" font-family="JetBrains Mono, monospace" font-size="22" fill="${colors.text}" font-weight="bold">${escapeXml(name)}</text>
      <text x="40" y="85" font-family="JetBrains Mono, monospace" font-size="14" fill="${colors.secondaryText}">${escapeXml(description.slice(0, 100))}${description.length > 100 ? '...' : ''}</text>
      <circle cx="40" cy="130" r="6" fill="${langColor}"/>
      <text x="55" y="135" font-family="JetBrains Mono, monospace" font-size="13" fill="${colors.secondaryText}">${escapeXml(language)}</text>
  `;

  // Tags
  let tagX = 40;
  tags.forEach((tag, ti) => {
    const tagWidth = tag.length * 8 + 16;
    content += `
      <rect x="${tagX}" y="155" width="${tagWidth}" height="24" rx="12" fill="${colors.squares[1]}" stroke="${colors.border}" stroke-width="1"/>
      <text x="${tagX + tagWidth/2}" y="171" font-family="JetBrains Mono, monospace" font-size="11" fill="${colors.text}" text-anchor="middle">${escapeXml(tag)}</text>
    `;
    tagX += tagWidth + 10;
  });

  content += `</g>`;

  animationStyle = `
    @keyframes slideUp {
      0% { opacity: 0; transform: translateY(20px); }
      100% { opacity: 1; transform: translateY(0); }
    }
  `;

  return createSvg(HALF_WIDTH, CARD_HEIGHTS.project, theme, content, animationStyle);
}

// ===== CARD 9: LINK CARDS (individual) =====
function renderLinkCard(config, linkKey, label, iconName, theme, index) {
  const colors = getColors(theme);

  const buttonWidth = 280;
  const buttonHeight = 70;
  const x = (HALF_WIDTH - buttonWidth) / 2;
  const y = 20;
  const delay = index * 150;

  let iconSvg = '';
  try {
    if (getIcon) {
      const icon = getIcon(iconName);
      if (icon) {
        iconSvg = `<svg x="${x + 16}" y="${y + 10}" width="50" height="50" viewBox="0 0 24 24" fill="${colors.text}"><path d="${icon.path}"/></svg>`;
      }
    }
  } catch {
    iconSvg = `<text x="${x + buttonWidth/2}" y="${y + 42}" font-family="JetBrains Mono, monospace" font-size="28" fill="${colors.text}" text-anchor="middle">${label[0]}</text>`;
  }

  const content = `
    <g style="animation: popIn 400ms ease-out ${delay}ms forwards; opacity: 0; transform: scale(0.8); transform-origin: center;">
      <a href="${escapeXml(config.links[linkKey])}" target="_blank" rel="noopener noreferrer">
        <rect x="${x}" y="${y}" width="${buttonWidth}" height="${buttonHeight}" rx="12" fill="${colors.card}" stroke="${colors.border}" stroke-width="2"/>
        ${iconSvg}
        <text x="${x + buttonWidth/2}" y="${y + 52}" font-family="JetBrains Mono, monospace" font-size="18" fill="${colors.text}" text-anchor="middle" font-weight="600">${escapeXml(label)}</text>
      </a>
    </g>
  `;

  const animationStyle = `
    @keyframes popIn {
      0% { opacity: 0; transform: scale(0.8); }
      100% { opacity: 1; transform: scale(1); }
    }
  `;

  return createSvg(HALF_WIDTH, 100, theme, content, animationStyle);
}

// ===== CARD 10: FOOTER =====
function renderFooterCard(config, data, theme) {
  const colors = getColors(theme);
  const isSample = data.sampleData;

  const barWidth = 600;
  const barHeight = 8;
  const barX = (FULL_WIDTH - barWidth) / 2;
  const barY = 50;

  let content = `
    <text x="${FULL_WIDTH/2}" y="35" font-family="JetBrains Mono, monospace" font-size="18" fill="${colors.text}" text-anchor="middle">git push origin main</text>
    <rect x="${barX}" y="${barY}" width="${barWidth}" height="${barHeight}" rx="4" fill="${colors.border}"/>
    <rect class="progress-bar" x="${barX}" y="${barY}" width="0" height="${barHeight}" rx="4" fill="${colors.squares[4]}"/>
    <text x="${FULL_WIDTH/2}" y="${barY + 40}" font-family="JetBrains Mono, monospace" font-size="16" fill="${colors.secondaryText}" text-anchor="middle" class="status-text">Everything up-to-date</text>
  `;

  const animationStyle = `
    @keyframes fillBar {
      0% { width: 0; }
      70% { width: ${barWidth}px; }
      100% { width: ${barWidth}px; }
    }
    @keyframes fadeInText {
      0%, 70% { opacity: 0; }
      100% { opacity: 1; }
    }
    .progress-bar { animation: fillBar 3000ms ease-out 500ms forwards; }
    .status-text { animation: fadeInText 500ms ease-out 3500ms forwards; opacity: 0; }
  `;

  return createSvg(FULL_WIDTH, CARD_HEIGHTS.footer, theme, content, animationStyle);
}

// ===== MAIN RENDER FUNCTION =====
async function renderAll() {
  const config = readConfig();
  const data = readData();

  fs.mkdirSync(CARDS_DIR, { recursive: true });

  const themes = ['light', 'dark'];
  const cards = [
    { name: '01-header', fn: renderHeaderCard, width: FULL_WIDTH },
    { name: '02-about', fn: renderAboutCard, width: FULL_WIDTH },
    { name: '03-stack', fn: renderStackCard, width: FULL_WIDTH },
    { name: '04-stats', fn: renderStatsCard, width: HALF_WIDTH },
    { name: '05-languages', fn: renderLanguagesCard, width: HALF_WIDTH },
    { name: '06-streak', fn: renderStreakCard, width: FULL_WIDTH },
    { name: '07-projects-header', fn: renderProjectsHeaderCard, width: FULL_WIDTH },
    { name: '08-project-1', fn: (c, d, t) => renderProjectCard(c, config.projects[0], 0, t), width: HALF_WIDTH },
    { name: '09-project-2', fn: (c, d, t) => renderProjectCard(c, config.projects[1], 1, t), width: HALF_WIDTH },
    { name: '10-project-3', fn: (c, d, t) => renderProjectCard(c, config.projects[2], 2, t), width: HALF_WIDTH },
    { name: '11-project-4', fn: (c, d, t) => renderProjectCard(c, config.projects[3], 3, t), width: HALF_WIDTH },
    { name: '12-link-github', fn: (c, d, t) => renderLinkCard(c, 'github', 'GitHub', 'github', t, 0), width: HALF_WIDTH },
    { name: '13-link-linkedin', fn: (c, d, t) => renderLinkCard(c, 'linkedin', 'LinkedIn', 'linkedin', t, 1), width: HALF_WIDTH },
    { name: '14-link-instagram', fn: (c, d, t) => renderLinkCard(c, 'instagram', 'Instagram', 'instagram', t, 2), width: HALF_WIDTH },
    { name: '15-link-email', fn: (c, d, t) => renderLinkCard(c, 'email', 'Email', 'mail', t, 3), width: HALF_WIDTH },
    { name: '16-footer', fn: renderFooterCard, width: FULL_WIDTH }
  ];

  for (const theme of themes) {
    for (const card of cards) {
      const svg = card.fn(config, data, theme);
      const filename = `${card.name}-${theme}.svg`;
      fs.writeFileSync(path.join(CARDS_DIR, filename), svg);
      console.log(`Generated ${filename}`);
    }
  }

  // Generate README.md
  generateReadme(config, data);
  console.log('Generated README.md');
}

function generateReadme(config, data) {
  const isSample = data.sampleData;

  let readme = '# Hi, I\'m Carlton 👋\n\n';
  readme += '<!-- Animated SVG cards - updated daily -->\n\n';

  // 01-header
  readme += '<div align="center">\n\n';
  readme += `  <picture>\n`;
  readme += `    <source media="(prefers-color-scheme: dark)" srcset="profile/cards/01-header-dark.svg">\n`;
  readme += `    <img src="profile/cards/01-header-light.svg" width="100%" height="420" alt="Header card with avatar and name" style="max-width: 100%; height: auto;">\n`;
  readme += `  </picture>\n\n`;
  readme += '</div>\n\n';

  // 02-about
  readme += '<div align="center">\n\n';
  readme += `  <picture>\n`;
  readme += `    <source media="(prefers-color-scheme: dark)" srcset="profile/cards/02-about-dark.svg">\n`;
  readme += `    <img src="profile/cards/02-about-light.svg" width="100%" height="300" alt="About section as git log graph" style="max-width: 100%; height: auto;">\n`;
  readme += `  </picture>\n\n`;
  readme += '</div>\n\n';

  // 03-stack
  readme += '<div align="center">\n\n';
  readme += `  <picture>\n`;
  readme += `    <source media="(prefers-color-scheme: dark)" srcset="profile/cards/03-stack-dark.svg">\n`;
  readme += `    <img src="profile/cards/03-stack-light.svg" width="100%" height="200" alt="Tech stack tiles" style="max-width: 100%; height: auto;">\n`;
  readme += `  </picture>\n\n`;
  readme += '</div>\n\n';

  // 04-stats and 05-languages side by side
  readme += '<div align="center">\n\n';
  readme += `  <picture>\n`;
  readme += `    <source media="(prefers-color-scheme: dark)" srcset="profile/cards/04-stats-dark.svg">\n`;
  readme += `    <img src="profile/cards/04-stats-light.svg" width="49%" height="320" alt="Contribution stats" style="max-width: 100%; height: auto;">\n`;
  readme += `  </picture>\n`;
  readme += `  <picture>\n`;
  readme += `    <source media="(prefers-color-scheme: dark)" srcset="profile/cards/05-languages-dark.svg">\n`;
  readme += `    <img src="profile/cards/05-languages-light.svg" width="49%" height="320" alt="Language breakdown" style="max-width: 100%; height: auto;">\n`;
  readme += `  </picture>\n\n`;
  readme += '</div>\n\n';

  // 06-streak
  readme += '<div align="center">\n\n';
  readme += `  <picture>\n`;
  readme += `    <source media="(prefers-color-scheme: dark)" srcset="profile/cards/06-streak-dark.svg">\n`;
  readme += `    <img src="profile/cards/06-streak-light.svg" width="100%" height="400" alt="Contribution streak calendar" style="max-width: 100%; height: auto;">\n`;
  readme += `  </picture>\n\n`;
  readme += '</div>\n\n';

  // 07-projects-header
  readme += '<div align="center">\n\n';
  readme += `  <picture>\n`;
  readme += `    <source media="(prefers-color-scheme: dark)" srcset="profile/cards/07-projects-header-dark.svg">\n`;
  readme += `    <img src="profile/cards/07-projects-header-light.svg" width="100%" height="120" alt="Projects section header" style="max-width: 100%; height: auto;">\n`;
  readme += `  </picture>\n\n`;
  readme += '</div>\n\n';

  // Projects in pairs
  readme += '<div align="center">\n\n';
  readme += `  <a href="${escapeXml(config.projects[0]?.url || '#')}">\n`;
  readme += `    <picture>\n`;
  readme += `      <source media="(prefers-color-scheme: dark)" srcset="profile/cards/08-project-1-dark.svg">\n`;
  readme += `      <img src="profile/cards/08-project-1-light.svg" width="49%" height="280" alt="Project 1: Supermarket Navigator" style="max-width: 100%; height: auto;">\n`;
  readme += `    </picture>\n`;
  readme += `  </a>\n`;
  readme += `  <a href="${escapeXml(config.projects[1]?.url || '#')}">\n`;
  readme += `    <picture>\n`;
  readme += `      <source media="(prefers-color-scheme: dark)" srcset="profile/cards/09-project-2-dark.svg">\n`;
  readme += `      <img src="profile/cards/09-project-2-light.svg" width="49%" height="280" alt="Project 2: AICUF Website" style="max-width: 100%; height: auto;">\n`;
  readme += `    </picture>\n`;
  readme += `  </a>\n\n`;
  readme += '</div>\n\n';

  readme += '<div align="center">\n\n';
  readme += `  <a href="${escapeXml(config.projects[2]?.url || '#')}">\n`;
  readme += `    <picture>\n`;
  readme += `      <source media="(prefers-color-scheme: dark)" srcset="profile/cards/10-project-3-dark.svg">\n`;
  readme += `      <img src="profile/cards/10-project-3-light.svg" width="49%" height="280" alt="Project 3" style="max-width: 100%; height: auto;">\n`;
  readme += `    </picture>\n`;
  readme += `  </a>\n`;
  readme += `  <a href="${escapeXml(config.projects[3]?.url || '#')}">\n`;
  readme += `    <picture>\n`;
  readme += `      <source media="(prefers-color-scheme: dark)" srcset="profile/cards/11-project-4-dark.svg">\n`;
  readme += `      <img src="profile/cards/11-project-4-light.svg" width="49%" height="280" alt="Project 4" style="max-width: 100%; height: auto;">\n`;
  readme += `    </picture>\n`;
  readme += `  </a>\n\n`;
  readme += '</div>\n\n';

  // Links - individual cards, 2 per row
  readme += '<div align="center">\n\n';
  readme += `  <a href="${escapeXml(config.links.github)}" target="_blank" rel="noopener noreferrer">\n`;
  readme += `    <picture>\n`;
  readme += `      <source media="(prefers-color-scheme: dark)" srcset="profile/cards/12-link-github-dark.svg">\n`;
  readme += `      <img src="profile/cards/12-link-github-light.svg" width="49%" height="100" alt="GitHub" style="max-width: 100%; height: auto;">\n`;
  readme += `    </picture>\n`;
  readme += `  </a>\n`;
  readme += `  <a href="${escapeXml(config.links.linkedin)}" target="_blank" rel="noopener noreferrer">\n`;
  readme += `    <picture>\n`;
  readme += `      <source media="(prefers-color-scheme: dark)" srcset="profile/cards/13-link-linkedin-dark.svg">\n`;
  readme += `      <img src="profile/cards/13-link-linkedin-light.svg" width="49%" height="100" alt="LinkedIn" style="max-width: 100%; height: auto;">\n`;
  readme += `    </picture>\n`;
  readme += `  </a>\n\n`;
  readme += '</div>\n\n';

  readme += '<div align="center">\n\n';
  readme += `  <a href="${escapeXml(config.links.instagram)}" target="_blank" rel="noopener noreferrer">\n`;
  readme += `    <picture>\n`;
  readme += `      <source media="(prefers-color-scheme: dark)" srcset="profile/cards/14-link-instagram-dark.svg">\n`;
  readme += `      <img src="profile/cards/14-link-instagram-light.svg" width="49%" height="100" alt="Instagram" style="max-width: 100%; height: auto;">\n`;
  readme += `    </picture>\n`;
  readme += `  </a>\n`;
  readme += `  <a href="${escapeXml(config.links.email)}" target="_blank" rel="noopener noreferrer">\n`;
  readme += `    <picture>\n`;
  readme += `      <source media="(prefers-color-scheme: dark)" srcset="profile/cards/15-link-email-dark.svg">\n`;
  readme += `      <img src="profile/cards/15-link-email-light.svg" width="49%" height="100" alt="Email" style="max-width: 100%; height: auto;">\n`;
  readme += `    </picture>\n`;
  readme += `  </a>\n\n`;
  readme += '</div>\n\n';

  // 16-footer
  readme += '<div align="center">\n\n';
  readme += `  <picture>\n`;
  readme += `    <source media="(prefers-color-scheme: dark)" srcset="profile/cards/16-footer-dark.svg">\n`;
  readme += `    <img src="profile/cards/16-footer-light.svg" width="100%" height="120" alt="Footer with git push animation" style="max-width: 100%; height: auto;">\n`;
  readme += `  </picture>\n\n`;
  readme += '</div>\n\n';

  if (isSample) {
    readme += '\n> ⚠️ **Note:** Currently using sample data. Add a `GITHUB_TOKEN` to the repository secrets to fetch real data.\n';
  }

  readme += '\n---\n\n';
  readme += '<sub>Generated daily via GitHub Actions. Cards are animated SVGs — no JavaScript, works in README.</sub>\n';

  fs.writeFileSync(README_PATH, readme);
}

// Run
renderAll().catch(console.error);