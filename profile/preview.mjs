import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CARDS_DIR = path.join(__dirname, 'cards');
const PREVIEW_PATH = path.join(__dirname, '..', 'preview.html');

function generatePreview() {
  const cards = [
    { name: '01-header', width: '100%', height: 420 },
    { name: '02-about', width: '100%', height: 300 },
    { name: '03-stack', width: '100%', height: 200 },
    { name: '04-stats', width: '49%', height: 320 },
    { name: '05-languages', width: '49%', height: 320 },
    { name: '06-streak', width: '100%', height: 400 },
    { name: '07-projects-header', width: '100%', height: 120 },
    { name: '08-project-1', width: '49%', height: 280 },
    { name: '09-project-2', width: '49%', height: 280 },
    { name: '10-project-3', width: '49%', height: 280 },
    { name: '11-project-4', width: '49%', height: 280 },
    { name: '12-link-github', width: '49%', height: 100 },
    { name: '13-link-linkedin', width: '49%', height: 100 },
    { name: '14-link-instagram', width: '49%', height: 100 },
    { name: '15-link-email', width: '49%', height: 100 },
    { name: '16-footer', width: '100%', height: 120 }
  ];

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>GitHub Profile Cards Preview</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'JetBrains Mono', monospace;
      background: #f5f5f5;
      padding: 40px 20px;
      min-height: 100vh;
    }
    .container {
      max-width: 1280px;
      margin: 0 auto;
      background: white;
      border-radius: 16px;
      box-shadow: 0 4px 24px rgba(0,0,0,0.1);
      padding: 40px;
    }
    h1 { text-align: center; margin-bottom: 30px; color: #1E0B0C; }
    .theme-toggle {
      display: block;
      margin: 0 auto 40px;
      padding: 12px 24px;
      font-family: inherit;
      font-size: 14px;
      background: #1E0B0C;
      color: #FBF3EC;
      border: none;
      border-radius: 8px;
      cursor: pointer;
    }
    .theme-toggle:hover { background: #3a2526; }
    .card-grid {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .card-row {
      display: flex;
      gap: 16px;
      flex-wrap: wrap;
      justify-content: center;
    }
    .card {
      border: 2px solid #EAD3CC;
      border-radius: 12px;
      overflow: hidden;
      background: #FBF3EC;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.1); }
    .card img { display: block; width: 100%; height: auto; }
    .card.full { width: 100%; }
    .card.half { width: calc(49% - 8px); min-width: 300px; }
    .dark-mode body { background: #0a0505; }
    .dark-mode .container { background: #140A0B; }
    .dark-mode h1 { color: #FBF3EC; }
    .dark-mode .theme-toggle { background: #FBF3EC; color: #140A0B; }
    .dark-mode .theme-toggle:hover { background: #e8dcc8; }
    .dark-mode .card { background: #140A0B; border-color: #2E1A1C; }
    .legend { text-align: center; margin-top: 30px; color: #7A5E5A; font-size: 13px; }
    .dark-mode .legend { color: #A98F8B; }
  </style>
</head>
<body>
  <div class="container">
    <h1>GitHub Profile Cards Preview</h1>
    <button class="theme-toggle" onclick="toggleTheme()">Toggle Dark/Light Mode</button>
    <div class="card-grid">`;

  cards.forEach((card, i) => {
    if (i === 3) {
      html += `<div class="card-row">`;
    }
    if (i === 5) {
      html += `</div>`;
    }
    if (i === 6) {
      html += `<div class="card-row">`;
    }
    if (i === 7) {
      html += `</div><div class="card-row">`;
    }
    if (i === 9) {
      html += `</div><div class="card-row">`;
    }
    if (i === 11) {
      html += `</div><div class="card-row">`;
    }
    if (i === 13) {
      html += `</div><div class="card-row">`;
    }
    if (i === 15) {
      html += `</div>`;
    }

    const cardClass = card.width === '100%' ? 'full' : card.width === '49%' ? 'half' : 'quarter';
    html += `
      <div class="card ${cardClass}">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="profile/cards/${card.name}-dark.svg">
          <img src="profile/cards/${card.name}-light.svg" alt="${card.name}" width="${card.width}">
        </picture>
      </div>`;
  });

  html += `
    </div>
    <p class="legend">Cards animate on load. Enable "Reduce motion" in OS settings to disable animations.</p>
  </div>
  <script>
    function toggleTheme() {
      document.body.classList.toggle('dark-mode');
    }
    // Check for prefers-reduced-motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.body.classList.add('reduced-motion');
    }
  </script>
</body>
</html>`;

  fs.writeFileSync(PREVIEW_PATH, html);
  console.log(`Preview page generated at ${PREVIEW_PATH}`);
  console.log(`Open file://${PREVIEW_PATH} in your browser`);
}

generatePreview();