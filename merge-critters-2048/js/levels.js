/**
 * Level progression & difficulty scaling for New Merge Critters 2048.
 *
 * Difficulty starting targets (Level 1):
 * - Easy:   128
 * - Medium: 256
 * - Hard:   512
 *
 * As levels increase, both target count (1 -> 2) and target tier step up gently.
 */
(function () {
  const DIFF_START_POWER = {
    easy: 7,   // 2^7 = 128
    medium: 8, // 2^8 = 256
    hard: 9,   // 2^9 = 512
  };

  const DIFF_REWARD_MULT = {
    easy: 1,
    medium: 1.5,
    hard: 2,
  };

  function getLevelConfig(levelNum, difficulty = 'easy') {
    const lvl = Math.max(1, Number(levelNum) || 1);
    const startPow = DIFF_START_POWER[difficulty] ?? 7;
    const mult = DIFF_REWARD_MULT[difficulty] ?? 1;

    // Step up gently: every 2 levels doubles the target number;
    // odd levels require 1 card, even levels require 2 cards (and 3+ on high levels).
    const tierOffset = Math.floor((lvl - 1) / 2);
    const pow = Math.min(12, startPow + tierOffset); // cap at 4096 (2^12)
    const targetValue = Math.pow(2, pow);

    let targetCount = (lvl - 1) % 2 === 0 ? 1 : 2;
    if (pow === 12 && lvl > 8) {
      targetCount = Math.min(4, 2 + Math.floor((lvl - 8) / 2));
    }

    const baseReward = 100 + (lvl - 1) * 35;
    const reward = Math.round(baseReward * mult);
    const text =
      targetCount === 1
        ? `Reach ${targetValue} (1 card)`
        : `Reach ${targetValue} (${targetCount} cards)`;

    return {
      level: lvl,
      targetValue,
      targetCount,
      reward,
      text,
    };
  }

  window.Levels = {
    getLevelConfig,
  };
})();
