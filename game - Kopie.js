const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const bestScoreEl = document.getElementById("best-score");
const livesEl = document.getElementById("lives");
const difficultyLabelEl = document.getElementById("difficulty-label");
const currencyEl = document.getElementById("currency");
const shipLabelEl = document.getElementById("ship-label");
const levelEl = document.getElementById("level");
const expEl = document.getElementById("exp");
const overlayEl = document.getElementById("overlay");

const storageKeys = {
  bestScore: "sternenflug-best",
  currency: "sternenflug-currency",
  unlockedShips: "sternenflug-unlocked-ships",
  selectedShip: "sternenflug-selected-ship"
};

const shipConfig = {
  allrounder: {
    label: "Allrounder",
    description: "Kann alles ein bisschen, aber nichts extrem gut.",
    cost: 0,
    color: "#8fd3ff",
    accent: "#ffd166",
    speedBonus: 0.45,
    livesBonus: 1,
    width: 40,
    height: 24,
    statsText: "Tempo solide, Leben solide, Kontrolle gut",
    specialName: "Sucher-Kern",
    specialText: "Auto-Raketen, Leertaste: Extra-Salve"
  },
  swift: {
    label: "Blitz",
    description: "Sehr schnell und wendig, dafuer mit weniger Reserven.",
    cost: 25,
    color: "#8affc1",
    accent: "#f8ff9a",
    speedBonus: 1.8,
    livesBonus: -1,
    width: 34,
    height: 20,
    statsText: "Tempo hoch, Leben niedrig, kleine Trefferflaeche",
    specialName: "Lichtlanze",
    specialText: "Leertaste: Durchdringender Schnellstrahl"
  },
  tank: {
    label: "Bollwerk",
    description: "Haelt mehr aus, ist dafuer etwas traeger.",
    cost: 40,
    color: "#ff9b8a",
    accent: "#ffe2a8",
    speedBonus: -0.8,
    livesBonus: 2,
    width: 50,
    height: 28,
    statsText: "Tempo niedrig, Leben hoch, groessere Trefferflaeche",
    specialName: "Belagerungsmoerser",
    specialText: "Leertaste: Schwerer Explosivschuss"
  }
};

const difficultyConfig = {
  easy: {
    label: "Leicht",
    description: "Entspanntes Tempo mit mehr Reaktionszeit.",
    playerSpeed: 6.5,
    lives: 4,
    starSpawnFrames: 38,
    asteroidSpawnFrames: 82,
    asteroidMinFrames: 32,
    starSpeedMin: 2.2,
    starSpeedMax: 3.1,
    asteroidSpeedFactor: 0.92,
    scoreRamp: 0.02,
    shootCooldown: 16
  },
  normal: {
    label: "Normal",
    description: "Ausgewogen und flott, genau richtig fuer eine Runde zwischendurch.",
    playerSpeed: 6,
    lives: 3,
    starSpawnFrames: 42,
    asteroidSpawnFrames: 68,
    asteroidMinFrames: 22,
    starSpeedMin: 2.5,
    starSpeedMax: 4,
    asteroidSpeedFactor: 1,
    scoreRamp: 0.03,
    shootCooldown: 14
  },
  hard: {
    label: "Schwer",
    description: "Schneller, dichter und deutlich gemeiner.",
    playerSpeed: 5.5,
    lives: 2,
    starSpawnFrames: 48,
    asteroidSpawnFrames: 54,
    asteroidMinFrames: 16,
    starSpeedMin: 3.1,
    starSpeedMax: 4.8,
    asteroidSpeedFactor: 1.1,
    scoreRamp: 0.05,
    shootCooldown: 12
  }
};

const asteroidTypes = [
  {
    type: "small",
    minLevel: 1,
    weight: 0.45,
    radiusMin: 11,
    radiusMax: 17,
    speedMin: 4.5,
    speedMax: 6.6,
    hp: 1,
    damage: 1,
    score: 14,
    currency: 0,
    color: "#ffbe6b",
    shadow: "#ffe3b3"
  },
  {
    type: "medium",
    minLevel: 1,
    weight: 0.35,
    radiusMin: 18,
    radiusMax: 25,
    speedMin: 3.2,
    speedMax: 4.7,
    hp: 2,
    damage: 1,
    score: 24,
    currency: 1,
    color: "#ff8a5b",
    shadow: "#ffd3c1"
  },
  {
    type: "large",
    minLevel: 1,
    weight: 0.2,
    radiusMin: 28,
    radiusMax: 40,
    speedMin: 2.1,
    speedMax: 3.5,
    hp: 4,
    damage: 2,
    score: 42,
    currency: 2,
    color: "#d96b57",
    shadow: "#ffc9ba"
  },
  {
    type: "swarm",
    minLevel: 3,
    weight: 0.26,
    radiusMin: 8,
    radiusMax: 12,
    speedMin: 4.8,
    speedMax: 6.9,
    hp: 1,
    damage: 1,
    score: 9,
    currency: 0,
    color: "#ffc77f",
    shadow: "#fff0cb"
  },
  {
    type: "crystal",
    minLevel: 4,
    weight: 0.14,
    radiusMin: 16,
    radiusMax: 24,
    speedMin: 4.2,
    speedMax: 5.6,
    hp: 3,
    damage: 1,
    score: 34,
    currency: 1,
    color: "#8bd6ff",
    shadow: "#d8f1ff"
  },
  {
    type: "glider",
    minLevel: 5,
    weight: 0.13,
    radiusMin: 16,
    radiusMax: 23,
    speedMin: 2.9,
    speedMax: 4.1,
    hp: 3,
    damage: 1,
    score: 32,
    currency: 1,
    color: "#9fe3b2",
    shadow: "#dbffe4"
  },
  {
    type: "molten",
    minLevel: 7,
    weight: 0.1,
    radiusMin: 24,
    radiusMax: 34,
    speedMin: 2.8,
    speedMax: 4.1,
    hp: 5,
    damage: 2,
    score: 58,
    currency: 2,
    color: "#ff6d4d",
    shadow: "#ffd0b8"
  },
  {
    type: "ancient",
    minLevel: 10,
    weight: 0.06,
    radiusMin: 34,
    radiusMax: 46,
    speedMin: 1.8,
    speedMax: 2.9,
    hp: 7,
    damage: 3,
    score: 84,
    currency: 3,
    color: "#9f8f7e",
    shadow: "#ddd1c4"
  },
  {
    type: "shielded",
    minLevel: 6,
    weight: 0.1,
    radiusMin: 22,
    radiusMax: 30,
    speedMin: 2.6,
    speedMax: 3.8,
    hp: 4,
    damage: 2,
    score: 52,
    currency: 2,
    color: "#72b7ff",
    shadow: "#d7ebff"
  }
];

const upgradeRarityConfig = {
  common: {
    label: "Standard",
    minLevel: 1,
    weight: 1,
    className: "common",
    minPercent: 0.08,
    maxPercent: 0.18,
    highRollBias: 1
  },
  rare: {
    label: "Selten",
    minLevel: 3,
    weight: 0.65,
    className: "rare",
    minPercent: 0.14,
    maxPercent: 0.3,
    highRollBias: 1.45
  },
  epic: {
    label: "Episch",
    minLevel: 6,
    weight: 0.3,
    className: "epic",
    minPercent: 0.24,
    maxPercent: 0.48,
    highRollBias: 2
  }
};

const upgradePools = {
  allrounder: [
    {
      id: "allrounder-speed",
      label: "Manoever-Duesen",
      description: "Erhoeht dein Bewegungstempo.",
      rarity: "common",
      apply: (upgrade) => {
        gameState.roundBonuses.speedPercent += getUpgradePercent(upgrade);
        updateDerivedPlayerStats();
      }
    },
    {
      id: "allrounder-hull",
      label: "Reparaturdrohne",
      description: "Erhoeht deine Runden-Reserven.",
      effectType: "hull",
      rarity: "common",
      apply: (upgrade) => {
        applyHullUpgrade(upgrade);
      }
    },
    {
      id: "allrounder-special-homing",
      label: "Jagdmatrix",
      description: "Die Sucherkugeln ziehen deutlich schärfer auf Ziele.",
      effectType: "special",
      rarity: "common",
      apply: (upgrade) => {
        gameState.roundBonuses.specialHomingPercent += getUpgradePercent(upgrade);
      }
    },
    {
      id: "allrounder-special-pierce",
      label: "Phasenkern",
      description: "Sucherkugeln durchschlagen weitere Ziele.",
      effectType: "special-pierce",
      rarity: "rare",
      apply: (upgrade) => {
        gameState.roundBonuses.specialPierce += getFixedPierceValue(upgrade);
      }
    },
    {
      id: "allrounder-special-twin",
      label: "Begleitfeuer",
      description: "Jeder Raketenstart feuert einen schnellen Begleitschuss auf das naechste freie Ziel.",
      effectType: "special-mod",
      rarity: "epic",
      apply: () => {
        gameState.roundBonuses.specialEscortShots = 1;
      }
    }
  ],
  swift: [
    {
      id: "swift-afterburner",
      label: "Nachbrenner",
      description: "Erhoeht dein Bewegungstempo.",
      rarity: "common",
      apply: (upgrade) => {
        gameState.roundBonuses.speedPercent += getUpgradePercent(upgrade);
        updateDerivedPlayerStats();
      }
    },
    {
      id: "swift-shield",
      label: "Leichtes Schild",
      description: "Erhoeht deine Runden-Reserven.",
      effectType: "hull",
      rarity: "common",
      apply: (upgrade) => {
        applyHullUpgrade(upgrade);
      }
    },
    {
      id: "swift-special-charge",
      label: "Fluxbatterie",
      description: "Erhoeht die Ladung der Lichtlanze.",
      effectType: "special",
      rarity: "common",
      apply: (upgrade) => {
        gameState.roundBonuses.specialBeamChargePercent += getUpgradePercent(upgrade);
        gameState.swiftBeamCharge = Math.min(getSwiftBeamMaxCharge(), gameState.swiftBeamCharge + getSwiftBeamMaxCharge() * getUpgradePercent(upgrade));
      }
    },
    {
      id: "swift-special-recharge",
      label: "Rueckspeisung",
      description: "Erhoeht die Auffuellrate der Lichtlanze.",
      effectType: "special",
      rarity: "rare",
      apply: (upgrade) => {
        gameState.roundBonuses.specialBeamRechargePercent += getUpgradePercent(upgrade);
      }
    },
    {
      id: "swift-special-focus",
      label: "Brennfokus",
      description: "Mehr Schaden, aber die Lichtlanze verbraucht mehr Ladung.",
      effectType: "special-tradeoff",
      rarity: "rare",
      apply: (upgrade) => {
        const percent = getUpgradePercent(upgrade);
        gameState.roundBonuses.specialDamagePercent += percent;
        gameState.roundBonuses.specialBeamDrainPercent += percent * 0.65;
      }
    },
    {
      id: "swift-special-prism",
      label: "Prismenspiegel",
      description: "Die Lichtlanze spaltet sich in mehrere Bahnen.",
      effectType: "special",
      rarity: "epic",
      apply: () => {
        gameState.roundBonuses.specialBeamSplit = Math.min(2, gameState.roundBonuses.specialBeamSplit + 1);
      }
    },
    {
      id: "swift-special-overheat",
      label: "Ueberhitzung",
      description: "Getroffene Ziele werden mehrfach von der Lanze nachverbrannt.",
      effectType: "special",
      rarity: "epic",
      apply: (upgrade) => {
        gameState.roundBonuses.specialBeamPulsePercent += getUpgradePercent(upgrade);
      }
    }
  ],
  tank: [
    {
      id: "tank-hull",
      label: "Verstaerkte Panzerung",
      description: "Erhoeht deine Runden-Reserven.",
      effectType: "hull",
      rarity: "common",
      apply: (upgrade) => {
        applyHullUpgrade(upgrade);
      }
    },
    {
      id: "tank-stabilizer",
      label: "Servostabilisatoren",
      description: "Erhoeht dein Bewegungstempo.",
      rarity: "common",
      apply: (upgrade) => {
        gameState.roundBonuses.speedPercent += getUpgradePercent(upgrade);
        updateDerivedPlayerStats();
      }
    },
    {
      id: "tank-special-cluster",
      label: "Clusterladung",
      description: "Der Moerser zerfaellt beim Einschlag in kleinere Sprengladungen.",
      effectType: "special",
      rarity: "common",
      apply: () => {
        gameState.roundBonuses.specialMortarCluster += 1;
      }
    },
    {
      id: "tank-special-aftershock",
      label: "Nachbeben",
      description: "Nach dem Einschlag folgt eine zweite Druckwelle.",
      effectType: "special",
      rarity: "rare",
      apply: () => {
        gameState.roundBonuses.specialMortarAftershock += 1;
      }
    },
    {
      id: "tank-special-proximity",
      label: "Luftzuender",
      description: "Der Moerser detoniert schon nahe am Ziel und kontrolliert mehr Raum.",
      effectType: "special",
      rarity: "epic",
      apply: (upgrade) => {
        gameState.roundBonuses.specialMortarProximityPercent += getUpgradePercent(upgrade);
      }
    }
  ]
};

function loadUnlockedShips() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKeys.unlockedShips) || "[]");
    const validShips = Array.isArray(stored) ? stored.filter((shipId) => shipConfig[shipId]) : [];
    return Array.from(new Set(["allrounder", ...validShips]));
  } catch {
    return ["allrounder"];
  }
}

function loadSelectedShip() {
  const storedShip = localStorage.getItem(storageKeys.selectedShip);
  return shipConfig[storedShip] ? storedShip : "allrounder";
}

const initialUnlockedShips = new Set(loadUnlockedShips());
const selectedShipFromStorage = loadSelectedShip();
const initialSelectedShip = initialUnlockedShips.has(selectedShipFromStorage) ? selectedShipFromStorage : "allrounder";

const gameState = {
  running: false,
  pausedForLevelUp: false,
  score: 0,
  lives: 3,
  currency: Number(localStorage.getItem(storageKeys.currency)) || 0,
  bestScore: Number(localStorage.getItem(storageKeys.bestScore)) || 0,
  difficulty: "easy",
  unlockedShips: initialUnlockedShips,
  selectedShip: initialSelectedShip,
  keys: new Set(),
  stars: [],
  asteroids: [],
  specialAttacks: [],
  effects: [],
  backgroundStars: [],
  specialCooldownLeft: 0,
  allrounderReloads: [0, 0],
  allrounderAutoFireTimer: 0,
  specialTriggerHeld: false,
  swiftBeamCharge: 0,
  swiftBeamLocked: false,
  level: 1,
  exp: 0,
  expToNextLevel: 20,
  pendingLevelUps: 0,
  currentUpgradeChoices: [],
  lastLevelBonus: "Noch kein Bonus",
  levelAnnouncement: "",
  levelAnnouncementTimer: 0,
  roundBonuses: {
    speedPercent: 0,
    specialDamagePercent: 0,
    specialCooldownPercent: 0,
    specialRadiusPercent: 0,
    specialEscortShots: 0,
    specialHomingPercent: 0,
    specialPierce: 0,
    specialBeamChargePercent: 0,
    specialBeamRechargePercent: 0,
    specialBeamDrainPercent: 0,
    specialBeamSplit: 0,
    specialBeamPulsePercent: 0,
    specialMortarCluster: 0,
    specialMortarAftershock: 0,
    specialMortarProximityPercent: 0
  },
  player: {
    x: canvas.width / 2,
    y: canvas.height - 68,
    width: 42,
    height: 24,
    speed: 6
  }
};

let frameId = 0;
let starTimer = 0;
let asteroidTimer = 0;
let nextAsteroidId = 1;

function getDifficulty() {
  return difficultyConfig[gameState.difficulty];
}

function getShip() {
  return shipConfig[gameState.selectedShip];
}

function getUpgradePool() {
  return upgradePools[gameState.selectedShip] || upgradePools.allrounder;
}

function getUpgradeRarity(upgrade) {
  return upgradeRarityConfig[upgrade.rarity] || upgradeRarityConfig.common;
}

function rollUpgradePercent(upgrade) {
  const rarity = getUpgradeRarity(upgrade);
  const highRoll = 1 - Math.pow(Math.random(), rarity.highRollBias);
  return rarity.minPercent + (rarity.maxPercent - rarity.minPercent) * highRoll;
}

function getUpgradePercent(upgrade) {
  return upgrade.rollPercent ?? rollUpgradePercent(upgrade);
}

function formatPercent(value) {
  return `${Math.round(value * 100)}%`;
}

function getRoundedUpgradePercent(upgrade) {
  return Math.round(getUpgradePercent(upgrade) * 100);
}

function getBaseLives() {
  const difficulty = getDifficulty();
  const ship = getShip();
  return Math.max(1, difficulty.lives + ship.livesBonus);
}

function getBasePlayerSpeed() {
  const difficulty = getDifficulty();
  const ship = getShip();
  return Math.max(3.5, difficulty.playerSpeed + ship.speedBonus);
}

function getSwiftBeamMaxCharge() {
  return Math.round(180 * (1 + gameState.roundBonuses.specialBeamChargePercent));
}

function getSwiftBeamUnlockThreshold() {
  return getSwiftBeamMaxCharge() * 0.2;
}

function updateDerivedPlayerStats() {
  gameState.player.speed = Math.max(3.5, getBasePlayerSpeed() * (1 + gameState.roundBonuses.speedPercent));
}

function applyHullUpgrade(upgrade) {
  const rarity = getUpgradeRarity(upgrade);
  const fixedLives = rarity.className === "epic" ? 3 : rarity.className === "rare" ? 2 : 1;
  gameState.lives += fixedLives;
}

function getFixedPierceValue(upgrade) {
  const rarity = getUpgradeRarity(upgrade);
  return rarity.className === "epic" ? 2 : rarity.className === "rare" ? 1 : 0;
}

function getAllrounderSeekers() {
  return gameState.specialAttacks.filter((attack) => attack.kind === "seeker");
}

function isUpgradeAvailable(upgrade) {
  if (upgrade.id === "allrounder-special-twin") {
    return gameState.roundBonuses.specialEscortShots < 1;
  }

  return true;
}

function getClaimedSeekerTargetIds(excludedAttack = null) {
  return new Set(
    gameState.specialAttacks
      .filter(
        (other) =>
          other !== excludedAttack &&
          other.kind === "seeker" &&
          other.targetId !== null
      )
      .map((other) => other.targetId)
  );
}

function getAllrounderReadySlots() {
  return gameState.allrounderReloads.filter((reload) => reload <= 0).length;
}

function getAllrounderTargetCandidates(sourceX, sourceY, claimedTargetIds = new Set()) {
  return gameState.asteroids
    .filter(
      (asteroid) =>
        !asteroid.destroyed &&
        asteroid.y < gameState.player.y + 18 &&
        !claimedTargetIds.has(asteroid.id)
    )
    .sort((a, b) => {
      if (b.maxHp !== a.maxHp) {
        return b.maxHp - a.maxHp;
      }
      if (b.hp !== a.hp) {
        return b.hp - a.hp;
      }
      const da = Math.abs(a.x - sourceX) + Math.max(0, sourceY - a.y) * 0.18;
      const db = Math.abs(b.x - sourceX) + Math.max(0, sourceY - b.y) * 0.18;
      return da - db;
    });
}

function startAllrounderReloads(count) {
  let remaining = count;
  for (let i = 0; i < gameState.allrounderReloads.length && remaining > 0; i += 1) {
    if (gameState.allrounderReloads[i] <= 0) {
      gameState.allrounderReloads[i] = 60;
      remaining -= 1;
    }
  }
}

function getAllrounderBurstCooldown() {
  return Math.max(140, Math.round(210 / (1 + gameState.roundBonuses.specialCooldownPercent * 0.45)));
}

function spawnAllrounderSeeker(config, target, sourceX, sourceY, options = {}) {
  if (!target) {
    return;
  }

  const speed = options.speed || 5.1;
  gameState.specialAttacks.push({
    kind: "seeker",
    x: sourceX + (options.offsetX || 0),
    y: sourceY,
    radius: config.radius * (1 + gameState.roundBonuses.specialRadiusPercent * 0.7) * (options.radiusScale || 1),
    speed,
    damage: config.damage * (1 + gameState.roundBonuses.specialDamagePercent) * (options.damageScale || 1),
    dx: 0,
    dy: -speed * 0.88,
    color: options.color || config.color,
    pierceLeft: Math.max(0, gameState.roundBonuses.specialPierce + (options.extraPierce || 0)),
    life: options.life || 155,
    turnRate: (0.2 + gameState.roundBonuses.specialHomingPercent * 0.24) * (options.turnScale || 1),
    targetId: target.id,
    trailPhase: Math.random() * Math.PI * 2,
    variant: options.variant || "standard"
  });
}

function launchAllrounderEscort(sourceX, sourceY, target, color, damageScale = 1) {
  if (!target || gameState.roundBonuses.specialEscortShots < 1) {
    return;
  }

  const dx = target.x - sourceX;
  const dy = target.y - sourceY;
  const length = Math.max(1, Math.sqrt(dx * dx + dy * dy));
  const speed = 8.6;
  gameState.specialAttacks.push({
    kind: "escort",
    x: sourceX,
    y: sourceY,
    radius: 4,
    damage: (2 + gameState.roundBonuses.specialDamagePercent * 1.4) * damageScale,
    dx: (dx / length) * speed,
    dy: (dy / length) * speed,
    color,
    life: 80
  });
}

function getUpgradeDescription(upgrade) {
  if (upgrade.effectType === "hull") {
    const rarity = getUpgradeRarity(upgrade);
    const fixedLives = rarity.className === "epic" ? 3 : rarity.className === "rare" ? 2 : 1;
    return `${upgrade.description} +${fixedLives} Leben`;
  }

  if (upgrade.effectType === "special-pierce") {
    return `${upgrade.description} +${getFixedPierceValue(upgrade)} Durchschlag`;
  }

  if (upgrade.effectType === "special-mod") {
    return upgrade.description;
  }

  if (upgrade.effectType === "special-shot") {
    return `${upgrade.description} +1 Projektil`;
  }

  if (upgrade.effectType === "special-tradeoff") {
    const percent = getUpgradePercent(upgrade);
    return `${upgrade.description} +${Math.round(percent * 100)}% Schaden / +${Math.round(percent * 65)}% Verbrauch`;
  }

  return `${upgrade.description} ${formatPercent(getUpgradePercent(upgrade))}`;
}

function saveProgress() {
  localStorage.setItem(storageKeys.bestScore, String(gameState.bestScore));
  localStorage.setItem(storageKeys.currency, String(gameState.currency));
  localStorage.setItem(storageKeys.unlockedShips, JSON.stringify(Array.from(gameState.unlockedShips)));
  localStorage.setItem(storageKeys.selectedShip, gameState.selectedShip);
}

function addScore(points) {
  gameState.score += points;
  if (gameState.score > gameState.bestScore) {
    gameState.bestScore = gameState.score;
  }
}

function addCurrency(amount) {
  gameState.currency += amount;
}

function resetGame() {
  const difficulty = getDifficulty();
  const ship = getShip();
  gameState.score = 0;
  gameState.lives = Math.max(1, difficulty.lives + ship.livesBonus);
  gameState.stars = [];
  gameState.asteroids = [];
  gameState.specialAttacks = [];
  gameState.effects = [];
  gameState.level = 1;
  gameState.exp = 0;
  gameState.expToNextLevel = 20;
  gameState.pendingLevelUps = 0;
  gameState.currentUpgradeChoices = [];
  gameState.lastLevelBonus = "Noch kein Bonus";
  gameState.levelAnnouncement = "";
  gameState.levelAnnouncementTimer = 0;
  gameState.pausedForLevelUp = false;
  gameState.allrounderReloads = [0, 0];
  gameState.allrounderAutoFireTimer = 0;
  gameState.specialTriggerHeld = false;
  gameState.roundBonuses = {
    speedPercent: 0,
    specialDamagePercent: 0,
    specialCooldownPercent: 0,
    specialRadiusPercent: 0,
    specialEscortShots: 0,
    specialHomingPercent: 0,
    specialPierce: 0,
    specialBeamChargePercent: 0,
    specialBeamRechargePercent: 0,
    specialBeamDrainPercent: 0,
    specialBeamSplit: 0,
    specialBeamPulsePercent: 0,
    specialMortarCluster: 0,
    specialMortarAftershock: 0,
    specialMortarProximityPercent: 0
  };
  gameState.player.x = canvas.width / 2;
  gameState.player.y = canvas.height - 68;
  updateDerivedPlayerStats();
  gameState.player.width = ship.width;
  gameState.player.height = ship.height;
  gameState.specialCooldownLeft = 0;
  gameState.swiftBeamCharge = getSwiftBeamMaxCharge();
  gameState.swiftBeamLocked = false;
  starTimer = 0;
  asteroidTimer = 0;
  updateHud();
}

function updateHud() {
  scoreEl.textContent = String(gameState.score);
  bestScoreEl.textContent = String(gameState.bestScore);
  livesEl.textContent = String(gameState.lives);
  difficultyLabelEl.textContent = getDifficulty().label;
  currencyEl.textContent = String(gameState.currency);
  shipLabelEl.textContent = getShip().label;
  levelEl.textContent = String(gameState.level);
  expEl.textContent = `${gameState.exp} / ${gameState.expToNextLevel}`;
}

function createLevelUpChoices() {
  const unlockedPool = getUpgradePool().filter(
    (upgrade) => gameState.level >= getUpgradeRarity(upgrade).minLevel && isUpgradeAvailable(upgrade)
  );
  const pool = unlockedPool.length > 0 ? [...unlockedPool] : [...getUpgradePool()];
  const choices = [];
  const targetCount = Math.min(3, pool.length);

  while (choices.length < targetCount && pool.length > 0) {
    const totalWeight = pool.reduce((sum, upgrade) => sum + getUpgradeRarity(upgrade).weight, 0);
    let roll = Math.random() * totalWeight;
    let index = 0;

    for (let i = 0; i < pool.length; i += 1) {
      roll -= getUpgradeRarity(pool[i]).weight;
      if (roll <= 0) {
        index = i;
        break;
      }
    }

    const selectedUpgrade = pool.splice(index, 1)[0];
    let rollPercent = rollUpgradePercent(selectedUpgrade);
    let attempts = 0;
    while (
      choices.some((choice) => getRoundedUpgradePercent(choice) === Math.round(rollPercent * 100)) &&
      attempts < 6
    ) {
      rollPercent = rollUpgradePercent(selectedUpgrade);
      attempts += 1;
    }

    choices.push({
      ...selectedUpgrade,
      rollPercent
    });
  }

  return choices;
}

function triggerLevelAnnouncement(text) {
  gameState.levelAnnouncement = text;
  gameState.levelAnnouncementTimer = 150;
}

function clearNearbyAsteroidsForLevelUp() {
  const clearRadius = 170;
  gameState.asteroids = gameState.asteroids.filter((asteroid) => {
    if (asteroid.isBoss) {
      return true;
    }

    const dx = asteroid.x - gameState.player.x;
    const dy = asteroid.y - gameState.player.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const inDangerZone = distance <= clearRadius + asteroid.radius;

    if (inDangerZone) {
      spawnExplosion(asteroid.x, asteroid.y, asteroid.color, Math.max(6, asteroid.maxHp * 2));
      return false;
    }

    return true;
  });
}

function applyChosenUpgrade(upgradeId) {
  const chosenUpgrade = gameState.currentUpgradeChoices.find((choice) => choice.id === upgradeId);
  if (!chosenUpgrade) {
    return;
  }

  chosenUpgrade.apply(chosenUpgrade);
  gameState.lastLevelBonus = chosenUpgrade.label;
  gameState.pendingLevelUps = Math.max(0, gameState.pendingLevelUps - 1);
  gameState.currentUpgradeChoices = [];
  overlayEl.classList.add("hidden");
  spawnExplosion(gameState.player.x, gameState.player.y - 10, "#9df2b2", 14);
  triggerLevelAnnouncement(`Level ${gameState.level}: ${chosenUpgrade.label}`);
  updateHud();

  if (gameState.pendingLevelUps > 0) {
    showLevelUpOverlay();
    return;
  }

  gameState.pausedForLevelUp = false;
}

function showLevelUpOverlay() {
  gameState.pausedForLevelUp = true;
  gameState.keys.clear();
  clearNearbyAsteroidsForLevelUp();
  gameState.currentUpgradeChoices = createLevelUpChoices();

  overlayEl.innerHTML = `
    <h1>Level Up!</h1>
    <p>Level ${gameState.level} erreicht mit ${getShip().label}.</p>
    <p>Waehle 1 Upgrade fuer diese Runde.</p>
    <div class="upgrade-picker" role="group" aria-label="Level-Up-Auswahl">
      ${gameState.currentUpgradeChoices
        .map(
          (choice) => `
            <button class="upgrade-card upgrade-${getUpgradeRarity(choice).className} ${choice.effectType === "special" || choice.effectType === "special-shot" || choice.effectType === "special-pierce" || choice.effectType === "special-mod" ? "upgrade-special" : ""}" type="button" data-upgrade="${choice.id}">
              <span class="upgrade-badges">
                <span class="upgrade-rarity">${getUpgradeRarity(choice).label}</span>
                ${choice.effectType === "special" || choice.effectType === "special-shot" || choice.effectType === "special-pierce" || choice.effectType === "special-mod" ? '<span class="upgrade-special-tag">Spezialwaffe</span>' : ""}
              </span>
              <span class="upgrade-title">${choice.label}</span>
              <span class="upgrade-text">${getUpgradeDescription(choice)}</span>
            </button>
          `
        )
        .join("")}
    </div>
  `;
  overlayEl.classList.remove("hidden");

  const upgradeButtons = overlayEl.querySelectorAll(".upgrade-card");
  upgradeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      applyChosenUpgrade(button.dataset.upgrade);
    });
  });
}

function gainExp(amount) {
  gameState.exp += amount;

  while (gameState.exp >= gameState.expToNextLevel) {
    gameState.exp -= gameState.expToNextLevel;
    gameState.level += 1;
    gameState.expToNextLevel = Math.round(gameState.expToNextLevel * 1.6 + 10);
    gameState.pendingLevelUps += 1;
  }

  updateHud();

  if (gameState.pendingLevelUps > 0 && !gameState.pausedForLevelUp) {
    showLevelUpOverlay();
  }
}

function createBackgroundStars() {
  gameState.backgroundStars = Array.from({ length: 48 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    size: Math.random() * 2 + 1,
    speed: Math.random() * 0.6 + 0.3
  }));
}

function spawnStar() {
  const difficulty = getDifficulty();
  gameState.stars.push({
    x: Math.random() * (canvas.width - 24) + 12,
    y: -20,
    size: 10,
    speed: difficulty.starSpeedMin + Math.random() * (difficulty.starSpeedMax - difficulty.starSpeedMin)
  });
}

function pickAsteroidType() {
  const availableTypes = asteroidTypes.filter((asteroidType) => gameState.level >= asteroidType.minLevel);
  const totalWeight = availableTypes.reduce((sum, asteroidType) => sum + asteroidType.weight, 0);
  const roll = Math.random() * totalWeight;
  let threshold = 0;
  for (const asteroidType of availableTypes) {
    threshold += asteroidType.weight;
    if (roll <= threshold) {
      return asteroidType;
    }
  }
  return availableTypes[availableTypes.length - 1];
}

function createAsteroidSurface(radius) {
  const pointCount = 9 + Math.floor(Math.random() * 5);
  const points = [];

  for (let i = 0; i < pointCount; i += 1) {
    const angle = (Math.PI * 2 * i) / pointCount;
    const distance = radius * (0.72 + Math.random() * 0.34);
    points.push({ angle, distance });
  }

  const craterCount = radius > 26 ? 4 : radius > 18 ? 3 : 2;
  const craters = Array.from({ length: craterCount }, () => ({
    angle: Math.random() * Math.PI * 2,
    distance: radius * (Math.random() * 0.38),
    size: radius * (0.12 + Math.random() * 0.14)
  }));

  return { points, craters };
}

function createSpecialAsteroidDecor(asteroidType, radius) {
  if (asteroidType.type === "swarm") {
    return {
      ridgeCount: 1,
      glow: "rgba(255, 230, 180, 0.12)",
      drift: (Math.random() - 0.5) * 0.4
    };
  }

  if (asteroidType.type === "crystal") {
    return {
      ridgeCount: 3 + Math.floor(Math.random() * 2),
      glow: "rgba(180, 236, 255, 0.22)",
      drift: (Math.random() - 0.5) * 1.2
    };
  }

  if (asteroidType.type === "glider") {
    return {
      ridgeCount: 2,
      glow: "rgba(185, 255, 214, 0.14)",
      sway: (Math.random() < 0.5 ? -1 : 1) * (1.2 + Math.random() * 0.7)
    };
  }

  if (asteroidType.type === "molten") {
    return {
      fissures: 2 + Math.floor(Math.random() * 2),
      glow: "rgba(255, 132, 84, 0.25)",
      volatileRadius: radius * 2.2
    };
  }

  if (asteroidType.type === "ancient") {
    return {
      plates: 3 + Math.floor(Math.random() * 3),
      glow: "rgba(255, 245, 220, 0.08)",
      repairTimer: 240
    };
  }

  if (asteroidType.type === "shielded") {
    return {
      glow: "rgba(130, 195, 255, 0.16)",
      shield: 2,
      maxShield: 2,
      shieldFlash: 0,
      shieldCharge: 0,
      shieldChargePerLayer: Math.max(7, radius * 0.35)
    };
  }

  return {
    ridgeCount: 0,
    glow: null,
    drift: 0,
    shield: 0,
    maxShield: 0,
    shieldFlash: 0,
    shieldCharge: 0,
    shieldChargePerLayer: 0
  };
}

function getSpecialBaseConfig() {
  if (gameState.selectedShip === "swift") {
    return {
      cooldown: 220,
      damage: 3.8,
      radius: 28,
      color: "#aefce8"
    };
  }

  if (gameState.selectedShip === "tank") {
    return {
      cooldown: 280,
      damage: 7.2,
      radius: 96,
      color: "#ffd19f"
    };
  }

  return {
    cooldown: 240,
    damage: 4.7,
    radius: 11,
    color: "#9dddff"
  };
}

function spawnAsteroid() {
  const difficulty = getDifficulty();
  const asteroidType = pickAsteroidType();
  const radius = asteroidType.radiusMin + Math.random() * (asteroidType.radiusMax - asteroidType.radiusMin);
  const levelHpBonus = Math.max(0, Math.floor((gameState.level - 1) * 1.1));
  const totalHp = asteroidType.hp + levelHpBonus;
  const speed =
    (asteroidType.speedMin + Math.random() * (asteroidType.speedMax - asteroidType.speedMin)) *
    difficulty.asteroidSpeedFactor +
    Math.max(0, gameState.level - 1) * difficulty.scoreRamp * 0.18;

  const spawnX = Math.random() * (canvas.width - radius * 2) + radius;
  const baseAsteroid = {
    id: nextAsteroidId += 1,
    x: spawnX,
    y: -radius - 8,
    radius,
    speed,
    hp: totalHp,
    maxHp: totalHp,
    damage: asteroidType.damage,
    score: asteroidType.score,
    currency: asteroidType.currency,
    color: asteroidType.color,
    shadow: asteroidType.shadow,
    type: asteroidType.type,
    rotation: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.03,
    surface: createAsteroidSurface(radius),
    decor: createSpecialAsteroidDecor(asteroidType, radius),
    rewardScale: 1,
    dx: asteroidType.type === "glider" ? ((Math.random() < 0.5 ? -1 : 1) * (1.4 + Math.random() * 0.8)) : 0
  };

  gameState.asteroids.push(baseAsteroid);

  if (asteroidType.type === "swarm") {
    const extraCount = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < extraCount; i += 1) {
      const swarmRadius = asteroidType.radiusMin + Math.random() * (asteroidType.radiusMax - asteroidType.radiusMin);
      const offsetX = (Math.random() - 0.5) * 64;
      gameState.asteroids.push({
        id: nextAsteroidId += 1,
        x: Math.max(swarmRadius, Math.min(canvas.width - swarmRadius, spawnX + offsetX)),
        y: -swarmRadius - 18 - Math.random() * 32,
        radius: swarmRadius,
        speed: speed + Math.random() * 0.8,
        hp: 1,
        maxHp: 1,
        damage: asteroidType.damage,
        score: asteroidType.score,
        currency: asteroidType.currency,
        color: asteroidType.color,
        shadow: asteroidType.shadow,
        type: asteroidType.type,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.05,
        surface: createAsteroidSurface(swarmRadius),
        decor: createSpecialAsteroidDecor(asteroidType, swarmRadius),
        rewardScale: 0.8,
        dx: (Math.random() - 0.5) * 0.5
      });
    }
  }
}

function spawnExplosion(x, y, color, amount = 8) {
  for (let i = 0; i < amount; i += 1) {
    gameState.effects.push({
      x,
      y,
      dx: (Math.random() - 0.5) * 3.2,
      dy: (Math.random() - 0.5) * 3.2,
      size: Math.random() * 3 + 2,
      life: 22 + Math.random() * 10,
      color
    });
  }
}

function spawnChildAsteroid(parent, overrides = {}) {
  const radius = overrides.radius || Math.max(10, parent.radius * 0.5);
  const hp = overrides.hp || Math.max(1, Math.ceil(parent.maxHp * 0.45));
  const asteroid = {
    id: nextAsteroidId += 1,
    x: parent.x + (overrides.offsetX || 0),
    y: parent.y + (overrides.offsetY || 0),
    radius,
    speed: overrides.speed || Math.max(2.4, parent.speed * 1.15),
    hp,
    maxHp: hp,
    damage: overrides.damage || Math.max(1, parent.damage - 1),
    score: overrides.score || Math.max(8, Math.round(parent.score * 0.45)),
    currency: overrides.currency || 0,
    color: overrides.color || parent.color,
    shadow: overrides.shadow || parent.shadow,
    type: overrides.type || "fragment",
    rotation: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.05,
    surface: createAsteroidSurface(radius),
    decor: overrides.decor || { ridgeCount: 0, glow: null },
    rewardScale: overrides.rewardScale || 0.45,
    dx: overrides.dx || 0
  };
  gameState.asteroids.push(asteroid);
}

function applyAsteroidHitEffects(asteroid, bullet) {
  if (asteroid.type === "shielded" && asteroid.decor.shield > 0) {
    asteroid.decor.shield -= 1;
    asteroid.decor.shieldFlash = 10;
    spawnExplosion(bullet.x, bullet.y, "#a7d7ff", 6);
    return true;
  }

  return false;
}

function handleAsteroidDestruction(asteroid) {
  if (asteroid.type === "crystal") {
    for (let i = 0; i < 2; i += 1) {
      spawnChildAsteroid(asteroid, {
        type: "crystal-fragment",
        radius: Math.max(9, asteroid.radius * 0.42),
        hp: Math.max(1, Math.ceil(asteroid.maxHp * 0.34)),
        speed: asteroid.speed + 0.8,
        color: "#a8e6ff",
        shadow: "#eefaff",
        decor: { glow: "rgba(180, 236, 255, 0.18)", ridgeCount: 2 },
        dx: i === 0 ? -1.2 : 1.2,
        offsetX: i === 0 ? -8 : 8,
        rewardScale: 0.3
      });
    }
  }

  if (asteroid.type === "molten") {
    gameState.asteroids.forEach((other) => {
      if (other === asteroid || other.destroyed) {
        return;
      }
      const dx = other.x - asteroid.x;
      const dy = other.y - asteroid.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance <= asteroid.decor.volatileRadius) {
        other.hp -= 1;
        spawnExplosion(other.x, other.y, "#ffb38c", 5);
        if (other.hp <= 0) {
          other.destroyed = true;
          destroyAsteroid(other, 0.7);
        }
      }
    });
  }

  if (asteroid.type === "ancient") {
    for (let i = 0; i < 3; i += 1) {
      spawnChildAsteroid(asteroid, {
        type: "ancient-shard",
        radius: Math.max(11, asteroid.radius * 0.32),
        hp: 1,
        speed: asteroid.speed + 0.5,
        color: "#b8aa9d",
        shadow: "#ebe1d8",
        dx: (i - 1) * 1.35,
        offsetX: (i - 1) * 10,
        rewardScale: 0.25
      });
    }
  }
}

function fireAllrounderSpecial(config) {
  const sourceX = gameState.player.x;
  const sourceY = gameState.player.y - gameState.player.height * 0.7;
  const claimedTargetIds = getClaimedSeekerTargetIds();
  const availableTargets = getAllrounderTargetCandidates(sourceX, sourceY, claimedTargetIds);
  const readySlots = getAllrounderReadySlots();
  const launchCount = Math.min(2, readySlots, availableTargets.length);

  if (launchCount <= 0) {
    return false;
  }

  const launchOffsets = [-14, 14];
  for (let i = 0; i < launchCount; i += 1) {
    const target = availableTargets[i];
    spawnAllrounderSeeker(config, target, sourceX, sourceY, {
      offsetX: launchOffsets[i] || 0
    });
  }

  startAllrounderReloads(launchCount);

  if (gameState.roundBonuses.specialEscortShots > 0) {
    const escortTarget = availableTargets[launchCount] || null;
    launchAllrounderEscort(sourceX, sourceY, escortTarget, "#ffd78e");
  }

  return true;
}

function fireAllrounderBurst(config) {
  const sourceX = gameState.player.x;
  const sourceY = gameState.player.y - gameState.player.height * 0.7;
  const claimedTargetIds = getClaimedSeekerTargetIds();
  const availableTargets = getAllrounderTargetCandidates(sourceX, sourceY, claimedTargetIds);
  const readySlots = getAllrounderReadySlots();
  const standardCount = Math.min(2, readySlots, availableTargets.length);
  const launchOffsets = [-14, 14];

  for (let i = 0; i < standardCount; i += 1) {
    spawnAllrounderSeeker(config, availableTargets[i], sourceX, sourceY, {
      offsetX: launchOffsets[i] || 0
    });
  }

  if (standardCount > 0) {
    startAllrounderReloads(standardCount);
  }

  const extraTarget = availableTargets[standardCount] || availableTargets[0] || null;
  if (extraTarget) {
    spawnAllrounderSeeker(config, extraTarget, sourceX, sourceY, {
      offsetX: 0,
      speed: 5.5,
      damageScale: 1.32,
      radiusScale: 1.08,
      turnScale: 1.08,
      extraPierce: 1,
      color: "#ffd78e",
      life: 170,
      variant: "burst"
    });
    gameState.specialCooldownLeft = getAllrounderBurstCooldown();
  }

  if (gameState.roundBonuses.specialEscortShots > 0) {
    const escortTarget = availableTargets[standardCount + 1] || availableTargets[standardCount] || null;
    launchAllrounderEscort(sourceX, sourceY, escortTarget, "#ffd78e");
  }
}

function fireSwiftSpecial(config) {
  const beamCount = 1 + gameState.roundBonuses.specialBeamSplit;
  const spacing = 18;
  const startOffset = -((beamCount - 1) * spacing) / 2;

  for (let i = 0; i < beamCount; i += 1) {
    gameState.specialAttacks.push({
      kind: "beam",
      x: gameState.player.x + startOffset + i * spacing,
      y: gameState.player.y - gameState.player.height / 2,
      width: config.radius * (1 + gameState.roundBonuses.specialRadiusPercent),
      damage: config.damage * (1 + gameState.roundBonuses.specialDamagePercent),
      color: config.color,
      offsetX: startOffset + i * spacing,
      pulseHits: new Map()
    });
  }
}

function fireTankSpecial(config) {
  gameState.specialAttacks.push({
    kind: "mortar",
    x: gameState.player.x,
    y: gameState.player.y - gameState.player.height / 2,
    radius: 11,
    blastRadius: config.radius * (1 + gameState.roundBonuses.specialRadiusPercent),
    damage: config.damage * (1 + gameState.roundBonuses.specialDamagePercent),
    dy: -5.2,
    color: config.color,
    clusterLeft: gameState.roundBonuses.specialMortarCluster,
    aftershock: gameState.roundBonuses.specialMortarAftershock > 0,
    proximityRadius: 22 + config.radius * gameState.roundBonuses.specialMortarProximityPercent
  });
}

function shootSpecialWeapon() {
  if (!gameState.running || gameState.pausedForLevelUp) {
    return;
  }

  const pressingSpace = gameState.keys.has("Space");
  if (!pressingSpace) {
    gameState.specialTriggerHeld = false;
    return;
  }

  const config = getSpecialBaseConfig();
  if (gameState.selectedShip === "allrounder") {
    if (gameState.specialTriggerHeld) {
      return;
    }
    if (gameState.specialCooldownLeft > 0) {
      gameState.specialTriggerHeld = true;
      return;
    }
    gameState.specialTriggerHeld = true;
    fireAllrounderBurst(config);
    return;
  }

  if (gameState.selectedShip === "swift") {
    if (
      gameState.swiftBeamLocked ||
      gameState.swiftBeamCharge <= 0 ||
      gameState.specialAttacks.some((attack) => attack.kind === "beam")
    ) {
      return;
    }
    fireSwiftSpecial(config);
    return;
  }

  if (gameState.selectedShip !== "allrounder" && gameState.specialCooldownLeft > 0) {
    return;
  }

  if (gameState.selectedShip === "tank") {
    fireTankSpecial(config);
  } else {
    fireAllrounderSpecial(config);
  }

  if (gameState.selectedShip !== "allrounder") {
    gameState.specialCooldownLeft = Math.max(
      45,
      Math.round(config.cooldown / (1 + gameState.roundBonuses.specialCooldownPercent))
    );
  }
}

function movePlayer() {
  if (!gameState.running || gameState.pausedForLevelUp) {
    return;
  }

  if (gameState.keys.has("ArrowLeft") || gameState.keys.has("a")) {
    gameState.player.x -= gameState.player.speed;
  }
  if (gameState.keys.has("ArrowRight") || gameState.keys.has("d")) {
    gameState.player.x += gameState.player.speed;
  }

  const halfWidth = gameState.player.width / 2;
  gameState.player.x = Math.max(halfWidth, Math.min(canvas.width - halfWidth, gameState.player.x));
}

function rectCircleHit(rect, circle) {
  const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
  const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));
  const dx = circle.x - closestX;
  const dy = circle.y - closestY;
  return dx * dx + dy * dy < circle.radius * circle.radius;
}

function circleHit(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const radius = a.radius + b.radius;
  return dx * dx + dy * dy <= radius * radius;
}

function destroyAsteroid(asteroid, bonusMultiplier = 1) {
  const rewardScale = asteroid.rewardScale || 1;
  addScore(Math.round(asteroid.score * bonusMultiplier * rewardScale));
  addCurrency(Math.round(asteroid.currency * rewardScale));
  gainExp(asteroid.maxHp * 6 + asteroid.damage * 2);
  handleAsteroidDestruction(asteroid);
  spawnExplosion(asteroid.x, asteroid.y, asteroid.color, asteroid.maxHp * 3);
  saveProgress();
}

function damageAsteroidFromSpecial(asteroid, damage, bonusMultiplier = 1, sourceKind = "special") {
  if (asteroid.type === "shielded" && asteroid.decor.shield > 0) {
    asteroid.decor.shieldFlash = 10;
    const shieldMultiplier = sourceKind === "beam" ? 0.42 : 0.85;
    asteroid.decor.shieldCharge += damage * shieldMultiplier;

    while (
      asteroid.decor.shield > 0 &&
      asteroid.decor.shieldCharge >= asteroid.decor.shieldChargePerLayer
    ) {
      asteroid.decor.shieldCharge -= asteroid.decor.shieldChargePerLayer;
      asteroid.decor.shield -= 1;
      spawnExplosion(asteroid.x, asteroid.y, "#a7d7ff", 7);
    }

    if (asteroid.decor.shield > 0) {
      return false;
    }

    damage *= sourceKind === "beam" ? 0.7 : 0.9;
  }

  asteroid.hp -= damage;
  if (asteroid.hp <= 0) {
    asteroid.destroyed = true;
    destroyAsteroid(asteroid, bonusMultiplier);
    return true;
  }
  return false;
}

function explodeTankMortar(attack) {
  spawnExplosion(attack.x, attack.y, attack.color, 18);
  gameState.asteroids.forEach((asteroid) => {
    if (asteroid.destroyed) {
      return;
    }

    const dx = asteroid.x - attack.x;
    const dy = asteroid.y - attack.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance > attack.blastRadius + asteroid.radius) {
      return;
    }

    spawnExplosion(asteroid.x, asteroid.y, attack.color, 5);
    damageAsteroidFromSpecial(asteroid, attack.damage);
  });

  if (attack.clusterLeft > 0) {
    for (let i = 0; i < 3; i += 1) {
      gameState.specialAttacks.push({
        kind: "cluster",
        x: attack.x,
        y: attack.y,
        radius: 7,
        blastRadius: attack.blastRadius * 0.42,
        damage: attack.damage * 0.5,
        dx: (i - 1) * 1.7,
        dy: 1.8 + Math.random() * 0.7,
        color: attack.color,
        life: 28
      });
    }
  }

  if (attack.aftershock) {
    gameState.specialAttacks.push({
      kind: "aftershock",
      x: attack.x,
      y: attack.y,
      blastRadius: attack.blastRadius * 1.35,
      damage: attack.damage * 0.55,
      color: attack.color,
      timer: 12
    });
  }
}

function updateSpecialAttacks() {
  gameState.specialAttacks = gameState.specialAttacks.filter((attack) => {
    if (attack.kind === "seeker") {
      const claimedTargetIds = getClaimedSeekerTargetIds(attack);
      const activeAsteroids = gameState.asteroids.filter((asteroid) => !asteroid.destroyed);
      const currentTarget = activeAsteroids.find(
        (asteroid) => asteroid.id === attack.targetId && !claimedTargetIds.has(asteroid.id)
      );
      const forwardTarget = activeAsteroids
        .filter((asteroid) => {
          const dy = attack.y - asteroid.y;
          return (
            dy >= -18 &&
            dy <= 160 &&
            Math.abs(asteroid.x - attack.x) <= attack.radius + asteroid.radius + 48 &&
            !claimedTargetIds.has(asteroid.id)
          );
        })
        .sort((a, b) => {
          const da = Math.abs(a.x - attack.x) + Math.max(0, attack.y - a.y) * 0.22;
          const db = Math.abs(b.x - attack.x) + Math.max(0, attack.y - b.y) * 0.22;
          return da - db;
        })[0];

      let target = currentTarget || forwardTarget;

      if (!target) {
        target = getAllrounderTargetCandidates(attack.x, attack.y, claimedTargetIds)[0] || null;
      }

      if (target) {
        attack.targetId = target.id;
        const dx = target.x - attack.x;
        const dy = target.y - attack.y;
        const length = Math.max(1, Math.sqrt(dx * dx + dy * dy));
        const desiredDx = (dx / length) * attack.speed;
        const desiredDy = (dy / length) * attack.speed;

        if (forwardTarget && target.id === forwardTarget.id) {
          attack.dx += (desiredDx - attack.dx) * (attack.turnRate * 1.35);
          attack.dy += (desiredDy - attack.dy) * (attack.turnRate * 1.35);
        } else {
          attack.dx += (desiredDx - attack.dx) * attack.turnRate;
          attack.dy += (desiredDy - attack.dy) * attack.turnRate;
        }
      } else {
        return false;
      }

      const moveLength = Math.max(1, Math.sqrt(attack.dx * attack.dx + attack.dy * attack.dy));
      attack.dx = (attack.dx / moveLength) * attack.speed;
      attack.dy = (attack.dy / moveLength) * attack.speed;

      attack.x += attack.dx;
      attack.y += attack.dy;
      attack.life -= 1;

      for (const asteroid of gameState.asteroids) {
        if (asteroid.destroyed) {
          continue;
        }
        if (circleHit(attack, asteroid)) {
          spawnExplosion(attack.x, attack.y, attack.color, 9);
          damageAsteroidFromSpecial(asteroid, attack.damage);
          if (attack.pierceLeft > 0) {
            attack.pierceLeft -= 1;
            attack.damage *= 0.68;
            continue;
          }
          return false;
        }
      }

      return (
        attack.life > 0 &&
        attack.y > -80 &&
        attack.y < canvas.height + 60 &&
        attack.x > -80 &&
        attack.x < canvas.width + 80
      );
    }

    if (attack.kind === "escort") {
      attack.x += attack.dx;
      attack.y += attack.dy;
      attack.life -= 1;

      for (const asteroid of gameState.asteroids) {
        if (asteroid.destroyed) {
          continue;
        }
        if (circleHit(attack, asteroid)) {
          spawnExplosion(attack.x, attack.y, attack.color, 5);
          damageAsteroidFromSpecial(asteroid, attack.damage, 1, "special");
          return false;
        }
      }

      return (
        attack.life > 0 &&
        attack.y > -40 &&
        attack.y < canvas.height + 40 &&
        attack.x > -40 &&
        attack.x < canvas.width + 40
      );
    }

    if (attack.kind === "beam") {
      const beamActive =
        gameState.selectedShip === "swift" &&
        gameState.keys.has("Space") &&
        gameState.swiftBeamCharge > 0 &&
        !gameState.pausedForLevelUp;

      if (!beamActive) {
        return false;
      }

      attack.x = gameState.player.x + attack.offsetX;
      attack.y = gameState.player.y - gameState.player.height / 2;
      gameState.asteroids.forEach((asteroid) => {
        if (asteroid.destroyed) {
          return;
        }

        const inLane = Math.abs(asteroid.x - attack.x) <= attack.width / 2 + asteroid.radius;
        const inFront = asteroid.y < attack.y;
        if (!inLane || !inFront) {
          return;
        }

        const pulseCooldown = attack.pulseHits.get(asteroid.id) || 0;
        if (pulseCooldown <= 0) {
          const hadPreviousHit = attack.pulseHits.has(asteroid.id);
          attack.pulseHits.set(asteroid.id, 3);
          spawnExplosion(asteroid.x, asteroid.y, attack.color, 6);
          damageAsteroidFromSpecial(
            asteroid,
            attack.damage * (hadPreviousHit ? (0.28 + gameState.roundBonuses.specialBeamPulsePercent) : 1),
            1,
            "beam"
          );
        }
      });
      attack.pulseHits.forEach((value, key) => {
        attack.pulseHits.set(key, value - 1);
      });
      return true;
    }

    if (attack.kind === "mortar") {
      attack.y += attack.dy;
      if (attack.proximityRadius > 0) {
        for (const asteroid of gameState.asteroids) {
          if (asteroid.destroyed) {
            continue;
          }
          const dx = asteroid.x - attack.x;
          const dy = asteroid.y - attack.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance <= attack.proximityRadius + asteroid.radius) {
            explodeTankMortar(attack);
            return false;
          }
        }
      }
      for (const asteroid of gameState.asteroids) {
        if (asteroid.destroyed) {
          continue;
        }
        if (circleHit(attack, asteroid)) {
          explodeTankMortar(attack);
          return false;
        }
      }

      if (attack.y <= 40) {
        explodeTankMortar(attack);
        return false;
      }

      return true;
    }

    if (attack.kind === "cluster") {
      attack.life -= 1;
      attack.x += attack.dx;
      attack.y += attack.dy;
      for (const asteroid of gameState.asteroids) {
        if (asteroid.destroyed) {
          continue;
        }
        if (circleHit(attack, asteroid)) {
          spawnExplosion(attack.x, attack.y, attack.color, 8);
          gameState.asteroids.forEach((other) => {
            if (other.destroyed) {
              return;
            }
            const dx = other.x - attack.x;
            const dy = other.y - attack.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance <= attack.blastRadius + other.radius) {
              damageAsteroidFromSpecial(other, attack.damage);
            }
          });
          return false;
        }
      }
      return attack.life > 0 && attack.y < canvas.height + 30;
    }

    if (attack.kind === "aftershock") {
      attack.timer -= 1;
      if (attack.timer > 0) {
        return true;
      }

      spawnExplosion(attack.x, attack.y, attack.color, 14);
      gameState.asteroids.forEach((asteroid) => {
        if (asteroid.destroyed) {
          return;
        }
        const dx = asteroid.x - attack.x;
        const dy = asteroid.y - attack.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance <= attack.blastRadius + asteroid.radius) {
          damageAsteroidFromSpecial(asteroid, attack.damage, 0.85);
        }
      });
      return false;
    }

    return false;
  });
}

function updateEffects() {
  gameState.effects = gameState.effects.filter((effect) => {
    effect.x += effect.dx;
    effect.y += effect.dy;
    effect.life -= 1;
    effect.size *= 0.97;
    return effect.life > 0;
  });
}

function updateObjects() {
  const difficulty = getDifficulty();
  starTimer += 1;
  asteroidTimer += 1;

  if (gameState.shootCooldownLeft > 0) {
    gameState.shootCooldownLeft -= 1;
  }

  if (gameState.specialCooldownLeft > 0) {
    gameState.specialCooldownLeft -= 1;
  }

  if (gameState.selectedShip === "allrounder") {
    gameState.allrounderReloads = gameState.allrounderReloads.map((reload) => Math.max(0, reload - 1));
    if (gameState.allrounderAutoFireTimer > 0) {
      gameState.allrounderAutoFireTimer -= 1;
    } else {
      const launched = fireAllrounderSpecial(getSpecialBaseConfig());
      if (launched) {
        gameState.allrounderAutoFireTimer = 120;
      }
    }
  }

  if (gameState.selectedShip === "swift") {
    const beamActive = gameState.specialAttacks.some((attack) => attack.kind === "beam");
    if (beamActive) {
      const drainRate = 1 + gameState.roundBonuses.specialBeamDrainPercent;
      gameState.swiftBeamCharge = Math.max(0, gameState.swiftBeamCharge - drainRate);
      if (gameState.swiftBeamCharge <= 0) {
        gameState.swiftBeamLocked = true;
      }
    } else {
      const rechargeRate = 0.42 * (1 + gameState.roundBonuses.specialBeamRechargePercent);
      gameState.swiftBeamCharge = Math.min(getSwiftBeamMaxCharge(), gameState.swiftBeamCharge + rechargeRate);
      if (gameState.swiftBeamLocked && gameState.swiftBeamCharge >= getSwiftBeamUnlockThreshold()) {
        gameState.swiftBeamLocked = false;
      }
    }
  }

  if (gameState.levelAnnouncementTimer > 0) {
    gameState.levelAnnouncementTimer -= 1;
  }

  if (starTimer > difficulty.starSpawnFrames) {
    spawnStar();
    starTimer = 0;
  }

  if (asteroidTimer > difficulty.asteroidSpawnFrames) {
    spawnAsteroid();
    asteroidTimer = 0;
  }

  shootSpecialWeapon();
  updateSpecialAttacks();

  const playerRect = {
    x: gameState.player.x - gameState.player.width / 2,
    y: gameState.player.y - gameState.player.height / 2,
    width: gameState.player.width,
    height: gameState.player.height
  };

  gameState.stars = gameState.stars.filter((star) => {
    star.y += star.speed;
    const hit =
      star.x > playerRect.x &&
      star.x < playerRect.x + playerRect.width &&
      star.y + star.size > playerRect.y &&
      star.y - star.size < playerRect.y + playerRect.height;

    if (hit) {
      addCurrency(1);
      addScore(10);
      saveProgress();
      updateHud();
      return false;
    }

    return star.y < canvas.height + 30;
  });

  gameState.asteroids = gameState.asteroids.filter((asteroid) => {
    if (asteroid.destroyed) {
      return false;
    }

    if (asteroid.type === "crystal" || asteroid.type === "crystal-fragment" || asteroid.type === "swarm") {
      asteroid.x += asteroid.decor.drift || asteroid.dx || 0;
      if (asteroid.x < asteroid.radius || asteroid.x > canvas.width - asteroid.radius) {
        if (asteroid.decor.drift) {
          asteroid.decor.drift *= -1;
        }
        if (asteroid.dx) {
          asteroid.dx *= -1;
        }
      }
    }

    if (asteroid.type === "glider") {
      asteroid.x += asteroid.dx;
      if (asteroid.x < asteroid.radius || asteroid.x > canvas.width - asteroid.radius) {
        asteroid.dx *= -1;
      }
    }

    if (asteroid.dx && asteroid.type !== "crystal" && asteroid.type !== "crystal-fragment" && asteroid.type !== "glider") {
      asteroid.x += asteroid.dx;
    }

    if (asteroid.type === "ancient") {
      asteroid.decor.repairTimer -= 1;
      if (asteroid.decor.repairTimer <= 0) {
        asteroid.hp = Math.min(asteroid.maxHp, asteroid.hp + 1);
        asteroid.decor.repairTimer = 240;
      }
    }

    if (asteroid.type === "shielded" && asteroid.decor.shieldFlash > 0) {
      asteroid.decor.shieldFlash -= 1;
    }

    asteroid.y += asteroid.speed;
    asteroid.rotation += asteroid.spin;
    const hit = rectCircleHit(playerRect, asteroid);

    if (hit) {
      gameState.lives -= asteroid.damage;
      spawnExplosion(asteroid.x, asteroid.y, asteroid.color, asteroid.maxHp * 3);
      updateHud();
      return false;
    }

    return asteroid.y < canvas.height + asteroid.radius + 40;
  });

  updateEffects();

  if (gameState.lives <= 0) {
    endGame();
  }
}

function drawBackground() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  gameState.backgroundStars.forEach((star) => {
    star.y += star.speed;
    if (star.y > canvas.height) {
      star.y = -4;
      star.x = Math.random() * canvas.width;
    }

    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawPlayer() {
  const { x, y, width, height } = gameState.player;
  const ship = getShip();
  const left = x - width / 2;
  const top = y - height / 2;

  if (gameState.selectedShip === "swift") {
    ctx.fillStyle = ship.color;
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(left + width * 0.18, y + height * 0.42);
    ctx.lineTo(x, y + height * 0.1);
    ctx.lineTo(left + width * 0.82, y + height * 0.42);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = ship.accent;
    ctx.beginPath();
    ctx.moveTo(x, top + height * 0.16);
    ctx.lineTo(left + width * 0.36, y + height * 0.3);
    ctx.lineTo(left + width * 0.64, y + height * 0.3);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#f4fbff";
    ctx.fillRect(x - 2, y - 2, 4, 10);
    return;
  }

  if (gameState.selectedShip === "tank") {
    ctx.fillStyle = ship.color;
    ctx.beginPath();
    ctx.moveTo(left + width * 0.18, top);
    ctx.lineTo(left + width * 0.82, top);
    ctx.lineTo(left + width, y);
    ctx.lineTo(left + width * 0.84, y + height * 0.48);
    ctx.lineTo(left + width * 0.16, y + height * 0.48);
    ctx.lineTo(left, y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = ship.accent;
    ctx.fillRect(left + width * 0.24, top + height * 0.22, width * 0.52, height * 0.16);
    ctx.fillRect(left + width * 0.18, y + height * 0.18, width * 0.14, height * 0.12);
    ctx.fillRect(left + width * 0.68, y + height * 0.18, width * 0.14, height * 0.12);

    ctx.fillStyle = "#fff7ea";
    ctx.fillRect(x - 3, top + height * 0.28, 6, 12);
    return;
  }

  ctx.fillStyle = ship.color;
  ctx.beginPath();
  ctx.moveTo(x, top);
  ctx.lineTo(left + width * 0.16, y + height * 0.42);
  ctx.lineTo(left + width * 0.38, y + height * 0.18);
  ctx.lineTo(left + width * 0.62, y + height * 0.18);
  ctx.lineTo(left + width * 0.84, y + height * 0.42);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = ship.accent;
  ctx.beginPath();
  ctx.moveTo(x, top + height * 0.14);
  ctx.lineTo(left + width * 0.3, y + height * 0.26);
  ctx.lineTo(left + width * 0.7, y + height * 0.26);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#f7fbff";
  ctx.fillRect(x - 3, y - 1, 6, 10);
}

function drawStar(star) {
  ctx.save();
  ctx.translate(star.x, star.y);
  ctx.fillStyle = "#ffe28a";
  ctx.beginPath();
  for (let i = 0; i < 5; i += 1) {
    const outerAngle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    const innerAngle = outerAngle + Math.PI / 5;
    ctx.lineTo(Math.cos(outerAngle) * star.size, Math.sin(outerAngle) * star.size);
    ctx.lineTo(Math.cos(innerAngle) * (star.size * 0.45), Math.sin(innerAngle) * (star.size * 0.45));
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawAsteroid(asteroid) {
  ctx.save();
  ctx.translate(asteroid.x, asteroid.y);
  ctx.rotate(asteroid.rotation);

  if (asteroid.decor.glow) {
    ctx.fillStyle = asteroid.decor.glow;
    ctx.beginPath();
    ctx.arc(0, 0, asteroid.radius * 1.08, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = asteroid.color;
  ctx.beginPath();
  asteroid.surface.points.forEach((point, index) => {
    const px = Math.cos(point.angle) * point.distance;
    const py = Math.sin(point.angle) * point.distance;
    if (index === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  });
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = asteroid.shadow;
  ctx.beginPath();
  ctx.moveTo(-asteroid.radius * 0.35, -asteroid.radius * 0.1);
  ctx.lineTo(-asteroid.radius * 0.05, -asteroid.radius * 0.42);
  ctx.lineTo(asteroid.radius * 0.28, -asteroid.radius * 0.08);
  ctx.lineTo(asteroid.radius * 0.1, asteroid.radius * 0.12);
  ctx.closePath();
  ctx.fill();

  asteroid.surface.craters.forEach((crater, index) => {
    const cx = Math.cos(crater.angle) * crater.distance;
    const cy = Math.sin(crater.angle) * crater.distance;

    ctx.fillStyle = index % 2 === 0 ? "rgba(45, 29, 22, 0.22)" : "rgba(255, 235, 220, 0.18)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, crater.size, crater.size * 0.72, crater.angle * 0.35, 0, Math.PI * 2);
    ctx.fill();
  });

  if (asteroid.type === "crystal") {
    ctx.strokeStyle = "rgba(232, 250, 255, 0.85)";
    ctx.lineWidth = 2;
    for (let i = 0; i < asteroid.decor.ridgeCount; i += 1) {
      const angle = (Math.PI * 2 * i) / asteroid.decor.ridgeCount;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * asteroid.radius * 0.15, Math.sin(angle) * asteroid.radius * 0.15);
      ctx.lineTo(Math.cos(angle) * asteroid.radius * 0.82, Math.sin(angle) * asteroid.radius * 0.82);
      ctx.stroke();
    }
  }

  if (asteroid.type === "swarm") {
    ctx.fillStyle = "rgba(255, 247, 220, 0.9)";
    ctx.beginPath();
    ctx.arc(-asteroid.radius * 0.18, -asteroid.radius * 0.14, asteroid.radius * 0.16, 0, Math.PI * 2);
    ctx.arc(asteroid.radius * 0.22, asteroid.radius * 0.08, asteroid.radius * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }

  if (asteroid.type === "glider") {
    ctx.strokeStyle = "rgba(220, 255, 232, 0.88)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-asteroid.radius * 0.6, -asteroid.radius * 0.18);
    ctx.lineTo(asteroid.radius * 0.62, asteroid.radius * 0.02);
    ctx.moveTo(-asteroid.radius * 0.5, asteroid.radius * 0.28);
    ctx.lineTo(asteroid.radius * 0.52, asteroid.radius * 0.42);
    ctx.stroke();
  }

  if (asteroid.type === "molten") {
    ctx.strokeStyle = "rgba(255, 214, 168, 0.8)";
    ctx.lineWidth = 2.2;
    for (let i = 0; i < asteroid.decor.fissures; i += 1) {
      const angle = (Math.PI * 2 * i) / asteroid.decor.fissures + 0.4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * asteroid.radius * 0.12, Math.sin(angle) * asteroid.radius * 0.12);
      ctx.lineTo(Math.cos(angle) * asteroid.radius * 0.46, Math.sin(angle) * asteroid.radius * 0.46);
      ctx.lineTo(Math.cos(angle + 0.2) * asteroid.radius * 0.82, Math.sin(angle + 0.2) * asteroid.radius * 0.82);
      ctx.stroke();
    }
  }

  if (asteroid.type === "ancient") {
    ctx.strokeStyle = "rgba(72, 58, 46, 0.55)";
    ctx.lineWidth = 2;
    for (let i = 0; i < asteroid.decor.plates; i += 1) {
      const angle = (Math.PI * 2 * i) / asteroid.decor.plates + 0.15;
      ctx.beginPath();
      ctx.arc(0, 0, asteroid.radius * (0.38 + i * 0.07), angle, angle + 0.9);
      ctx.stroke();
    }
  }

  if (asteroid.type === "shielded" && asteroid.decor.maxShield > 0) {
    ctx.strokeStyle = asteroid.decor.shieldFlash > 0 ? "rgba(235, 248, 255, 0.95)" : "rgba(135, 210, 255, 0.75)";
    ctx.lineWidth = 3;
    for (let i = 0; i < asteroid.decor.shield; i += 1) {
      ctx.beginPath();
      ctx.arc(0, 0, asteroid.radius + 6 + i * 5, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.restore();

  if (asteroid.hp > 1) {
    const barWidth = asteroid.radius * 1.6;
    const barHeight = 5;
    const left = asteroid.x - barWidth / 2;
    const top = asteroid.y - asteroid.radius - 12;
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.fillRect(left, top, barWidth, barHeight);
    ctx.fillStyle = "#9df2b2";
    ctx.fillRect(left, top, barWidth * (asteroid.hp / asteroid.maxHp), barHeight);
  }
}

function drawBullet(bullet) {
  ctx.fillStyle = bullet.color;
  ctx.beginPath();
  ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.fillRect(bullet.x - 1, bullet.y + bullet.radius, 2, 8);
}

function drawEffect(effect) {
  ctx.globalAlpha = Math.max(0, effect.life / 32);
  ctx.fillStyle = effect.color;
  ctx.beginPath();
  ctx.arc(effect.x, effect.y, effect.size, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawSpecialAttack(attack) {
  if (attack.kind === "seeker") {
    ctx.save();
    ctx.translate(attack.x, attack.y);
    ctx.rotate(Math.atan2(attack.dy, attack.dx) + Math.PI / 2);

    const flamePulse = 0.8 + Math.sin((performance.now() / 80) + attack.trailPhase) * 0.16;
    const burstVariant = attack.variant === "burst";
    ctx.fillStyle = burstVariant ? "rgba(255, 214, 108, 0.95)" : "rgba(255, 166, 96, 0.9)";
    ctx.beginPath();
    ctx.moveTo(0, attack.radius * (burstVariant ? 1.7 : 1.45));
    ctx.lineTo(-attack.radius * (burstVariant ? 0.55 : 0.4), attack.radius * (2.5 + flamePulse + (burstVariant ? 0.35 : 0)));
    ctx.lineTo(attack.radius * (burstVariant ? 0.55 : 0.4), attack.radius * (2.5 + flamePulse + (burstVariant ? 0.35 : 0)));
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = attack.color;
    ctx.beginPath();
    ctx.moveTo(0, -attack.radius * (burstVariant ? 1.95 : 1.65));
    ctx.lineTo(-attack.radius * (burstVariant ? 1.02 : 0.78), attack.radius * (burstVariant ? 1.35 : 1.2));
    ctx.lineTo(0, attack.radius * (burstVariant ? 0.52 : 0.7));
    ctx.lineTo(attack.radius * (burstVariant ? 1.02 : 0.78), attack.radius * (burstVariant ? 1.35 : 1.2));
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = burstVariant ? "rgba(255, 250, 220, 0.98)" : "rgba(244, 251, 255, 0.95)";
    ctx.beginPath();
    ctx.moveTo(0, -attack.radius * (burstVariant ? 1.28 : 1.05));
    ctx.lineTo(-attack.radius * (burstVariant ? 0.34 : 0.28), attack.radius * 0.35);
    ctx.lineTo(attack.radius * (burstVariant ? 0.34 : 0.28), attack.radius * 0.35);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = burstVariant ? "rgba(255, 236, 148, 0.98)" : "rgba(110, 232, 255, 0.9)";
    ctx.fillRect(-attack.radius * (burstVariant ? 1.12 : 0.95), attack.radius * 0.55, attack.radius * (burstVariant ? 0.44 : 0.34), attack.radius * (burstVariant ? 1.08 : 0.9));
    ctx.fillRect(attack.radius * (burstVariant ? 0.68 : 0.61), attack.radius * 0.55, attack.radius * (burstVariant ? 0.44 : 0.34), attack.radius * (burstVariant ? 1.08 : 0.9));

    if (burstVariant) {
      ctx.strokeStyle = "rgba(255, 246, 198, 0.95)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -attack.radius * 1.7);
      ctx.lineTo(0, attack.radius * 1.45);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (attack.kind === "escort") {
    ctx.save();
    ctx.translate(attack.x, attack.y);
    ctx.rotate(Math.atan2(attack.dy, attack.dx) + Math.PI / 2);
    ctx.fillStyle = "rgba(255, 197, 120, 0.95)";
    ctx.beginPath();
    ctx.moveTo(0, -attack.radius * 1.7);
    ctx.lineTo(-attack.radius * 0.75, attack.radius * 1.2);
    ctx.lineTo(attack.radius * 0.75, attack.radius * 1.2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255, 244, 214, 0.95)";
    ctx.fillRect(-attack.radius * 0.18, -attack.radius * 0.9, attack.radius * 0.36, attack.radius * 1.2);
    ctx.restore();
    return;
  }

  if (attack.kind === "beam") {
    ctx.save();
    ctx.fillStyle = "rgba(174, 252, 232, 0.18)";
    ctx.fillRect(attack.x - attack.width / 2, 0, attack.width, attack.y);
    ctx.strokeStyle = attack.color;
    ctx.lineWidth = Math.max(4, attack.width * 0.18);
    ctx.beginPath();
    ctx.moveTo(attack.x, attack.y);
    ctx.lineTo(attack.x, 0);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (attack.kind === "mortar") {
    ctx.save();
    ctx.fillStyle = attack.color;
    ctx.beginPath();
    ctx.arc(attack.x, attack.y, attack.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff5de";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (attack.kind === "cluster") {
    ctx.save();
    ctx.fillStyle = attack.color;
    ctx.beginPath();
    ctx.arc(attack.x, attack.y, attack.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (attack.kind === "aftershock") {
    ctx.save();
    ctx.strokeStyle = "rgba(255, 220, 180, 0.55)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(attack.x, attack.y, attack.blastRadius * 0.65, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawSpecialCooldownBar() {
  if (gameState.selectedShip === "swift") {
    const maxCharge = getSwiftBeamMaxCharge();
    const chargeRatio = maxCharge <= 0 ? 0 : Math.max(0, Math.min(1, gameState.swiftBeamCharge / maxCharge));
    const x = 24;
    const subY = canvas.height - 34;

    ctx.save();
    ctx.fillStyle = "rgba(7, 17, 32, 0.72)";
    ctx.fillRect(x, subY, 170, 10);
    ctx.strokeStyle = "rgba(255,255,255,0.2)";
    ctx.lineWidth = 1;
    ctx.strokeRect(x, subY, 170, 10);
    ctx.fillStyle = "#aefce8";
    ctx.fillRect(x + 1, subY + 1, (168) * chargeRatio, 8);
    ctx.fillStyle = "#dffff6";
    ctx.font = "bold 11px Trebuchet MS";
    ctx.textAlign = "left";
    ctx.fillText("Lanzen-Ladung", x, subY - 6);
    ctx.textAlign = "right";
    ctx.fillText(
      gameState.swiftBeamLocked ? `Gesperrt bis ${Math.round((getSwiftBeamUnlockThreshold() / maxCharge) * 100)}%` : `${Math.round(chargeRatio * 100)}%`,
      x + 170,
      subY - 6
    );
    ctx.restore();
    return;
  }

  if (gameState.selectedShip === "allrounder") {
    const seekers = getAllrounderSeekers();
    const maxSeekers = 2;
    const burstCooldown = getAllrounderBurstCooldown();
    const x = 24;
    const y = canvas.height - 54;
    const slotSize = 18;
    const slotGap = 8;

    ctx.save();
    ctx.fillStyle = "rgba(7, 17, 32, 0.76)";
    ctx.fillRect(x - 10, y - 24, 206, 44);
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 10, y - 24, 206, 44);
    ctx.fillStyle = "#d9efff";
    ctx.font = "bold 11px Trebuchet MS";
    ctx.textAlign = "left";
    ctx.fillText(`Raketen ${getAllrounderReadySlots()}/${maxSeekers}`, x, y - 8);
    ctx.textAlign = "right";
    ctx.fillStyle = "#9fd8ff";
    ctx.fillText(`Auto 2s | ${seekers.length} aktiv`, x + 182, y - 8);

    for (let i = 0; i < maxSeekers; i += 1) {
      const slotX = x + i * (slotSize + slotGap);
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.fillRect(slotX, y, slotSize, slotSize);
      ctx.strokeStyle = "rgba(255,255,255,0.18)";
      ctx.strokeRect(slotX, y, slotSize, slotSize);

      if (gameState.allrounderReloads[i] <= 0) {
        ctx.fillStyle = "#8fd3ff";
      } else {
        const reloadRatio = 1 - gameState.allrounderReloads[i] / 60;
        ctx.fillStyle = "rgba(255, 150, 102, 0.24)";
        ctx.fillRect(slotX + 1, y + 1, slotSize - 2, slotSize - 2);
        ctx.fillStyle = "#ff9666";
        ctx.fillRect(slotX + 1, y + slotSize - 1 - (slotSize - 2) * reloadRatio, slotSize - 2, (slotSize - 2) * reloadRatio);
        continue;
      }

      ctx.beginPath();
      ctx.moveTo(slotX + slotSize / 2, y + 3);
      ctx.lineTo(slotX + 4, y + slotSize - 3);
      ctx.lineTo(slotX + slotSize / 2, y + slotSize - 7);
      ctx.lineTo(slotX + slotSize - 4, y + slotSize - 3);
      ctx.closePath();
      ctx.fill();
    }

    const burstRatio = Math.max(0, Math.min(1, 1 - gameState.specialCooldownLeft / burstCooldown));
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fillRect(x + 72, y + 2, 110, 6);
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.strokeRect(x + 72, y + 2, 110, 6);
    ctx.fillStyle = gameState.specialCooldownLeft > 0 ? "#ffd78e" : "#fff1b8";
    ctx.fillRect(x + 73, y + 3, 108 * burstRatio, 4);
    ctx.fillStyle = "#fff1d2";
    ctx.textAlign = "left";
    ctx.fillText("Burst", x + 72, y + 20);
    ctx.textAlign = "right";
    ctx.fillText(gameState.specialCooldownLeft > 0 ? `${Math.ceil(gameState.specialCooldownLeft / 60)}s` : "Bereit", x + 182, y + 20);

    ctx.restore();
    return;
  }
}

function drawAnnouncement() {
  if (gameState.levelAnnouncementTimer <= 0 || !gameState.levelAnnouncement) {
    return;
  }

  const alpha = Math.min(1, gameState.levelAnnouncementTimer / 30);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "rgba(9, 18, 32, 0.82)";
  ctx.fillRect(170, 26, 380, 54);
  ctx.strokeStyle = "rgba(157, 242, 178, 0.8)";
  ctx.lineWidth = 2;
  ctx.strokeRect(170, 26, 380, 54);
  ctx.fillStyle = "#f4fbff";
  ctx.font = "bold 24px Trebuchet MS";
  ctx.textAlign = "center";
  ctx.fillText(gameState.levelAnnouncement, canvas.width / 2, 60);
  ctx.restore();
}

function render() {
  drawBackground();
  gameState.stars.forEach(drawStar);
  gameState.asteroids.forEach(drawAsteroid);
  gameState.effects.forEach(drawEffect);
  gameState.specialAttacks.forEach(drawSpecialAttack);
  drawPlayer();
  drawSpecialCooldownBar();
  drawAnnouncement();
}

function loop() {
  if (!gameState.running) {
    return;
  }

  movePlayer();

  if (!gameState.pausedForLevelUp) {
    updateObjects();
  } else if (gameState.levelAnnouncementTimer > 0) {
    gameState.levelAnnouncementTimer -= 1;
  }

  render();
  frameId = requestAnimationFrame(loop);
}

function startGame() {
  cancelAnimationFrame(frameId);
  resetGame();
  overlayEl.classList.add("hidden");
  gameState.running = true;
  loop();
}

function setDifficulty(mode) {
  if (!difficultyConfig[mode]) {
    return;
  }

  gameState.difficulty = mode;
  updateHud();

  const buttons = overlayEl.querySelectorAll(".difficulty-button");
  buttons.forEach((button) => {
    button.classList.toggle("active", button.dataset.difficulty === mode);
  });

  const descriptionEl = overlayEl.querySelector("#difficulty-description");
  if (descriptionEl) {
    descriptionEl.textContent = difficultyConfig[mode].description;
  }
}

function canAffordShip(shipId) {
  return gameState.currency >= shipConfig[shipId].cost;
}

function buyShip(shipId) {
  const ship = shipConfig[shipId];
  if (!ship || gameState.unlockedShips.has(shipId) || !canAffordShip(shipId)) {
    return;
  }

  gameState.currency -= ship.cost;
  gameState.unlockedShips.add(shipId);
  gameState.selectedShip = shipId;
  saveProgress();
  updateHud();
  renderStartMenu();
}

function selectShip(shipId) {
  if (!shipConfig[shipId] || !gameState.unlockedShips.has(shipId)) {
    return;
  }

  gameState.selectedShip = shipId;
  saveProgress();
  updateHud();
  renderStartMenu();
}

function renderShipCards() {
  return Object.entries(shipConfig)
    .map(([shipId, ship]) => {
      const unlocked = gameState.unlockedShips.has(shipId);
      const selected = gameState.selectedShip === shipId;
      const afford = canAffordShip(shipId);
      const actionButton = unlocked
        ? `<button class="secondary-button ship-select-button" type="button" data-ship="${shipId}">${selected ? "Ausgewaehlt" : "Auswaehlen"}</button>`
        : `<button class="ship-buy-button" type="button" data-ship="${shipId}" ${afford ? "" : "disabled"}>${afford ? `${ship.cost} Sterne kaufen` : `${ship.cost} Sterne noetig`}</button>`;
      const status = unlocked ? (selected ? "Aktiv" : "Freigeschaltet") : "Gesperrt";

      return `
        <article class="ship-card ${selected ? "active" : ""}">
          <h2>${ship.label}</h2>
          <p>${ship.description}</p>
          <p class="ship-cost">Preis: ${ship.cost === 0 ? "Gratis" : `${ship.cost} Sterne`}</p>
          <p class="ship-stats">${ship.statsText}</p>
          <p class="ship-stats">Spezial: ${ship.specialText}</p>
          <p class="ship-status">Status: ${status}</p>
          <div class="ship-actions">
            ${actionButton}
          </div>
        </article>
      `;
    })
    .join("");
}

function bindOverlayControls() {
  const startButton = document.getElementById("start-button");
  if (startButton) {
    startButton.addEventListener("click", startGame);
  }

  const difficultyButtons = overlayEl.querySelectorAll(".difficulty-button");
  difficultyButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setDifficulty(button.dataset.difficulty);
    });
  });

  const shipSelectButtons = overlayEl.querySelectorAll(".ship-select-button");
  shipSelectButtons.forEach((button) => {
    button.addEventListener("click", () => {
      selectShip(button.dataset.ship);
    });
  });

  const shipBuyButtons = overlayEl.querySelectorAll(".ship-buy-button");
  shipBuyButtons.forEach((button) => {
    button.addEventListener("click", () => {
      buyShip(button.dataset.ship);
    });
  });
}

function renderStartMenu(title = "Sternenflug", subtitle = "Sammle Sterne und schiesse Asteroiden weg.") {
  overlayEl.innerHTML = `
    <h1>${title}</h1>
    <p>${subtitle}</p>
    <p>Steuerung: Pfeiltasten oder A / D, Spezial mit Leertaste</p>
    <p>Gesammelte Sterne zum Ausgeben: ${gameState.currency}</p>
    <p>Jedes Schiff hat einen eigenen Upgrade-Baum. Level resetten jede Runde.</p>
    <div class="difficulty-picker" role="group" aria-label="Schwierigkeitsgrad">
      <button class="difficulty-button" type="button" data-difficulty="easy">Leicht</button>
      <button class="difficulty-button" type="button" data-difficulty="normal">Normal</button>
      <button class="difficulty-button" type="button" data-difficulty="hard">Schwer</button>
    </div>
    <p id="difficulty-description" class="difficulty-description"></p>
    <div class="ship-picker" role="group" aria-label="Schiffsauswahl">
      ${renderShipCards()}
    </div>
    <button id="start-button" type="button">Spiel starten</button>
  `;
  overlayEl.classList.remove("hidden");
  bindOverlayControls();
  setDifficulty(gameState.difficulty);
}

function endGame() {
  gameState.running = false;
  gameState.pausedForLevelUp = false;
  cancelAnimationFrame(frameId);
  saveProgress();
  renderStartMenu("Game Over", `Dein Punktestand: ${gameState.score}. Waehle Schiff und Modus fuer die naechste Runde.`);
}

window.addEventListener("keydown", (event) => {
  if (["ArrowLeft", "ArrowRight", "a", "d", "A", "D"].includes(event.key)) {
    gameState.keys.add(event.key.toLowerCase());
    gameState.keys.add(event.key);
    event.preventDefault();
  }

  if (event.code === "Space") {
    gameState.keys.add("Space");
    event.preventDefault();
  }

});

window.addEventListener("keyup", (event) => {
  gameState.keys.delete(event.key.toLowerCase());
  gameState.keys.delete(event.key);
  if (event.code === "Space") {
    gameState.keys.delete("Space");
  }
});

createBackgroundStars();
updateHud();
renderStartMenu();
render();
