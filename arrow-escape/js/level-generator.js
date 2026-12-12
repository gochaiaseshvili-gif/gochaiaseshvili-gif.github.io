(function (global) {
  'use strict';

  const DIRS = {
    UP: { dr: -1, dc: 0, name: 'UP' },
    RIGHT: { dr: 0, dc: 1, name: 'RIGHT' },
    DOWN: { dr: 1, dc: 0, name: 'DOWN' },
    LEFT: { dr: 0, dc: -1, name: 'LEFT' }
  };

  const DIR_LIST = [DIRS.UP, DIRS.RIGHT, DIRS.DOWN, DIRS.LEFT];

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function getLevelConfig(levelNum, difficultyMode) {
    const lvl = Math.max(1, Math.floor(levelNum));
    const mode = (difficultyMode || 'easy').toLowerCase();
    let gridSize, targetArrows, minLen, maxLen, difficulty, turnChance, modeSeed;

    if (mode === 'easy') {
      difficulty = 'Easy';
      modeSeed = 1;
      gridSize = lvl % 2 === 1 && lvl <= 3 ? 4 : 5;
      targetArrows = Math.min(6, 4 + ((lvl - 1) % 3)); // 4 to 6 arrows
      minLen = 2;
      maxLen = gridSize === 4 ? 3 : 4;
      turnChance = 0.78;
    } else if (mode === 'medium') {
      difficulty = 'Medium';
      modeSeed = 2;
      const step = (lvl - 1) % 15;
      gridSize = step < 7 ? 6 : 7;
      targetArrows = Math.round(8 + (step / 14) * 4); // 8 to 12 arrows
      minLen = 2;
      maxLen = gridSize === 6 ? 4 : 5;
      turnChance = 0.86;
    } else {
      difficulty = 'Hard';
      modeSeed = 3;
      const step = Math.min(30, (lvl - 1) % 35);
      gridSize = step < 10 ? 10 : (step < 22 ? 11 : 12);
      targetArrows = Math.round(45 + (step / 30) * 35); // 45 to 80
      minLen = 2;
      maxLen = 5;
      turnChance = 0.92;
    }

    return { level: lvl, gridSize, targetArrows, minLen, maxLen, difficulty, turnChance, modeSeed };
  }

  function inBounds(r, c, size) {
    return r >= 0 && r < size && c >= 0 && c < size;
  }

  function isRayClear(hr, hc, dir, occupied, size) {
    let r = hr + dir.dr;
    let c = hc + dir.dc;
    while (inBounds(r, c, size)) {
      if (occupied[r][c] !== null) return false;
      r += dir.dr;
      c += dir.dc;
    }
    return true;
  }

  function isOnForwardRay(r, c, hr, hc, dir) {
    if (dir.dr === -1) return c === hc && r < hr;
    if (dir.dr === 1) return c === hc && r > hr;
    if (dir.dc === -1) return r === hr && c < hc;
    if (dir.dc === 1) return r === hr && c > hc;
    return false;
  }

  function getRayCells(hr, hc, dir, size) {
    const cells = [];
    let r = hr + dir.dr;
    let c = hc + dir.dc;
    while (inBounds(r, c, size)) {
      cells.push({ r, c });
      r += dir.dr;
      c += dir.dc;
    }
    return cells;
  }

  function shuffleInPlace(arr, rng) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  /**
   * Generates a guaranteed-solvable level using reverse placement.
   * Each placed arrow has a clear forward ray at placement time,
   * and its body can block earlier-placed arrows' rays.
   * Reversing the placement order yields a 100% valid solution.
   */
  function generateLevel(levelNum, difficultyMode) {
    const config = getLevelConfig(levelNum, difficultyMode);
    const maxVariants = config.difficulty === 'Hard' ? 18 : 12;
    const minFreeTarget = config.difficulty === 'Easy' ? 1 : 2;

    // Evaluate multiple deterministic seeds across ALL difficulties and pick the most tangled
    // (fewest initially free arrows, then most total arrows)
    let best = null;
    let bestInitialFree = Infinity;
    for (let variant = 0; variant < maxVariants; variant++) {
      const candidate = generateSingleBoard(config, variant);
      const initialFree = candidate.arrows.filter((a) =>
        getBlockingInfo(a, candidate.arrows, candidate.gridSize).clear
      ).length;

      if (
        !best ||
        initialFree < bestInitialFree ||
        (initialFree === bestInitialFree && candidate.arrows.length > best.arrows.length)
      ) {
        best = candidate;
        bestInitialFree = initialFree;
      }
      if (bestInitialFree <= minFreeTarget && best.arrows.length >= Math.min(config.targetArrows, 24)) {
        break;
      }
    }
    return best;
  }

  function generateSingleBoard(config, variantOffset) {
    const { gridSize, targetArrows, minLen, maxLen, difficulty, turnChance, modeSeed } = config;
    const rng = mulberry32(
      (((config.level * 2654435761) ^ (modeSeed * 0x9e3779b9)) + variantOffset * 1013904223) >>> 0
    );

    const occupied = Array.from({ length: gridSize }, () => Array(gridSize).fill(null));
    // blockingTargets[r][c] = array of arrow indices in placedReverse whose ray passes through (r, c)
    const rayOwners = Array.from({ length: gridSize }, () => Array.from({ length: gridSize }, () => []));
    const placedReverse = [];

    let nextId = 1;
    let attempts = 0;
    const maxAttempts = targetArrows * 85;

    while (placedReverse.length < targetArrows && attempts < maxAttempts) {
      attempts++;

      // Build candidate (head, dir) pairs with clear forward rays
      const candidates = [];
      for (let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridSize; c++) {
          if (occupied[r][c] !== null) continue;
          for (let d = 0; d < DIR_LIST.length; d++) {
            const dir = DIR_LIST[d];
            const neckR = r - dir.dr;
            const neckC = c - dir.dc;
            if (!inBounds(neckR, neckC, gridSize) || occupied[neckR][neckC] !== null) continue;
            if (isRayClear(r, c, dir, occupied, gridSize)) {
              // Massive priority to lock currently unlocked arrows so only 1-3 are free at start
              const rayLen = dir.dr === -1 ? r : (dir.dr === 1 ? gridSize - 1 - r : (dir.dc === -1 ? c : gridSize - 1 - c));
              let score = rng() * 0.2 + Math.min(rayLen, 5) * 0.25;
              if (rayLen === 0) score -= 100.0;

              const ownersH = rayOwners[r][c];
              const ownersN = rayOwners[neckR][neckC];
              let unlockedLocked = 0;
              const seenOwners = new Set();

              for (let i = 0; i < ownersH.length; i++) {
                const oi = ownersH[i];
                if (!placedReverse[oi].locked && !seenOwners.has(oi)) {
                  seenOwners.add(oi);
                  unlockedLocked++;
                  score += 50.0 + oi * 0.5;
                } else {
                  score += 1.0;
                }
              }
              for (let i = 0; i < ownersN.length; i++) {
                const oi = ownersN[i];
                if (!placedReverse[oi].locked && !seenOwners.has(oi)) {
                  seenOwners.add(oi);
                  unlockedLocked++;
                  score += 55.0 + oi * 0.5;
                } else {
                  score += 1.2;
                }
              }
              if (unlockedLocked > 0) score += 20.0;

              candidates.push({ hr: r, hc: c, neckR, neckC, dir, score });
            }
          }
        }
      }

      if (candidates.length === 0) break;

      // Pick the highest-scoring locking candidate (top 2 for slight variety)
      candidates.sort((a, b) => b.score - a.score);
      const topPool = candidates[0].score >= 40 ? 1 : Math.min(candidates.length, 3);
      const chosen = candidates[Math.floor(rng() * topPool)];

      const desiredLen = minLen + Math.floor(rng() * (maxLen - minLen + 1));
      const path = [
        { r: chosen.hr, c: chosen.hc },
        { r: chosen.neckR, c: chosen.neckC }
      ];

      const inPath = new Set([
        chosen.hr + ',' + chosen.hc,
        chosen.neckR + ',' + chosen.neckC
      ]);

      let currR = chosen.neckR;
      let currC = chosen.neckC;
      let prevDir = { dr: chosen.neckR - chosen.hr, dc: chosen.neckC - chosen.hc };

      while (path.length < desiredLen) {
        const neighbors = [];
        for (let d = 0; d < DIR_LIST.length; d++) {
          const nd = DIR_LIST[d];
          const nr = currR + nd.dr;
          const nc = currC + nd.dc;
          const key = nr + ',' + nc;
          if (!inBounds(nr, nc, gridSize)) continue;
          if (occupied[nr][nc] !== null) continue;
          if (inPath.has(key)) continue;
          if (isOnForwardRay(nr, nc, chosen.hr, chosen.hc, chosen.dir)) continue;

          const isStraight = nd.dr === prevDir.dr && nd.dc === prevDir.dc;
          let weight = 1.0;
          const owners = rayOwners[nr][nc];
          for (let i = 0; i < owners.length; i++) {
            weight += placedReverse[owners[i]].locked ? 1.5 : 40.0;
          }
          if (!isStraight && rng() < turnChance) weight += 1.4;
          if (isStraight && rng() >= turnChance) weight += 1.0;

          neighbors.push({ r: nr, c: nc, dir: nd, weight });
        }

        if (neighbors.length === 0) break;

        neighbors.sort((a, b) => b.weight - a.weight);
        const pickIdx = neighbors.length > 1 && rng() < 0.25 ? 1 : 0;
        const nextCell = neighbors[pickIdx];

        path.push({ r: nextCell.r, c: nextCell.c });
        inPath.add(nextCell.r + ',' + nextCell.c);
        currR = nextCell.r;
        currC = nextCell.c;
        prevDir = nextCell.dir;
      }

      if (path.length < minLen && placedReverse.length > 0 && attempts < maxAttempts * 0.7) {
        continue;
      }

      // Reverse path so index 0 is tail and last index is head
      const cells = path.slice().reverse();
      const id = nextId++;

      const arrowIdx = placedReverse.length;
      for (let i = 0; i < cells.length; i++) {
        const cr = cells[i].r;
        const cc = cells[i].c;
        occupied[cr][cc] = id;
        const owners = rayOwners[cr][cc];
        for (let j = 0; j < owners.length; j++) {
          placedReverse[owners[j]].locked = true;
        }
      }

      const rayCells = getRayCells(chosen.hr, chosen.hc, chosen.dir, gridSize);
      for (let i = 0; i < rayCells.length; i++) {
        rayOwners[rayCells[i].r][rayCells[i].c].push(arrowIdx);
      }

      placedReverse.push({
        id: id,
        cells: cells,
        dir: chosen.dir.name,
        locked: false
      });
    }

    // Reverse so solutionOrder[0] is the first valid move
    const arrows = placedReverse.slice().reverse();

    // Pass 2 (All modes): Wind tails into remaining empty pockets & lock later arrows
    if (arrows.length >= 2) {
      let extended = true;
      let safety = 0;
      while (extended && safety < gridSize * gridSize * 2) {
        extended = false;
        safety++;
        for (let idx = 0; idx < arrows.length; idx++) {
          const arrow = arrows[idx];
          const head = arrow.cells[arrow.cells.length - 1];
          const tail = arrow.cells[0];
          const dir = DIRS[arrow.dir];

          // Collect all cells on forward rays of arrows that must be removed BEFORE this arrow (forbidden)
          // and arrows removed AFTER this arrow (preferred targets to tangle/lock!)
          const forbidden = new Set();
          const laterTargets = new Set();
          for (let otherIdx = 0; otherIdx < arrows.length; otherIdx++) {
            if (otherIdx === idx) continue;
            const oa = arrows[otherIdx];
            const oHead = oa.cells[oa.cells.length - 1];
            const oRay = getRayCells(oHead.r, oHead.c, DIRS[oa.dir], gridSize);
            for (let k = 0; k < oRay.length; k++) {
              const key = oRay[k].r + ',' + oRay[k].c;
              if (otherIdx < idx) forbidden.add(key);
              else laterTargets.add(key);
            }
          }

          const dirsShuffled = shuffleInPlace(DIR_LIST.slice(), rng);
          let bestMove = null;
          for (let d = 0; d < dirsShuffled.length; d++) {
            const nd = dirsShuffled[d];
            const nr = tail.r + nd.dr;
            const nc = tail.c + nd.dc;
            if (!inBounds(nr, nc, gridSize)) continue;
            if (occupied[nr][nc] !== null) continue;
            if (isOnForwardRay(nr, nc, head.r, head.c, dir)) continue;
            const key = nr + ',' + nc;
            if (forbidden.has(key)) continue;

            if (laterTargets.has(key)) {
              bestMove = { r: nr, c: nc };
              break;
            }
            if (!bestMove) bestMove = { r: nr, c: nc };
          }

          if (bestMove) {
            arrow.cells.unshift(bestMove);
            occupied[bestMove.r][bestMove.c] = arrow.id;
            extended = true;
          }
        }
      }
    }

    const solutionIds = arrows.map((a) => a.id);

    // Shuffle display order while preserving exact geometry
    const displayArrows = shuffleInPlace(arrows.slice(), rng);

    return {
      level: config.level,
      gridSize: gridSize,
      difficulty: difficulty,
      arrows: displayArrows,
      solutionIds: solutionIds
    };
  }

  /**
   * Checks if an arrow's forward ray to the board edge is clear of other arrows.
   */
  function getBlockingInfo(arrow, activeArrows, gridSize) {
    if (arrow.isBreaker) {
      return { clear: true, blockerId: null, blockerCell: null, freeSteps: gridSize };
    }

    const dir = DIRS[arrow.dir];
    const head = arrow.cells[arrow.cells.length - 1];

    const occupied = new Map();
    for (let i = 0; i < activeArrows.length; i++) {
      const a = activeArrows[i];
      if (a.id === arrow.id) continue;
      for (let j = 0; j < a.cells.length; j++) {
        const c = a.cells[j];
        occupied.set(c.r + ',' + c.c, a.id);
      }
    }

    let r = head.r + dir.dr;
    let c = head.c + dir.dc;
    let steps = 0;
    while (inBounds(r, c, gridSize)) {
      const key = r + ',' + c;
      if (occupied.has(key)) {
        return {
          clear: false,
          blockerId: occupied.get(key),
          blockerCell: { r, c },
          freeSteps: steps
        };
      }
      steps++;
      r += dir.dr;
      c += dir.dc;
    }

    return { clear: true, blockerId: null, blockerCell: null, freeSteps: steps };
  }

  /**
   * Finds the best valid movable arrow for the Hint system.
   */
  function findHintArrow(activeArrows, solutionIds, gridSize) {
    const activeMap = new Map();
    for (let i = 0; i < activeArrows.length; i++) {
      activeMap.set(activeArrows[i].id, activeArrows[i]);
    }

    // Prefer the earliest arrow in the guaranteed solution that is currently movable
    for (let i = 0; i < solutionIds.length; i++) {
      const arrow = activeMap.get(solutionIds[i]);
      if (arrow && getBlockingInfo(arrow, activeArrows, gridSize).clear) {
        return arrow;
      }
    }

    // Fallback: any movable arrow
    for (let i = 0; i < activeArrows.length; i++) {
      if (getBlockingInfo(activeArrows[i], activeArrows, gridSize).clear) {
        return activeArrows[i];
      }
    }

    return null;
  }

  global.LevelGenerator = {
    DIRS: DIRS,
    getLevelConfig: getLevelConfig,
    generateLevel: generateLevel,
    getBlockingInfo: getBlockingInfo,
    findHintArrow: findHintArrow
  };
})(window);
