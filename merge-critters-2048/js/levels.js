/**
 * Level progression & difficulty definitions for New Merge Critters 2048.
 *
 * Tester-friendly targets (always 1 card to complete):
 * - Easy:   1x 128
 * - Medium: 1x 256
 * - Hard:   1x 512
 */
(function () {
  const DIFF_BASE = {
    easy:   { targetValue: 128, count: 1, mult: 1 },
    medium: { targetValue: 256, count: 1, mult: 1.5 },
    hard:   { targetValue: 512, count: 1, mult: 2 },
  };

  function getLevelConfig(levelNum, difficulty = 'easy') {
    const lvl = Math.max(1, Number(levelNum) || 1);
    const cfg = DIFF_BASE[difficulty] || DIFF_BASE.easy;

    const baseReward = 100 + (lvl - 1) * 25;
    const reward = Math.round(baseReward * cfg.mult);
    const text = `Reach ${cfg.targetValue} (1 card)`;

    return {
      level: lvl,
      targetValue: cfg.targetValue,
      targetCount: cfg.count,
      reward,
      text,
    };
  }

  window.Levels = {
    getLevelConfig,
  };
})();
