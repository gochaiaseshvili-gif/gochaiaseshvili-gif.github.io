// 8 Tested, Beatable Levels for Super Critter Quest
// Coordinate system: Tile size T = 40px. World height = 14 tiles (560px). Ground row = 12 (y = 480).
(function (global) {
  const T = 40;

  const LEVELS = [
    // LEVEL 1: Sunny Meadow — Collect coins & reach the Flag
    {
      id: 1,
      name: "Sunny Meadow",
      theme: "meadow",
      cols: 28,
      rows: 14,
      spawn: { col: 1.5, row: 11 },
      mission: {
        label: "Collect at least 5 coins & reach the Flag!",
        minCoins: 5,
        requireKey: false,
        requireSwitches: 0,
      },
      platforms: [
        { col: 0, row: 12, w: 10, h: 2, kind: "ground" },
        { col: 12, row: 12, w: 7, h: 2, kind: "ground" },
        { col: 21, row: 12, w: 7, h: 2, kind: "ground" },
        { col: 5, row: 9.5, w: 3, h: 0.75, kind: "wood" },
        { col: 14, row: 9.5, w: 3, h: 0.75, kind: "wood" },
        { col: 19, row: 8, w: 2, h: 0.75, kind: "stone" },
      ],
      mysteries: [
        { col: 6, row: 7, reward: "coin" },
        { col: 15, row: 7, reward: "mushroom" },
      ],
      bricks: [
        { col: 14, row: 7 },
        { col: 16, row: 7 },
      ],
      coins: [
        { col: 3, row: 11 },
        { col: 4, row: 11 },
        { col: 5.5, row: 8.5 },
        { col: 6.5, row: 8.5 },
        { col: 10.5, row: 10 },
        { col: 15.5, row: 8.5 },
        { col: 19.5, row: 7 },
        { col: 22.5, row: 11 },
      ],
      switches: [],
      bridges: [],
      keys: [],
      springs: [],
      hazards: [],
      flag: { col: 25.5, row: 12, requiresKey: false },
    },

    // LEVEL 2: Bridge of Switches — Press the Switch to extend the bridge & grab the Key!
    {
      id: 2,
      name: "Switch Bridge",
      theme: "meadow",
      cols: 30,
      rows: 14,
      spawn: { col: 1.5, row: 11 },
      mission: {
        label: "Press the Switch to extend the bridge & grab the Key!",
        minCoins: 0,
        requireKey: true,
        requireSwitches: 1,
      },
      platforms: [
        { col: 0, row: 12, w: 9, h: 2, kind: "ground" },
        { col: 14, row: 12, w: 6, h: 2, kind: "ground" },
        { col: 22, row: 12, w: 8, h: 2, kind: "ground" },
        { col: 4, row: 9.5, w: 3, h: 0.75, kind: "wood" },
        { col: 6.5, row: 7, w: 3, h: 0.75, kind: "stone" },
        { col: 15.5, row: 9.5, w: 3, h: 0.75, kind: "wood" },
      ],
      mysteries: [
        { col: 5, row: 7, reward: "coin" },
        { col: 16.5, row: 7, reward: "coin" },
      ],
      bricks: [],
      coins: [
        { col: 5, row: 8.5 },
        { col: 11, row: 11 },
        { col: 12, row: 11 },
        { col: 20.5, row: 10 },
        { col: 24, row: 11 },
      ],
      switches: [
        { id: "s1", col: 7.5, row: 7, targetBridgeId: "b1" },
      ],
      bridges: [
        { id: "b1", col: 9, row: 12, w: 5 },
      ],
      keys: [
        { col: 16.5, row: 8.5 },
      ],
      springs: [],
      hazards: [],
      flag: { col: 27, row: 12, requiresKey: true },
    },

    // LEVEL 3: Mushroom Grove — Grow Big & smash cracked bricks blocking the Flag!
    {
      id: 3,
      name: "Mushroom Grove",
      theme: "sunset",
      cols: 30,
      rows: 14,
      spawn: { col: 1.5, row: 11 },
      mission: {
        label: "Grow Big with a Mushroom & smash the cracked bricks!",
        minCoins: 3,
        requireKey: false,
        requireSwitches: 0,
      },
      platforms: [
        { col: 0, row: 12, w: 11, h: 2, kind: "ground" },
        { col: 13, row: 12, w: 17, h: 2, kind: "ground" },
        { col: 4, row: 9.5, w: 3, h: 0.75, kind: "wood" },
        { col: 15, row: 9.5, w: 4, h: 0.75, kind: "stone" },
        { col: 22, row: 8, w: 6, h: 1, kind: "stone" },
      ],
      mysteries: [
        { col: 5, row: 7, reward: "mushroom" },
        { col: 16.5, row: 7, reward: "mushroom" },
      ],
      bricks: [
        { col: 22, row: 11 },
        { col: 22, row: 10 },
        { col: 22, row: 9 },
        { col: 15, row: 7 },
      ],
      coins: [
        { col: 4.5, row: 8.5 },
        { col: 5.5, row: 8.5 },
        { col: 11.5, row: 10 },
        { col: 16, row: 8.5 },
        { col: 17, row: 8.5 },
        { col: 24, row: 11 },
      ],
      switches: [],
      bridges: [],
      keys: [],
      springs: [
        { col: 20.5, row: 12 },
      ],
      hazards: [
        { col: 18, row: 12, minCol: 14, maxCol: 20, speed: 70, kind: "burr" },
      ],
      flag: { col: 27, row: 12, requiresKey: false },
    },

    // LEVEL 4: Twin Towers — Switch, Key & Prickly Burrs
    {
      id: 4,
      name: "Twin Towers",
      theme: "sunset",
      cols: 32,
      rows: 14,
      spawn: { col: 1.5, row: 11 },
      mission: {
        label: "Press the Switch, grab the Key & reach the Flag!",
        minCoins: 0,
        requireKey: true,
        requireSwitches: 1,
      },
      platforms: [
        { col: 0, row: 12, w: 8, h: 2, kind: "ground" },
        { col: 10, row: 12, w: 6, h: 2, kind: "ground" },
        { col: 21, row: 12, w: 11, h: 2, kind: "ground" },
        { col: 4, row: 9.5, w: 3, h: 0.75, kind: "wood" },
        { col: 1, row: 7.5, w: 3, h: 0.75, kind: "stone" },
        { col: 11.5, row: 9.5, w: 3, h: 0.75, kind: "wood" },
        { col: 13.5, row: 7, w: 3, h: 0.75, kind: "stone" },
        { col: 23, row: 9.5, w: 3, h: 0.75, kind: "wood" },
      ],
      mysteries: [
        { col: 5, row: 7, reward: "mushroom" },
        { col: 12.5, row: 7, reward: "coin" },
      ],
      bricks: [
        { col: 11.5, row: 7 },
      ],
      coins: [
        { col: 2, row: 6.5 },
        { col: 3, row: 6.5 },
        { col: 12.5, row: 8.5 },
        { col: 17.5, row: 11 },
        { col: 18.5, row: 11 },
        { col: 24, row: 8.5 },
      ],
      switches: [
        { id: "s1", col: 2, row: 7.5, targetBridgeId: "b1" },
      ],
      bridges: [
        { id: "b1", col: 16, row: 12, w: 5 },
      ],
      keys: [
        { col: 14.5, row: 6 },
      ],
      springs: [],
      hazards: [
        { col: 12, row: 12, minCol: 10.2, maxCol: 15.2, speed: 80, kind: "burr" },
        { col: 25, row: 12, minCol: 21.5, maxCol: 27.5, speed: 85, kind: "burr" },
      ],
      flag: { col: 29.5, row: 12, requiresKey: true },
    },

    // LEVEL 5: Brick Vault — Grow Big, smash into the vault for the Key, bounce over to exit!
    {
      id: 5,
      name: "Brick Vault",
      theme: "twilight",
      cols: 32,
      rows: 14,
      spawn: { col: 1.5, row: 11 },
      mission: {
        label: "Grow Big, smash the Brick Vault for the Key & exit!",
        minCoins: 4,
        requireKey: true,
        requireSwitches: 0,
      },
      platforms: [
        { col: 0, row: 12, w: 12, h: 2, kind: "ground" },
        { col: 14, row: 12, w: 18, h: 2, kind: "ground" },
        { col: 3, row: 9.5, w: 3, h: 0.75, kind: "wood" },
        { col: 7, row: 7.5, w: 3, h: 0.75, kind: "stone" },
        // Vault roof & right wall (Spring outside lets you bounce over the roof after grabbing the Key!)
        { col: 17, row: 7.5, w: 6, h: 1, kind: "stone" },
        { col: 22, row: 8.5, w: 1, h: 3.5, kind: "stone" },
        { col: 25, row: 9.5, w: 3, h: 0.75, kind: "wood" },
      ],
      mysteries: [
        { col: 8, row: 5, reward: "mushroom" },
        { col: 15, row: 9, reward: "mushroom" },
        { col: 26, row: 7, reward: "coin" },
      ],
      bricks: [
        { col: 17, row: 11 },
        { col: 17, row: 10 },
        { col: 17, row: 9 },
        { col: 17, row: 8.5 },
      ],
      coins: [
        { col: 4, row: 8.5 },
        { col: 8, row: 6.5 },
        { col: 12.5, row: 10 },
        { col: 19, row: 11 },
        { col: 20, row: 11 },
        { col: 26, row: 8.5 },
      ],
      switches: [],
      bridges: [],
      keys: [
        { col: 20.5, row: 10.5 },
      ],
      springs: [
        { col: 15.2, row: 12 },
      ],
      hazards: [
        { col: 7, row: 12, minCol: 4, maxCol: 11, speed: 85, kind: "burr" },
        { col: 25, row: 12, minCol: 23.2, maxCol: 28, speed: 95, kind: "burr" },
      ],
      flag: { col: 29.5, row: 12, requiresKey: true },
    },

    // LEVEL 6: Skyward Summit — 2 Switches, Key, Coins & Summit Flag
    {
      id: 6,
      name: "Skyward Summit",
      theme: "twilight",
      cols: 34,
      rows: 14,
      spawn: { col: 1.5, row: 11 },
      mission: {
        label: "Collect 5 coins, press both Switches & grab the Key!",
        minCoins: 5,
        requireKey: true,
        requireSwitches: 2,
      },
      platforms: [
        { col: 0, row: 12, w: 7, h: 2, kind: "ground" },
        { col: 11, row: 12, w: 5, h: 2, kind: "ground" },
        { col: 20, row: 12, w: 5, h: 2, kind: "ground" },
        { col: 27, row: 12, w: 7, h: 2, kind: "ground" },
        { col: 3.5, row: 9.5, w: 3, h: 0.75, kind: "wood" },
        { col: 1.5, row: 7, w: 3, h: 0.75, kind: "stone" },
        { col: 12, row: 9.5, w: 3, h: 0.75, kind: "wood" },
        { col: 14, row: 7, w: 3, h: 0.75, kind: "stone" },
        { col: 21, row: 9.5, w: 3, h: 0.75, kind: "wood" },
        { col: 29, row: 9.5, w: 4, h: 0.75, kind: "stone" },
      ],
      mysteries: [
        { col: 4.5, row: 7, reward: "mushroom" },
        { col: 22, row: 7, reward: "coin" },
      ],
      bricks: [
        { col: 29, row: 8.5 },
        { col: 29, row: 7.5 },
      ],
      coins: [
        { col: 4.5, row: 8.5 },
        { col: 8.5, row: 11 },
        { col: 9.5, row: 11 },
        { col: 13, row: 8.5 },
        { col: 17.5, row: 11 },
        { col: 22, row: 8.5 },
        { col: 25.5, row: 10 },
      ],
      switches: [
        { id: "s1", col: 2.5, row: 7, targetBridgeId: "b1" },
        { id: "s2", col: 15, row: 7, targetBridgeId: "b2" },
      ],
      bridges: [
        { id: "b1", col: 7, row: 12, w: 4 },
        { id: "b2", col: 16, row: 12, w: 4 },
      ],
      keys: [
        { col: 23.2, row: 8.5 },
      ],
      springs: [
        { col: 27.6, row: 12 },
      ],
      hazards: [
        { col: 13, row: 12, minCol: 11.2, maxCol: 15.2, speed: 85, kind: "burr" },
        { col: 22, row: 12, minCol: 20.2, maxCol: 24.2, speed: 90, kind: "burr" },
      ],
      flag: { col: 31.5, row: 9.5, requiresKey: true },
    },

    // LEVEL 7: Spring Canyon — Bouncy springs across sky-high ledges!
    {
      id: 7,
      name: "Spring Canyon",
      theme: "canyon",
      cols: 36,
      rows: 14,
      spawn: { col: 1.5, row: 11 },
      mission: {
        label: "Bounce on Springs, grab 6 coins & unlock the Flag!",
        minCoins: 6,
        requireKey: true,
        requireSwitches: 1,
      },
      platforms: [
        { col: 0, row: 12, w: 7, h: 2, kind: "ground" },
        { col: 9, row: 8.5, w: 4, h: 0.75, kind: "wood" },
        { col: 15, row: 12, w: 6, h: 2, kind: "ground" },
        { col: 16.5, row: 6.5, w: 3, h: 0.75, kind: "stone" },
        { col: 26, row: 12, w: 10, h: 2, kind: "ground" },
        { col: 28, row: 9, w: 3, h: 0.75, kind: "wood" },
      ],
      mysteries: [
        { col: 10.5, row: 6, reward: "mushroom" },
        { col: 29, row: 6.5, reward: "coin" },
      ],
      bricks: [
        { col: 28, row: 11 },
        { col: 28, row: 10 },
      ],
      coins: [
        { col: 6.5, row: 9 },
        { col: 7.5, row: 7.5 },
        { col: 10, row: 7.5 },
        { col: 11, row: 7.5 },
        { col: 17.5, row: 5.5 },
        { col: 22.5, row: 11 },
        { col: 24, row: 11 },
        { col: 29.5, row: 8 },
      ],
      switches: [
        { id: "s1", col: 18, row: 6.5, targetBridgeId: "b1" },
      ],
      bridges: [
        { id: "b1", col: 21, row: 12, w: 5 },
      ],
      keys: [
        { col: 17.5, row: 11 },
      ],
      springs: [
        { col: 5.5, row: 12 },
        { col: 19.5, row: 12 },
        { col: 26.5, row: 12 },
      ],
      hazards: [
        { col: 16, row: 12, minCol: 15.2, maxCol: 19, speed: 80, kind: "burr" },
        { col: 30, row: 12, minCol: 28.5, maxCol: 32.5, speed: 95, kind: "burr" },
      ],
      flag: { col: 34, row: 12, requiresKey: true },
    },

    // LEVEL 8: Starlight Castle — Grand Finale Adventure!
    {
      id: 8,
      name: "Starlight Castle",
      theme: "starlight",
      cols: 38,
      rows: 14,
      spawn: { col: 1.5, row: 11 },
      mission: {
        label: "Collect 6 coins, press both Switches & claim the Star Flag!",
        minCoins: 6,
        requireKey: true,
        requireSwitches: 2,
      },
      platforms: [
        { col: 0, row: 12, w: 8, h: 2, kind: "ground" },
        { col: 12, row: 12, w: 6, h: 2, kind: "ground" },
        { col: 22, row: 12, w: 6, h: 2, kind: "ground" },
        { col: 30, row: 12, w: 8, h: 2, kind: "ground" },
        { col: 3, row: 9.5, w: 3, h: 0.75, kind: "stone" },
        { col: 5, row: 6.5, w: 3, h: 0.75, kind: "stone" },
        { col: 13.5, row: 9, w: 3, h: 0.75, kind: "wood" },
        { col: 15, row: 6, w: 3, h: 0.75, kind: "stone" },
        { col: 23.5, row: 9, w: 3, h: 0.75, kind: "wood" },
        { col: 32, row: 9, w: 4, h: 0.75, kind: "stone" },
      ],
      mysteries: [
        { col: 4, row: 7, reward: "mushroom" },
        { col: 24.5, row: 6.5, reward: "mushroom" },
      ],
      bricks: [
        { col: 32, row: 11 },
        { col: 32, row: 10 },
      ],
      coins: [
        { col: 4, row: 8.5 },
        { col: 6, row: 5.5 },
        { col: 9.5, row: 11 },
        { col: 10.5, row: 11 },
        { col: 14.5, row: 8 },
        { col: 19.5, row: 11 },
        { col: 24.5, row: 8 },
        { col: 28.5, row: 9.5 },
      ],
      switches: [
        { id: "s1", col: 6.5, row: 6.5, targetBridgeId: "b1" },
        { id: "s2", col: 16.5, row: 6, targetBridgeId: "b2" },
      ],
      bridges: [
        { id: "b1", col: 8, row: 12, w: 4 },
        { id: "b2", col: 18, row: 12, w: 4 },
      ],
      keys: [
        { col: 25, row: 8 },
      ],
      springs: [
        { col: 12.5, row: 12 },
        { col: 28.5, row: 12 },
      ],
      hazards: [
        { col: 14, row: 12, minCol: 13.5, maxCol: 17.2, speed: 90, kind: "burr" },
        { col: 24, row: 12, minCol: 22.2, maxCol: 27.2, speed: 95, kind: "burr" },
        { col: 34, row: 12, minCol: 32.8, maxCol: 37, speed: 100, kind: "burr" },
      ],
      flag: { col: 34.5, row: 9, requiresKey: true },
    },
  ];

  global.SCQLevels = {
    TILE_SIZE: T,
    LIST: LEVELS,
  };
})(window);
