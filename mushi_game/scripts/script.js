const HANDS = {
  gu: { label: 'グー', emoji: '✊' },
  choki: { label: 'チョキ', emoji: '✌️' },
  pa: { label: 'パー', emoji: '🖐️' }
};
const HAND_KEYS = Object.keys(HANDS);

const TIERS = {
  small: {
    label: '小',
    hp: 800,
    special: 600,
    normal: 100,
    description: 'HPも通常技も他よりも劣るが、必殺技で一発逆転！',
    bugs: [
      { id: 'oomurasaki', name: 'オオムラサキ', specialHand: 'gu', img: 'images/oomurasaki.png', fallback: '🪲' },
      { id: 'kokuwagata', name: 'コクワガタ', specialHand: 'choki', img: 'images/kokuwagata.png', fallback: '🪲' },
      { id: 'kokabuto', name: 'コカブト', specialHand: 'pa', img: 'images/kokabuto.png', fallback: '🪲' }
    ]
  },
  medium: {
    label: '中',
    hp: 1000,
    special: 400,
    normal: 200,
    description: 'バランスのいいスタンダードスタイルで勝ち抜け！',
    bugs: [
      { id: 'suzumebati', name: 'スズメバチ', specialHand: 'gu', img: 'images/suzumebati.png', fallback: '🪲' },
      { id: 'nokogiri', name: 'ノコギリクワガタ', specialHand: 'choki', img: 'images/nokogiri.png', fallback: '🪲' },
      { id: 'kabuto_osu', name: 'カブトムシ（オス）', specialHand: 'pa', img: 'images/kabuto_osu.png', fallback: '🪲' }
    ]
  },
  large: {
    label: '大',
    hp: 1200,
    special: 300,
    normal: 250,
    description: '圧倒的タフネスと高水準な技で押し切れ！',
    bugs: [
      { id: 'goraiasu', name: 'ゴライアスオオツノハナムグリ', specialHand: 'gu', img: 'images/goraiasu.png', fallback: '🪲' },
      { id: 'girafa', name: 'ギラファノコギリクワガタ', specialHand: 'choki', img: 'images/girafa.png', fallback: '🪲' },
      { id: 'herakuresu', name: 'ヘラクレスオオカブト', specialHand: 'pa', img: 'images/herakuresu.png', fallback: '🪲' }
    ]
  }
};

// ストーリーモード（全4戦）
const STORY_STAGES = [
  {
    stage: 1,
    tierLabel: '小',
    hp: TIERS.small.hp,
    special: TIERS.small.special,
    normal: TIERS.small.normal,
    dialogue: '樹液の入り口を守る小さな番人。油断すると必殺技で持っていかれるぞ！',
    clearText: '1戦目突破！森の奥へ進もう。',
    bug: { id: 'kokabuto', name: 'コカブト', specialHand: 'pa', img: 'images/kokabuto.png', fallback: '🪲' }
  },
  {
    stage: 2,
    tierLabel: '中',
    hp: TIERS.medium.hp,
    special: TIERS.medium.special,
    normal: TIERS.medium.normal,
    dialogue: '鋭い大アゴを構える中堅ファイター。バランスよく攻め返せ！',
    clearText: '2戦目突破！黄金の樹液だまりが近づいてきた。',
    bug: { id: 'nokogiri', name: 'ノコギリクワガタ', specialHand: 'choki', img: 'images/nokogiri.png', fallback: '🪲' }
  },
  {
    stage: 3,
    tierLabel: '大',
    hp: TIERS.large.hp,
    special: TIERS.large.special,
    normal: TIERS.large.normal,
    dialogue: '圧倒的な巨体とタフネスを誇る強豪。通常技の重さに耐えられるか？',
    clearText: '3戦目突破！ついに最奥のヌシが姿を現す……！',
    bug: { id: 'goraiasu', name: 'ゴライアスオオツノハナムグリ', specialHand: 'gu', img: 'images/goraiasu.png', fallback: '🪲' }
  },
  {
    stage: 4,
    tierLabel: 'ボス',
    hp: 1100,
    special: 500,
    normal: 300,
    dialogue: '「この樹液の主は俺だ……！」高火力・高耐久の最終決戦！',
    clearText: '全4戦制覇！樹液の王座を勝ち取った！',
    bug: { id: 'nushi_kabuto', name: 'ヌシカブト', specialHand: 'pa', img: 'images/nushi_kabuto.png', fallback: '🪲' }
  }
];

const ALL_BUG_ENTRIES = Object.entries(TIERS).flatMap(([tierKey, tier]) =>
  tier.bugs.map((bug, idx) => ({
    uid: `${tierKey}:${idx}`,
    tierKey,
    tierLabel: tier.label,
    hp: tier.hp,
    special: tier.special,
    normal: tier.normal,
    bug
  }))
);

// DOM取得
const winCountEl = document.getElementById('win-count');
const loseCountEl = document.getElementById('lose-count');
const battleModeTabs = document.querySelectorAll('.battle-mode-tab');
const turnStatusEl = document.getElementById('turn-status');

const storyBannerEl = document.getElementById('story-banner');
const storyStageBadgeEl = document.getElementById('story-stage-badge');
const storyBossNameEl = document.getElementById('story-boss-name');
const storyDialogueEl = document.getElementById('story-dialogue');
const nextStageBtn = document.getElementById('next-stage-btn');
const restartStoryBtn = document.getElementById('restart-story-btn');

const setupPanelEl = document.querySelector('.setup-panel');
const classTabs = document.querySelectorAll('.class-tab');
const bugSelectEl = document.getElementById('bug-select');
const tierDescEl = document.getElementById('tier-desc');

const cpuEnemySetupEl = document.getElementById('cpu-enemy-setup');
const modeTabs = document.querySelectorAll('.mode-tab');
const rerollEnemyBtn = document.getElementById('reroll-enemy-btn');
const enemySelectEl = document.getElementById('enemy-select');

const pvpEnemySetupEl = document.getElementById('pvp-enemy-setup');
const pvpRandomBtn = document.getElementById('pvp-random-btn');
const pvpEnemySelectEl = document.getElementById('pvp-enemy-select');

const enemyNameEl = document.getElementById('enemy-name');
const playerNameEl = document.getElementById('player-name');
const enemyHpTextEl = document.getElementById('enemy-hp-text');
const playerHpTextEl = document.getElementById('player-hp-text');
const enemyHpBarEl = document.getElementById('enemy-hp-bar');
const playerHpBarEl = document.getElementById('player-hp-bar');
const enemyBugEl = document.getElementById('enemy-bug');
const playerBugEl = document.getElementById('player-bug');
const enemyMetaEl = document.getElementById('enemy-meta');
const playerMetaEl = document.getElementById('player-meta');
const enemyHandEl = document.getElementById('enemy-hand');
const playerHandEl = document.getElementById('player-hand');

const controlsLabelEl = document.getElementById('controls-label');
const resultTextEl = document.getElementById('result-text');
const resetBtn = document.getElementById('reset-btn');
const handButtons = document.querySelectorAll('.hand-btn');

// 状態
let battleMode = 'cpu'; // 'cpu' | 'pvp' | 'story'
let currentTierKey = 'small';
let playerBugIndex = 0;
let enemyMode = 'random'; // CPU戦用: 'random' | 'manual'
let enemyEntry = pickRandomEnemyEntry();

// ストーリー状態
let storyStageIndex = 0;
let isStoryCleared = false;

// PvP用ブラインド入力状態
let pendingP1Hand = null;

let playerMaxHp = TIERS.small.hp;
let enemyMaxHp = enemyEntry.hp;
let playerHp = playerMaxHp;
let enemyHp = enemyMaxHp;
let winCount = 0;
let loseCount = 0;
let isBattleOver = false;

function getTier() {
  return TIERS[currentTierKey];
}

function getPlayerBug() {
  return getTier().bugs[playerBugIndex];
}

function getCurrentStoryStage() {
  return STORY_STAGES[storyStageIndex];
}

function pickRandomEnemyEntry() {
  const idx = Math.floor(Math.random() * ALL_BUG_ENTRIES.length);
  return ALL_BUG_ENTRIES[idx];
}

function renderBugAvatar(container, bug) {
  container.innerHTML = '';
  const img = document.createElement('img');
  img.src = bug.img;
  img.alt = bug.name;
  img.addEventListener('error', () => {
    container.textContent = bug.fallback;
  }, { once: true });
  container.appendChild(img);
}

function renderBugSelect() {
  const tier = getTier();
  tierDescEl.textContent = `${tier.label}クラス（HP:${tier.hp} / 必殺:${tier.special} / 通常:${tier.normal}）— ${tier.description}`;

  bugSelectEl.innerHTML = '';
  tier.bugs.forEach((bug, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `bug-chip${idx === playerBugIndex ? ' is-selected' : ''}`;
    btn.textContent = `${bug.name}（必殺:${HANDS[bug.specialHand].label}）`;
    btn.addEventListener('click', () => {
      playerBugIndex = idx;
      resetBattle('自分の虫を変更しました！勝負！', { keepEnemy: true });
    });
    bugSelectEl.appendChild(btn);
  });
}

function renderGroupedEnemySelect(container, { isSelectedFn, onSelect }) {
  container.innerHTML = '';

  Object.entries(TIERS).forEach(([tierKey, tier]) => {
    const row = document.createElement('div');
    row.className = 'enemy-tier-row';

    const label = document.createElement('span');
    label.className = 'enemy-tier-label';
    label.textContent = tier.label;
    row.appendChild(label);

    tier.bugs.forEach((bug, idx) => {
      const entry = {
        uid: `${tierKey}:${idx}`,
        tierKey,
        tierLabel: tier.label,
        hp: tier.hp,
        special: tier.special,
        normal: tier.normal,
        bug
      };

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `bug-chip${isSelectedFn(entry) ? ' is-selected' : ''}`;
      btn.textContent = `[${entry.tierLabel}] ${entry.bug.name}`;
      btn.addEventListener('click', () => onSelect(entry));
      row.appendChild(btn);
    });

    container.appendChild(row);
  });
}

function renderEnemySelect() {
  renderGroupedEnemySelect(enemySelectEl, {
    isSelectedFn: (entry) => enemyMode === 'manual' && enemyEntry.uid === entry.uid,
    onSelect: (entry) => {
      enemyEntry = entry;
      resetBattle(`敵を「${entry.bug.name}」に設定！勝負！`, { keepEnemy: true });
    }
  });
}

function renderPvpEnemySelect() {
  renderGroupedEnemySelect(pvpEnemySelectEl, {
    isSelectedFn: (entry) => enemyEntry.uid === entry.uid,
    onSelect: (entry) => {
      enemyEntry = entry;
      resetBattle(`P2を「${entry.bug.name}」に設定！勝負！`, { keepEnemy: true });
    }
  });
}

function syncStoryUi(showNextButton = false) {
  const isStory = battleMode === 'story';
  storyBannerEl?.classList.toggle('is-hidden', !isStory);
  setupPanelEl?.classList.toggle('is-hidden', isStory);

  if (!isStory) return;
  const stageData = getCurrentStoryStage();
  storyStageBadgeEl.textContent = `第${stageData.stage}戦 / 全${STORY_STAGES.length}戦`;
  storyBossNameEl.textContent = `VS ${stageData.bug.name}`;
  storyDialogueEl.textContent = isStoryCleared ? stageData.clearText : stageData.dialogue;
  nextStageBtn?.classList.toggle('is-hidden', !showNextButton || isStoryCleared);
}

function syncModeUi() {
  battleModeTabs.forEach((tab) => {
    tab.classList.toggle('is-active', tab.dataset.battleMode === battleMode);
  });

  const isPvp = battleMode === 'pvp';
  const isStory = battleMode === 'story';
  cpuEnemySetupEl.classList.toggle('is-hidden', isPvp || isStory);
  pvpEnemySetupEl.classList.toggle('is-hidden', !isPvp || isStory);

  modeTabs.forEach((tab) => {
    tab.classList.toggle('is-active', tab.dataset.enemyMode === enemyMode);
  });
  enemySelectEl.classList.toggle('is-hidden', enemyMode !== 'manual');
  rerollEnemyBtn.disabled = enemyMode !== 'random';

  syncStoryUi(false);
  updatePromptUi();
}

function updatePromptUi() {
  if (battleMode === 'story') {
    if (isStoryCleared) {
      turnStatusEl.textContent = 'ストーリー完全制覇！';
      controlsLabelEl.textContent = '全4戦クリアおめでとうございます！「最初からやり直す」で再挑戦できます。';
      return;
    }
    const stageData = getCurrentStoryStage();
    turnStatusEl.textContent = isBattleOver
      ? `第${stageData.stage}戦 決着！`
      : `ストーリー：第${stageData.stage}戦（VS ${stageData.bug.name}）`;
    controlsLabelEl.textContent = isBattleOver
      ? '次の戦へ進むか、HPリセットで再挑戦してください。'
      : '出す手を選んでください（必殺技の手と一致で大ダメージ！）';
    return;
  }

  if (isBattleOver) {
    turnStatusEl.textContent = '決着！HPリセットで再戦';
    controlsLabelEl.textContent = '勝負終了。HPリセットを押してください。';
    return;
  }

  if (battleMode === 'cpu') {
    turnStatusEl.textContent = 'CPU戦モード';
    controlsLabelEl.textContent = '出す手を選んでください（必殺技の手と一致で大ダメージ！）';
    return;
  }

  if (!pendingP1Hand) {
    turnStatusEl.textContent = 'PvP：P1の入力待ち（P2は見ないで！）';
    controlsLabelEl.textContent = 'P1：出す手を選んでください（選択後は秘匿されます）';
  } else {
    turnStatusEl.textContent = 'PvP：P2の入力待ち（P1の手は秘匿中）';
    controlsLabelEl.textContent = 'P2：出す手を選んでください（入力すると同時に公開されます）';
  }
}

function setHandBadge(el, text, isHidden = false) {
  el.textContent = text;
  el.classList.toggle('is-hidden-hand', isHidden);
}

function updateHpUi() {
  const pRatio = Math.max(0, (playerHp / playerMaxHp) * 100);
  const eRatio = Math.max(0, (enemyHp / enemyMaxHp) * 100);

  playerHpTextEl.textContent = `${playerHp} / ${playerMaxHp}`;
  enemyHpTextEl.textContent = `${enemyHp} / ${enemyMaxHp}`;
  playerHpBarEl.style.width = `${pRatio}%`;
  enemyHpBarEl.style.width = `${eRatio}%`;

  const setBarColor = (el, ratio) => {
    if (ratio > 50) el.style.backgroundColor = 'var(--hp-good)';
    else if (ratio > 25) el.style.backgroundColor = 'var(--hp-mid)';
    else el.style.backgroundColor = 'var(--hp-low)';
  };
  setBarColor(playerHpBarEl, pRatio);
  setBarColor(enemyHpBarEl, eRatio);
}

function resetBattle(message = '勝負！', { keepEnemy = false } = {}) {
  const tier = getTier();
  const pBug = getPlayerBug();

  pendingP1Hand = null;
  isBattleOver = false;

  if (battleMode === 'story') {
    const stageData = getCurrentStoryStage();
    playerMaxHp = tier.hp;
    enemyMaxHp = stageData.hp;
    playerHp = playerMaxHp;
    enemyHp = enemyMaxHp;

    playerNameEl.textContent = `あなた: ${pBug.name}（${tier.label}）`;
    enemyNameEl.textContent = `第${stageData.stage}戦: ${stageData.bug.name}（${stageData.tierLabel}）`;
    playerMetaEl.textContent = `必殺: ${HANDS[pBug.specialHand].label} (${tier.special}) / 通常: ${tier.normal}`;
    enemyMetaEl.textContent = `必殺: ${HANDS[stageData.bug.specialHand].label} (${stageData.special}) / 通常: ${stageData.normal}`;

    renderBugAvatar(playerBugEl, pBug);
    renderBugAvatar(enemyBugEl, stageData.bug);
  } else {
    if (battleMode === 'cpu' && enemyMode === 'random' && !keepEnemy) {
      enemyEntry = pickRandomEnemyEntry();
    }

    playerMaxHp = tier.hp;
    enemyMaxHp = enemyEntry.hp;
    playerHp = playerMaxHp;
    enemyHp = enemyMaxHp;

    const pLabel = battleMode === 'pvp' ? 'P1' : 'あなた';
    const eLabel = battleMode === 'pvp' ? 'P2' : '敵';

    playerNameEl.textContent = `${pLabel}: ${pBug.name}（${tier.label}）`;
    enemyNameEl.textContent = `${eLabel}: ${enemyEntry.bug.name}（${enemyEntry.tierLabel}）`;
    playerMetaEl.textContent = `必殺: ${HANDS[pBug.specialHand].label} (${tier.special}) / 通常: ${tier.normal}`;
    enemyMetaEl.textContent = `必殺: ${HANDS[enemyEntry.bug.specialHand].label} (${enemyEntry.special}) / 通常: ${enemyEntry.normal}`;

    renderBugAvatar(playerBugEl, pBug);
    renderBugAvatar(enemyBugEl, enemyEntry.bug);
  }

  setHandBadge(playerHandEl, '手: -', false);
  setHandBadge(enemyHandEl, '手: -', false);
  resultTextEl.textContent = message;
  resultTextEl.style.color = 'var(--sap-glow)';

  renderBugSelect();
  renderEnemySelect();
  renderPvpEnemySelect();
  syncModeUi();
  updateHpUi();

  const disableHands = battleMode === 'story' && isStoryCleared;
  handButtons.forEach((btn) => { btn.disabled = disableHands; });
}

function judge(player, enemy) {
  if (player === enemy) return 'draw';
  if (
    (player === 'gu' && enemy === 'choki') ||
    (player === 'choki' && enemy === 'pa') ||
    (player === 'pa' && enemy === 'gu')
  ) {
    return 'win';
  }
  return 'lose';
}

function calcDamage(bug, hand, specialDmg, normalDmg) {
  return hand === bug.specialHand ? specialDmg : normalDmg;
}

function resolveRound(p1Hand, p2Hand) {
  const tier = getTier();
  const pBug = getPlayerBug();
  const isStory = battleMode === 'story';
  const stageData = isStory ? getCurrentStoryStage() : null;
  const activeEnemyBug = isStory ? stageData.bug : enemyEntry.bug;
  const activeEnemySpecial = isStory ? stageData.special : enemyEntry.special;
  const activeEnemyNormal = isStory ? stageData.normal : enemyEntry.normal;

  setHandBadge(playerHandEl, `手: ${HANDS[p1Hand].emoji} ${HANDS[p1Hand].label}`, false);
  setHandBadge(enemyHandEl, `手: ${HANDS[p2Hand].emoji} ${HANDS[p2Hand].label}`, false);

  const outcome = judge(p1Hand, p2Hand);
  const p1Prefix = battleMode === 'pvp' ? 'P1の' : '';
  const p2Prefix = battleMode === 'pvp' ? 'P2の' : '相手の';

  if (outcome === 'win') {
    const isSpecial = p1Hand === pBug.specialHand;
    const dmg = calcDamage(pBug, p1Hand, tier.special, tier.normal);
    enemyHp = Math.max(0, enemyHp - dmg);
    resultTextEl.textContent = `${p1Prefix}${isSpecial ? '必殺技！' : '通常技！'}${dmg}ダメ！`;
    resultTextEl.style.color = '#ffd56b';
  } else if (outcome === 'lose') {
    const isSpecial = p2Hand === activeEnemyBug.specialHand;
    const dmg = calcDamage(activeEnemyBug, p2Hand, activeEnemySpecial, activeEnemyNormal);
    playerHp = Math.max(0, playerHp - dmg);
    resultTextEl.textContent = `${p2Prefix}${isSpecial ? '必殺技！' : '通常技！'}-${dmg}`;
    resultTextEl.style.color = '#ff8a80';
 } else {
    const drawDamage = 50;
    playerHp = Math.max(0, playerHp - drawDamage);
    enemyHp = Math.max(0, enemyHp - drawDamage);
    resultTextEl.textContent = `あいこ！お互いに${drawDamage}ダメージ！`;
    resultTextEl.style.color = '#fdf8ee';
  }

  updateHpUi();

  if (enemyHp <= 0 && playerHp <= 0) {
    isBattleOver = true;
    handButtons.forEach((btn) => { btn.disabled = true; });
    resultTextEl.textContent = '相打ち！ダブルKOで引き分け！';
    resultTextEl.style.color = '#fdf8ee';
  } else if (enemyHp <= 0) {
    winCount++;
    winCountEl.textContent = winCount;
    isBattleOver = true;
    handButtons.forEach((btn) => { btn.disabled = true; });

    if (isStory) {
      if (storyStageIndex < STORY_STAGES.length - 1) {
        resultTextEl.textContent = `第${stageData.stage}戦 勝利！次へ進もう`;
        syncStoryUi(true);
      } else {
        isStoryCleared = true;
        resultTextEl.textContent = '全4戦制覇！樹液の王座獲得！';
        syncStoryUi(false);
      }
    } else {
      resultTextEl.textContent = battleMode === 'pvp' ? '樹液ゲット！P1の勝利！' : '樹液ゲット！あなたの勝利！';
    }
  } else if (playerHp <= 0) {
    loseCount++;
    loseCountEl.textContent = loseCount;
    isBattleOver = true;
    handButtons.forEach((btn) => { btn.disabled = true; });
    resultTextEl.textContent = battleMode === 'pvp' ? '奪われた…P2の勝利！' : '奪われた…あなたの敗北！';
  }

  updatePromptUi();
}

function handleHandInput(hand) {
  if (isBattleOver) return;

  if (battleMode === 'cpu' || battleMode === 'story') {
    const enemyHand = HAND_KEYS[Math.floor(Math.random() * HAND_KEYS.length)];
    resolveRound(hand, enemyHand);
    return;
  }

  if (!pendingP1Hand) {
    pendingP1Hand = hand;
    setHandBadge(playerHandEl, '手: 🔒 入力済み', true);
    setHandBadge(enemyHandEl, '手: ❓ 入力待ち', true);
    resultTextEl.textContent = 'P1が入力完了！P2の手を選んでください';
    resultTextEl.style.color = '#ffd56b';
    updatePromptUi();
  } else {
    const p1Hand = pendingP1Hand;
    pendingP1Hand = null;
    resolveRound(p1Hand, hand);
  }
}

battleModeTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    battleMode = tab.dataset.battleMode;
    if (battleMode === 'story') {
      storyStageIndex = 0;
      isStoryCleared = false;
      resetBattle('第1戦 開始！勝負！');
    } else {
      resetBattle(battleMode === 'pvp' ? 'PvP開始！P1から入力' : 'CPU戦開始！勝負！');
    }
  });
});

nextStageBtn?.addEventListener('click', () => {
  if (battleMode !== 'story' || storyStageIndex >= STORY_STAGES.length - 1) return;
  storyStageIndex += 1;
  const nextStage = getCurrentStoryStage();
  resetBattle(`第${nextStage.stage}戦：VS ${nextStage.bug.name}！`);
});

restartStoryBtn?.addEventListener('click', () => {
  storyStageIndex = 0;
  isStoryCleared = false;
  resetBattle('ストーリー最初から！第1戦 勝負！');
});

classTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    currentTierKey = tab.dataset.tier;
    playerBugIndex = 0;
    classTabs.forEach((t) => t.classList.toggle('is-active', t === tab));
    resetBattle('クラス変更！勝負！', { keepEnemy: true });
  });
});

modeTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    enemyMode = tab.dataset.enemyMode;
    if (enemyMode === 'random') {
      enemyEntry = pickRandomEnemyEntry();
      resetBattle('敵をランダム抽選しました！勝負！', { keepEnemy: true });
    } else {
      resetBattle('自由選択モード：好きな敵を選んでください', { keepEnemy: true });
    }
  });
});

rerollEnemyBtn.addEventListener('click', () => {
  if (battleMode !== 'cpu' || enemyMode !== 'random') return;
  enemyEntry = pickRandomEnemyEntry();
  resetBattle('新しい敵が現れた！勝負！', { keepEnemy: true });
});

pvpRandomBtn.addEventListener('click', () => {
  enemyEntry = pickRandomEnemyEntry();
  resetBattle(`P2を「${enemyEntry.bug.name}」に決定！勝負！`, { keepEnemy: true });
});

handButtons.forEach((button) => {
  button.addEventListener('click', () => handleHandInput(button.dataset.hand));
});

resetBtn.addEventListener('click', () => resetBattle('HPリセット！勝負！'));

resetBattle('勝負！', { keepEnemy: true });

// ローディング＆タイトル画面制御
const loadingScreenEl = document.getElementById('loading-screen');
const loadingFillEl = document.getElementById('loading-fill');
const loadingPercentEl = document.getElementById('loading-percent');
const titleScreenEl = document.getElementById('title-screen');
const startGameBtn = document.getElementById('start-game-btn');
const backTitleBtn = document.getElementById('back-title-btn');

function preloadBugImages() {
  const storyImgs = STORY_STAGES.map((s) => s.bug.img);
  const allImgs = ALL_BUG_ENTRIES.map((entry) => entry.bug.img);
  const uniqueImgs = [...new Set([...allImgs, ...storyImgs])];
  if (uniqueImgs.length === 0) return Promise.resolve();

  let loadedCount = 0;
  return new Promise((resolve) => {
    uniqueImgs.forEach((src) => {
      const img = new Image();
      const done = () => {
        loadedCount += 1;
        const ratio = Math.round((loadedCount / uniqueImgs.length) * 100);
        if (loadingFillEl) loadingFillEl.style.width = `${Math.min(ratio, 90)}%`;
        if (loadingPercentEl) loadingPercentEl.textContent = `${Math.min(ratio, 90)}%`;
        if (loadedCount === uniqueImgs.length) resolve();
      };
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
      img.src = src;
    });
  });
}

async function runLoadingToTitle() {
  const minDurationMs = 1100;
  const startTime = performance.now();

  let visualProgress = 0;
  const timer = setInterval(() => {
    visualProgress = Math.min(visualProgress + 6, 92);
    if (loadingFillEl) loadingFillEl.style.width = `${visualProgress}%`;
    if (loadingPercentEl) loadingPercentEl.textContent = `${visualProgress}%`;
  }, 60);

  await preloadBugImages();

  const elapsed = performance.now() - startTime;
  if (elapsed < minDurationMs) {
    await new Promise((r) => setTimeout(r, minDurationMs - elapsed));
  }

  clearInterval(timer);
  if (loadingFillEl) loadingFillEl.style.width = '100%';
  if (loadingPercentEl) loadingPercentEl.textContent = '100%';

  await new Promise((r) => setTimeout(r, 220));
  loadingScreenEl?.classList.add('is-hidden');
  titleScreenEl?.classList.remove('is-hidden');
}

startGameBtn?.addEventListener('click', () => {
  titleScreenEl?.classList.add('is-hidden');
});

backTitleBtn?.addEventListener('click', () => {
  titleScreenEl?.classList.remove('is-hidden');
});

runLoadingToTitle();