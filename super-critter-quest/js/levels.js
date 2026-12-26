// 12 Handcrafted, Beatable Levels + Infinite Endless Generator for Super Critter Quest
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

    // LEVEL 9: Sakura Garden — Cherry Blossom Adventure!
    {
      id: 9,
      name: "Sakura Garden",
      theme: "sakura",
      cols: 36,
      rows: 14,
      spawn: { col: 1.5, row: 11 },
      mission: {
        label: "Collect 6 coins, grow Big & reach the Blossom Flag!",
        minCoins: 6,
        requireKey: false,
        requireSwitches: 0,
      },
      platforms: [
        { col: 0, row: 12, w: 9, h: 2, kind: "ground" },
        { col: 11.5, row: 12, w: 8, h: 2, kind: "ground" },
        { col: 22, row: 12, w: 7, h: 2, kind: "ground" },
        { col: 31, row: 12, w: 5, h: 2, kind: "ground" },
        { col: 4, row: 9.5, w: 3, h: 0.75, kind: "wood" },
        { col: 13.5, row: 9.5, w: 3.5, h: 0.75, kind: "wood" },
        { col: 16, row: 7.25, w: 3, h: 0.75, kind: "stone" },
        { col: 24, row: 9.5, w: 3, h: 0.75, kind: "wood" },
      ],
      mysteries: [
        { col: 5, row: 7, reward: "mushroom" },
        { col: 14.5, row: 7, reward: "coin" },
        { col: 25, row: 7, reward: "mushroom" },
      ],
      bricks: [
        { col: 26, row: 11 },
        { col: 26, row: 10 },
      ],
      coins: [
        { col: 3, row: 11 },
        { col: 4.5, row: 8.5 },
        { col: 6, row: 8.5 },
        { col: 10.2, row: 10 },
        { col: 14, row: 8.5 },
        { col: 17, row: 6.25 },
        { col: 20.8, row: 10 },
        { col: 27.5, row: 11 },
        { col: 30, row: 10 },
      ],
      switches: [],
      bridges: [],
      keys: [],
      springs: [
        { col: 8, row: 12 },
        { col: 23, row: 12 },
      ],
      hazards: [
        { col: 15, row: 12, minCol: 12, maxCol: 18.8, speed: 88, kind: "burr" },
        { col: 24.5, row: 12, minCol: 22.3, maxCol: 25.5, speed: 82, kind: "burr" },
      ],
      flag: { col: 33.8, row: 12, requiresKey: false },
    },

    // LEVEL 10: Aurora Crossing — Northern Lights Bridges & Key!
    {
      id: 10,
      name: "Aurora Crossing",
      theme: "aurora",
      cols: 38,
      rows: 14,
      spawn: { col: 1.5, row: 11 },
      mission: {
        label: "Press both Switches, grab 5 coins & unlock the Flag!",
        minCoins: 5,
        requireKey: true,
        requireSwitches: 2,
      },
      platforms: [
        { col: 0, row: 12, w: 8, h: 2, kind: "ground" },
        { col: 12, row: 12, w: 6, h: 2, kind: "ground" },
        { col: 22, row: 12, w: 6, h: 2, kind: "ground" },
        { col: 30, row: 12, w: 8, h: 2, kind: "ground" },
        { col: 4, row: 9.5, w: 3, h: 0.75, kind: "wood" },
        { col: 1.5, row: 7, w: 3, h: 0.75, kind: "stone" },
        { col: 13.5, row: 9.5, w: 3, h: 0.75, kind: "wood" },
        { col: 14.5, row: 7, w: 3, h: 0.75, kind: "stone" },
        { col: 23.5, row: 9.25, w: 3, h: 0.75, kind: "wood" },
        { col: 32, row: 9.5, w: 4.5, h: 0.75, kind: "stone" },
      ],
      mysteries: [
        { col: 5.5, row: 7, reward: "mushroom" },
        { col: 24.5, row: 6.75, reward: "coin" },
      ],
      bricks: [
        { col: 32.5, row: 11 },
        { col: 32.5, row: 10 },
      ],
      coins: [
        { col: 5, row: 8.5 },
        { col: 9.5, row: 11 },
        { col: 10.5, row: 11 },
        { col: 14.5, row: 8.5 },
        { col: 19.5, row: 11 },
        { col: 20.5, row: 11 },
        { col: 25, row: 8.25 },
        { col: 29, row: 10 },
        { col: 34, row: 11 },
      ],
      switches: [
        { id: "s1", col: 2.5, row: 7, targetBridgeId: "b1" },
        { id: "s2", col: 15.8, row: 7, targetBridgeId: "b2" },
      ],
      bridges: [
        { id: "b1", col: 8, row: 12, w: 4 },
        { id: "b2", col: 18, row: 12, w: 4 },
      ],
      keys: [
        { col: 25.2, row: 8.25 },
      ],
      springs: [
        { col: 26.8, row: 12 },
        { col: 30.8, row: 12 },
      ],
      hazards: [
        { col: 13.5, row: 12, minCol: 12.2, maxCol: 17.2, speed: 92, kind: "burr" },
        { col: 24, row: 12, minCol: 22.3, maxCol: 26, speed: 88, kind: "burr" },
        { col: 34.5, row: 12, minCol: 33.4, maxCol: 37, speed: 96, kind: "burr" },
      ],
      flag: { col: 34.8, row: 9.5, requiresKey: true },
    },

    // LEVEL 11: Blossom Skyway — Springs & Bridges High Above!
    {
      id: 11,
      name: "Blossom Skyway",
      theme: "sakura",
      cols: 40,
      rows: 14,
      spawn: { col: 1.5, row: 11 },
      mission: {
        label: "Collect 7 coins, press the Switch & grab the Key!",
        minCoins: 7,
        requireKey: true,
        requireSwitches: 1,
      },
      platforms: [
        { col: 0, row: 12, w: 7, h: 2, kind: "ground" },
        { col: 10, row: 12, w: 6, h: 2, kind: "ground" },
        { col: 21, row: 12, w: 6, h: 2, kind: "ground" },
        { col: 31, row: 12, w: 9, h: 2, kind: "ground" },
        { col: 10.5, row: 9.5, w: 3.5, h: 0.75, kind: "wood" },
        { col: 12, row: 7, w: 3, h: 0.75, kind: "stone" },
        { col: 22.5, row: 9.25, w: 3, h: 0.75, kind: "wood" },
        { col: 27.8, row: 9.5, w: 2.5, h: 0.75, kind: "wood" },
        { col: 33, row: 9.5, w: 3, h: 0.75, kind: "stone" },
      ],
      mysteries: [
        { col: 3.5, row: 9.25, reward: "mushroom" },
        { col: 23.5, row: 6.75, reward: "mushroom" },
        { col: 34, row: 7, reward: "coin" },
      ],
      bricks: [
        { col: 34, row: 11 },
        { col: 34, row: 10 },
      ],
      coins: [
        { col: 4, row: 11 },
        { col: 8.5, row: 9 },
        { col: 11.5, row: 8.5 },
        { col: 13.5, row: 6 },
        { col: 17.5, row: 11 },
        { col: 19, row: 11 },
        { col: 24, row: 8.25 },
        { col: 29, row: 8.5 },
        { col: 35.5, row: 11 },
        { col: 36.5, row: 11 },
      ],
      switches: [
        { id: "s1", col: 13.2, row: 7, targetBridgeId: "b1" },
      ],
      bridges: [
        { id: "b1", col: 16, row: 12, w: 5 },
      ],
      keys: [
        { col: 24, row: 8.25 },
      ],
      springs: [
        { col: 5.8, row: 12 },
        { col: 10.6, row: 12 },
        { col: 25.8, row: 12 },
      ],
      hazards: [
        { col: 13, row: 12, minCol: 11.8, maxCol: 15.2, speed: 88, kind: "burr" },
        { col: 22.5, row: 12, minCol: 21.2, maxCol: 25, speed: 94, kind: "burr" },
        { col: 36, row: 12, minCol: 34.8, maxCol: 39, speed: 100, kind: "burr" },
      ],
      flag: { col: 37.8, row: 12, requiresKey: true },
    },

    // LEVEL 12: Aurora Citadel — Grand 12-Level Finale!
    {
      id: 12,
      name: "Aurora Citadel",
      theme: "aurora",
      cols: 42,
      rows: 14,
      spawn: { col: 1.5, row: 11 },
      mission: {
        label: "Collect 8 coins, press 2 Switches & claim the Aurora Flag!",
        minCoins: 8,
        requireKey: true,
        requireSwitches: 2,
      },
      platforms: [
        { col: 0, row: 12, w: 8, h: 2, kind: "ground" },
        { col: 12, row: 12, w: 7, h: 2, kind: "ground" },
        { col: 23, row: 12, w: 7, h: 2, kind: "ground" },
        { col: 33, row: 12, w: 9, h: 2, kind: "ground" },
        { col: 3, row: 9.5, w: 3, h: 0.75, kind: "wood" },
        { col: 4.5, row: 7, w: 3, h: 0.75, kind: "stone" },
        { col: 13.5, row: 9.5, w: 3, h: 0.75, kind: "wood" },
        { col: 15, row: 7, w: 3, h: 0.75, kind: "stone" },
        { col: 24, row: 9, w: 3, h: 0.75, kind: "wood" },
        { col: 25, row: 6.5, w: 3, h: 0.75, kind: "stone" },
        { col: 30.5, row: 10, w: 2, h: 0.75, kind: "wood" },
        { col: 34.5, row: 10.5, w: 2, h: 0.75, kind: "wood" },
        { col: 36.8, row: 9, w: 4, h: 0.75, kind: "stone" },
      ],
      mysteries: [
        { col: 14, row: 7, reward: "mushroom" },
        { col: 32.5, row: 7, reward: "mushroom" },
      ],
      bricks: [
        { col: 34.5, row: 11.25 },
        { col: 34.5, row: 10.25 },
      ],
      coins: [
        { col: 4, row: 8.5 },
        { col: 5.5, row: 6 },
        { col: 9.5, row: 11 },
        { col: 10.5, row: 11 },
        { col: 14.5, row: 8.5 },
        { col: 16, row: 6 },
        { col: 20.5, row: 11 },
        { col: 21.5, row: 11 },
        { col: 25.2, row: 8 },
        { col: 31.5, row: 9 },
        { col: 37.8, row: 11 },
      ],
      switches: [
        { id: "s1", col: 6, row: 7, targetBridgeId: "b1" },
        { id: "s2", col: 16.8, row: 7, targetBridgeId: "b2" },
      ],
      bridges: [
        { id: "b1", col: 8, row: 12, w: 4 },
        { id: "b2", col: 19, row: 12, w: 4 },
      ],
      keys: [
        { col: 26.5, row: 5.5 },
      ],
      springs: [
        { col: 23.4, row: 12 },
        { col: 29, row: 12 },
        { col: 35.5, row: 12 },
      ],
      hazards: [
        { col: 14, row: 12, minCol: 12.2, maxCol: 18, speed: 95, kind: "burr" },
        { col: 25.5, row: 12, minCol: 24.4, maxCol: 28.2, speed: 95, kind: "burr" },
        { col: 38, row: 12, minCol: 36, maxCol: 40.8, speed: 102, kind: "burr" },
      ],
      flag: { col: 39.2, row: 9, requiresKey: true },
    },
  ];

  // Deterministic PRNG for consistent endless levels (Level 13, 14, 15...)
  const ENDLESS_THEMES = ["meadow", "sunset", "twilight", "canyon", "starlight", "sakura", "aurora"];
  const ENDLESS_PREFIX = ["Sunny", "Golden", "Dreamy", "Breezy", "Sparkle", "Blossom", "Aurora", "Starry"];
  const ENDLESS_SUFFIX = ["Trail", "Valley", "Bridges", "Ridge", "Gardens", "Skyway", "Run", "Summit"];

  function createRng(seed) {
    let s = (seed * 2654435761) >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function generateEndlessLevel(levelId) {
    const rng = createRng(levelId * 97 + 13);
    const theme = ENDLESS_THEMES[(levelId - 1) % ENDLESS_THEMES.length];
    const name = `${ENDLESS_PREFIX[Math.floor(rng() * ENDLESS_PREFIX.length)]} ${ENDLESS_SUFFIX[Math.floor(rng() * ENDLESS_SUFFIX.length)]}`;
    const numMidIslands = 2 + (levelId % 2); // 2 or 3 middle islands
    const requireKey = levelId % 2 === 1;
    const platforms = [];
    const mysteries = [];
    const bricks = [];
    const coins = [];
    const switches = [];
    const bridges = [];
    const keys = [];
    const springs = [];
    const hazards = [];

    let curCol = 0;
    let bridgeCount = 0;
    let switchCount = 0;
    let placedMushroom = false;
    let keyPlaced = false;

    // Starting island (always generous & safe; mystery block sits clear of switch ledges)
    const startW = 8;
    platforms.push({ col: 0, row: 12, w: startW, h: 2, kind: "ground" });
    platforms.push({ col: 4, row: 9.5, w: 3, h: 0.75, kind: "wood" });
    coins.push({ col: 4.5, row: 8.5 }, { col: 5.5, row: 8.5 });
    mysteries.push({ col: 2, row: 9, reward: "mushroom" });
    placedMushroom = true;
    curCol = startW;

    for (let i = 0; i < numMidIslands; i++) {
      const useBridge = rng() < 0.62;
      const gap = useBridge ? 4 : 2.5;
      const nextCol = curCol + gap;
      const islW = 7 + Math.floor(rng() * 2);

      if (useBridge) {
        bridgeCount += 1;
        switchCount += 1;
        const bId = `b${bridgeCount}`;
        const sId = `s${switchCount}`;
        bridges.push({ id: bId, col: curCol, row: 12, w: gap });
        // Place switch on elevated stone ledge on right half of PREVIOUS island (clear of mystery blocks!)
        const swCol = curCol - 2.6;
        platforms.push({ col: swCol - 1, row: 7, w: 2.6, h: 0.75, kind: "stone" });
        switches.push({ id: sId, col: swCol, row: 7, targetBridgeId: bId });
        coins.push({ col: curCol + 1.2, row: 11 }, { col: curCol + 2.4, row: 11 });
      } else {
        coins.push({ col: curCol + gap * 0.5, row: 9.5 });
        if (rng() < 0.65) {
          springs.push({ col: curCol - 1.1, row: 12 });
        }
      }

      platforms.push({ col: nextCol, row: 12, w: islW, h: 2, kind: "ground" });
      platforms.push({ col: nextCol + 2.5, row: 9.5, w: 3, h: 0.75, kind: "wood" });
      coins.push({ col: nextCol + 3.1, row: 8.5 }, { col: nextCol + 4.1, row: 8.5 });

      if (!keyPlaced && requireKey && i === numMidIslands - 1) {
        keys.push({ col: nextCol + 3.6, row: 8.25 });
        keyPlaced = true;
      }

      if (!placedMushroom || rng() < 0.45) {
        mysteries.push({ col: nextCol + 1, row: 9, reward: !placedMushroom ? "mushroom" : "coin" });
        placedMushroom = true;
      }

      if (rng() < 0.55) {
        bricks.push({ col: nextCol + islW - 1.2, row: 11 });
      }

      const speed = Math.min(115, 82 + Math.floor((levelId - 12) * 2.5));
      hazards.push({
        col: nextCol + islW * 0.45,
        row: 12,
        minCol: nextCol + 0.5,
        maxCol: nextCol + islW - 2.2,
        speed,
        kind: "burr",
      });

      curCol = nextCol + islW;
    }

    // Final Flag Island (safe 2.25-tile gap + spring edge)
    const finalGap = 2.25;
    const finalCol = curCol + finalGap;
    const finalW = 7;
    coins.push({ col: curCol + finalGap * 0.5, row: 9.8 });
    platforms.push({ col: finalCol, row: 12, w: finalW, h: 2, kind: "ground" });
    if (rng() < 0.5) {
      springs.push({ col: finalCol + 0.8, row: 12 });
      platforms.push({ col: finalCol + 2, row: 9.5, w: 3.5, h: 0.75, kind: "stone" });
      coins.push({ col: finalCol + 2.8, row: 8.5 });
      var flagInfo = { col: finalCol + 4.3, row: 9.5, requiresKey: requireKey };
    } else {
      var flagInfo = { col: finalCol + 4.8, row: 12, requiresKey: requireKey };
    }

    const totalCols = finalCol + finalW;
    const minCoins = Math.min(coins.length - 1, 5 + (levelId % 4));
    const parts = [`Collect ${minCoins} coins`];
    if (switchCount > 0) parts.push(`press ${switchCount === 1 ? "the Switch" : `${switchCount} Switches`}`);
    if (requireKey) parts.push("grab the Key");
    const missionLabel = `${parts.join(", ")} & reach the Flag!`;

    return {
      id: levelId,
      name,
      theme,
      isEndless: true,
      cols: totalCols,
      rows: 14,
      spawn: { col: 1.5, row: 11 },
      mission: {
        label: missionLabel,
        minCoins,
        requireKey,
        requireSwitches: switchCount,
      },
      platforms,
      mysteries,
      bricks,
      coins,
      switches,
      bridges,
      keys,
      springs,
      hazards,
      flag: flagInfo,
    };
  }

  function getLevelByIndex(idx) {
    if (idx < LEVELS.length) return LEVELS[idx];
    return generateEndlessLevel(idx + 1);
  }

  global.SCQLevels = {
    TILE_SIZE: T,
    LIST: LEVELS,
    getByIndex: getLevelByIndex,
    generateEndlessLevel,
  };
})(window);
