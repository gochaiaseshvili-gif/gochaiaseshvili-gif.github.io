(function (global) {
  'use strict';

  const THEMES = [
    {
      name: 'Morning Peaks',
      svg: `<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#DBEAFE"/>
            <stop offset="65%" stop-color="#FEF3C7"/>
            <stop offset="100%" stop-color="#FDE68A"/>
          </linearGradient>
        </defs>
        <rect width="400" height="400" rx="28" fill="url(#sky1)"/>
        <circle cx="290" cy="115" r="44" fill="#FBBF24" opacity="0.85"/>
        <path d="M0 290 L110 175 L210 265 L310 155 L400 250 L400 400 L0 400 Z" fill="#93C5FD" opacity="0.75"/>
        <path d="M0 320 L95 235 L185 305 L280 215 L400 310 L400 400 L0 400 Z" fill="#60A5FA" opacity="0.85"/>
        <path d="M0 355 Q120 330 220 355 T400 345 L400 400 L0 400 Z" fill="#3B82F6" opacity="0.5"/>
      </svg>`
    },
    {
      name: 'Botanical Bloom',
      svg: `<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="400" rx="28" fill="#ECFDF5"/>
        <circle cx="200" cy="200" r="135" fill="#D1FAE5" opacity="0.8"/>
        <path d="M200 360 Q195 250 130 160" stroke="#10B981" stroke-width="6" fill="none" stroke-linecap="round"/>
        <path d="M200 360 Q215 245 275 145" stroke="#059669" stroke-width="6" fill="none" stroke-linecap="round"/>
        <ellipse cx="145" cy="230" rx="46" ry="22" transform="rotate(-35 145 230)" fill="#34D399" opacity="0.85"/>
        <ellipse cx="255" cy="245" rx="46" ry="22" transform="rotate(35 255 245)" fill="#6EE7B7" opacity="0.9"/>
        <circle cx="130" cy="150" r="28" fill="#FDA4AF"/>
        <circle cx="130" cy="150" r="11" fill="#FDE047"/>
        <circle cx="275" cy="135" r="32" fill="#FB7185"/>
        <circle cx="275" cy="135" r="12" fill="#FEF08A"/>
      </svg>`
    },
    {
      name: 'Coastal Breeze',
      svg: `<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="sea3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#E0F2FE"/>
            <stop offset="100%" stop-color="#BAE6FD"/>
          </linearGradient>
        </defs>
        <rect width="400" height="400" rx="28" fill="url(#sea3)"/>
        <circle cx="105" cy="105" r="38" fill="#FDE047" opacity="0.9"/>
        <path d="M0 265 Q65 240 130 265 T260 265 T400 265 L400 400 L0 400 Z" fill="#38BDF8" opacity="0.65"/>
        <path d="M0 305 Q75 280 150 305 T300 305 T400 305 L400 400 L0 400 Z" fill="#0284C7" opacity="0.55"/>
        <path d="M225 255 L225 140 L295 235 Z" fill="#FFFFFF" opacity="0.95"/>
        <path d="M220 255 L220 165 L175 240 Z" fill="#F8FAFC" opacity="0.85"/>
        <path d="M165 258 L305 258 L285 282 L185 282 Z" fill="#F97316" opacity="0.85"/>
      </svg>`
    },
    {
      name: 'Cherry Blossom',
      svg: `<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="400" rx="28" fill="#FFF1F2"/>
        <path d="M-10 120 Q120 155 240 125 T410 165" stroke="#9F1239" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.45"/>
        <path d="M120 142 Q165 205 235 230" stroke="#9F1239" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.4"/>
        <circle cx="95" cy="115" r="24" fill="#FBCFE8"/>
        <circle cx="120" cy="130" r="20" fill="#F9A8D4"/>
        <circle cx="215" cy="115" r="26" fill="#FBCFE8"/>
        <circle cx="245" cy="228" r="28" fill="#F472B6" opacity="0.75"/>
        <circle cx="315" cy="145" r="22" fill="#F9A8D4"/>
        <circle cx="165" cy="295" r="10" fill="#F9A8D4" opacity="0.7"/>
        <circle cx="290" cy="310" r="12" fill="#FBCFE8" opacity="0.8"/>
      </svg>`
    },
    {
      name: 'Floating Balloons',
      svg: `<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="400" rx="28" fill="#EFF6FF"/>
        <circle cx="80" cy="90" r="32" fill="#FFFFFF" opacity="0.85"/>
        <circle cx="115" cy="95" r="24" fill="#FFFFFF" opacity="0.85"/>
        <circle cx="310" cy="120" r="28" fill="#FFFFFF" opacity="0.85"/>
        <ellipse cx="145" cy="175" rx="44" ry="54" fill="#FB7185" opacity="0.85"/>
        <rect x="135" y="238" width="20" height="16" rx="4" fill="#B45309" opacity="0.8"/>
        <ellipse cx="265" cy="135" rx="34" ry="42" fill="#FBBF24" opacity="0.85"/>
        <rect x="257" y="185" width="16" height="13" rx="3" fill="#B45309" opacity="0.8"/>
        <ellipse cx="240" cy="275" rx="26" ry="32" fill="#34D399" opacity="0.85"/>
        <rect x="234" y="314" width="12" height="10" rx="2" fill="#B45309" opacity="0.8"/>
      </svg>`
    },
    {
      name: 'Twilight Crescent',
      svg: `<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="night6" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#E0E7FF"/>
            <stop offset="100%" stop-color="#C7D2FE"/>
          </linearGradient>
        </defs>
        <rect width="400" height="400" rx="28" fill="url(#night6)"/>
        <circle cx="240" cy="135" r="52" fill="#FDE047"/>
        <circle cx="262" cy="125" r="46" fill="#D5DCFE"/>
        <circle cx="100" cy="110" r="6" fill="#FFFFFF" opacity="0.9"/>
        <circle cx="140" cy="180" r="5" fill="#FFFFFF" opacity="0.8"/>
        <circle cx="310" cy="220" r="7" fill="#FFFFFF" opacity="0.9"/>
        <path d="M0 315 Q110 270 220 310 T400 295 L400 400 L0 400 Z" fill="#818CF8" opacity="0.55"/>
        <path d="M0 345 Q140 315 260 345 T400 335 L400 400 L0 400 Z" fill="#6366F1" opacity="0.45"/>
      </svg>`
    },
    {
      name: 'Sunlit Meadow',
      svg: `<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="400" rx="28" fill="#FEFCE8"/>
        <circle cx="200" cy="120" r="48" fill="#FACC15" opacity="0.85"/>
        <path d="M0 280 Q120 220 240 275 T400 260 L400 400 L0 400 Z" fill="#BEF264" opacity="0.75"/>
        <path d="M0 325 Q150 280 280 325 T400 315 L400 400 L0 400 Z" fill="#86EFAC" opacity="0.85"/>
        <circle cx="105" cy="315" r="10" fill="#FB7185"/>
        <circle cx="275" cy="340" r="11" fill="#F472B6"/>
        <circle cx="195" cy="350" r="9" fill="#FBBF24"/>
      </svg>`
    }
  ];

  const PALETTES = [
    { top: '#DBEAFE', bot: '#FEF3C7', sun: '#FBBF24', hill1: '#93C5FD', hill2: '#3B82F6', name: 'Alpine Dawn' },
    { top: '#FCE7F3', bot: '#FFF1F2', sun: '#FB7185', hill1: '#F9A8D4', hill2: '#EC4899', name: 'Rose Horizon' },
    { top: '#ECFDF5', bot: '#D1FAE5', sun: '#FACC15', hill1: '#6EE7B7', hill2: '#10B981', name: 'Emerald Valley' },
    { top: '#EDE9FE', bot: '#DDD6FE', sun: '#FDE047', hill1: '#A78BFA', hill2: '#7C3AED', name: 'Lavender Dusk' },
    { top: '#FFEDD5', bot: '#FED7AA', sun: '#F97316', hill1: '#FDBA74', hill2: '#EA580C', name: 'Amber Dunes' },
    { top: '#E0F2FE', bot: '#CFFAFE', sun: '#FDE047', hill1: '#67E8F9', hill2: '#06B6D4', name: 'Lagoon Mist' }
  ];

  function buildProceduralTheme(levelNum) {
    const pal = PALETTES[(levelNum - 1) % PALETTES.length];
    const seed = (levelNum * 9301 + 49297) % 233280;
    const sunX = 90 + (seed % 220);
    const sunY = 85 + ((seed >> 3) % 70);
    const peak1 = 155 + ((seed >> 5) % 60);
    const peak2 = 175 + ((seed >> 7) % 65);
    const uid = 'grad_' + levelNum;

    const svg = `<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${pal.top}"/>
          <stop offset="100%" stop-color="${pal.bot}"/>
        </linearGradient>
      </defs>
      <rect width="400" height="400" rx="28" fill="url(#${uid})"/>
      <circle cx="${sunX}" cy="${sunY}" r="42" fill="${pal.sun}" opacity="0.88"/>
      <circle cx="${(sunX + 140) % 340 + 30}" cy="${sunY + 25}" r="22" fill="#FFFFFF" opacity="0.55"/>
      <path d="M0 300 Q100 ${peak1} 210 275 T400 265 L400 400 L0 400 Z" fill="${pal.hill1}" opacity="0.72"/>
      <path d="M0 335 Q140 ${peak2} 270 320 T400 315 L400 400 L0 400 Z" fill="${pal.hill2}" opacity="0.62"/>
    </svg>`;

    return { name: pal.name + ' #' + levelNum, svg: svg };
  }

  function getThemeForLevel(levelNum) {
    const lvl = Math.max(1, Math.floor(levelNum));
    if (lvl <= THEMES.length) {
      return THEMES[lvl - 1];
    }
    return buildProceduralTheme(lvl);
  }

  global.BackgroundArt = {
    THEMES: THEMES,
    getThemeForLevel: getThemeForLevel
  };
})(window);
