const refs = {
  stats: document.querySelector("#stats"),
  notice: document.querySelector("#notice"),
  levelUpToast: document.querySelector("#level-up-toast"),
  levelUpDetail: document.querySelector("#level-up-detail"),
  teamGrid: document.querySelector("#team-grid"),
  selectionHint: document.querySelector("#selection-hint"),
  levelUpSummary: document.querySelector("#level-up-summary"),
  petShop: document.querySelector("#pet-shop"),
  shopCapacity: document.querySelector("#shop-capacity"),
  shopGold: document.querySelector("#shop-gold"),
  shopGoldValue: document.querySelector("#shop-gold-value"),
  goldChange: document.querySelector("#gold-change"),
  activeToy: document.querySelector("#active-toy"),
  choiceSection: document.querySelector("#choice-section"),
  choiceOptions: document.querySelector("#choice-options"),
  foodShop: document.querySelector("#food-shop"),
  rewardSection: document.querySelector("#reward-section"),
  rewardShop: document.querySelector("#reward-shop"),
  rollButton: document.querySelector("#roll-button"),
  endTurn: document.querySelector("#end-turn"),
  endTurnTop: document.querySelector("#end-turn-top"),
  recentLog: document.querySelector("#recent-log"),
  battleLog: document.querySelector("#battle-log"),
  battleDialog: document.querySelector("#battle-dialog"),
  newRunDialog: document.querySelector("#new-run-dialog"),
  newRunButton: document.querySelector("#new-run"),
  confirmNewRun: document.querySelector("#confirm-new-run"),
  packSelect: document.querySelector("#pack-select"),
  packLabel: document.querySelector("#pack-label"),
  closeBattle: document.querySelector("#close-battle"),
  showBattle: document.querySelector("#show-battle"),
  seedInput: document.querySelector("#seed-input"),
  busy: document.querySelector("#busy"),
  battleTitle: document.querySelector("#battle-title"),
  battleResult: document.querySelector("#battle-result"),
  playerBattleTeam: document.querySelector("#player-battle-team"),
  enemyBattleTeam: document.querySelector("#enemy-battle-team"),
  attackEffect: document.querySelector("#attack-effect"),
  battlePlay: document.querySelector("#battle-play"),
  battleReplay: document.querySelector("#battle-replay"),
  battleSpeed: document.querySelector("#battle-speed"),
  battleProgress: document.querySelector("#battle-progress"),
  battleStep: document.querySelector("#battle-step"),
  battleFeed: document.querySelector("#battle-feed"),
  battleLine: document.querySelector("#battle-line"),
  battleLines: document.querySelector("#battle-lines"),
  runStatePill: document.querySelector("#run-state-pill"),
  gameOverDialog: document.querySelector("#game-over-dialog"),
  gameOverTitle: document.querySelector("#game-over-title"),
  gameOverReason: document.querySelector("#game-over-reason"),
  gameOverMark: document.querySelector("#game-over-mark"),
  gameOverAccolade: document.querySelector("#game-over-accolade"),
  gameOverAccoladeTitle: document.querySelector("#game-over-accolade-title"),
  gameOverAccoladeDetail: document.querySelector("#game-over-accolade-detail"),
  gameOverStats: document.querySelector("#game-over-stats"),
  gameOverTeam: document.querySelector("#game-over-team"),
  gameOverReview: document.querySelector("#game-over-review"),
  gameOverNew: document.querySelector("#game-over-new"),
  gameOverDismiss: document.querySelector("#game-over-dismiss"),
  perkPopover: document.querySelector("#perk-popover"),
  perkPopoverTitle: document.querySelector("#perk-popover-title"),
  perkPopoverKind: document.querySelector("#perk-popover-kind"),
  perkPopoverDescription: document.querySelector("#perk-popover-description"),
  perkPopoverClose: document.querySelector("#perk-popover-close")
};

let game = null;
let selectedUid = null;
let pendingPurchase = null;
let pendingMergeSource = null;
let lastBattleLog = [];
let requestInFlight = false;
let battlePlayback = null;
let battleTimer = null;
let attackVisualToken = 0;
let gameOverTimer = null;
let levelUpTimer = null;
let goldAnimationTimer = null;
let activePerkTerm = null;
let perkPopoverPinned = false;
let perkHideTimer = null;
let perkPointerX = null;
let perkPointerY = null;
const battleCards = new Map();
const battleStats = new Map();

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// 内联 SVG 图标：矢量、随 currentColor 变色，纯装饰（aria-hidden），文字标签始终保留。
const ICONS = {
  attack:
    '<g transform="rotate(45 12 12)"><rect x="10.6" y="2.5" width="2.8" height="12" rx="1.2"/><rect x="7.4" y="14" width="9.2" height="2.4" rx="1.2"/><rect x="10.8" y="16" width="2.4" height="5.2" rx="1.2"/></g>',
  health:
    '<path d="M12 20.5 4.9 13.2A4.6 4.6 0 0 1 12 7.4a4.6 4.6 0 0 1 7.1 5.8z"/>',
  coin: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.1l3.2 4.9-3.2 4.9-3.2-4.9z" fill="rgba(0,0,0,.4)"/>',
  gem: '<path d="M12 2.6l6.4 5.6L12 21.4 5.6 8.2z"/>',
  star: '<path d="M12 3l2.23 5.93 6.33.29-4.95 3.95 1.68 6.11L12 15.8l-5.29 3.48 1.68-6.11L3.44 9.22l6.33-.29z"/>',
  trophy:
    '<path d="M7 3.5h10v5a5 5 0 0 1-10 0z"/><path d="M11 12.5h2v3.5h-2z"/><path d="M8 17h8v2.6H8z"/><path d="M4 5h2.2v2.6A2.6 2.6 0 0 1 4 5zM18 5h-2.2v2.6A2.6 2.6 0 0 0 18 5z"/>',
  clock:
    '<circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 7.6V12l3 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  layers:
    '<path d="M12 3.5l8 4-8 4-8-4z"/><path d="M4 12.2l8 4 8-4M4 16.2l8 4 8-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="3.6"/><circle cx="8.6" cy="8.6" r="1.5" fill="rgba(255,255,255,.9)"/><circle cx="15.4" cy="15.4" r="1.5" fill="rgba(255,255,255,.9)"/><circle cx="12" cy="12" r="1.5" fill="rgba(255,255,255,.9)"/>',
  sparkle: '<path d="M12 3l1.9 6.1L20 11l-6.1 1.9L12 19l-1.9-6.1L4 11l6.1-1.9z"/>',
  left: '<path d="M14.5 5.5L8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  right: '<path d="M9.5 5.5L16 12l-6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  flag: '<path d="M6 3v18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M6 4.2h11.5l-2.6 4 2.6 4H6z"/>',
  plus: '<path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  replay:
    '<path d="M19 12a7 7 0 1 1-2.05-4.95" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M19.5 3.5v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'
};

function icon(name, className = "icon") {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", className);
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.innerHTML = ICONS[name] ?? "";
  return svg;
}

function tierPill(tier) {
  const pill = el("span", `pill tier ${tierClass(tier)}`);
  pill.append(
    icon("gem", "icon pill-icon"),
    document.createTextNode(`${tier} 阶`)
  );
  return pill;
}

function priceChip(cost) {
  const chip = el("span", "price");
  chip.append(
    icon("coin", "icon coin-icon"),
    document.createTextNode(`${cost} 金`)
  );
  return chip;
}

function statusPill(className, label, iconName) {
  const pill = el("span", `pill ${className}`.trim());
  pill.append(
    icon(iconName, "icon pill-icon"),
    document.createTextNode(label)
  );
  return pill;
}

function tierClass(tier) {
  const level = Math.min(6, Math.max(1, Number(tier) || 1));
  return `tier-${level}`;
}

function statBlock(kind, label, value, bonus = 0) {
  const block = el("div", `stat-block ${kind}`);
  const head = el("span", "stat-label");
  head.append(icon(kind, "icon stat-icon"), document.createTextNode(label));
  block.append(head, el("strong", `stat-value ${kind}`, String(value)));
  if (bonus) {
    const chip = el("span", "stat-bonus", `+${bonus}`);
    chip.title = `本场加成 +${bonus} ${label}`;
    block.append(chip);
  }
  return block;
}

function statPair(
  attack,
  health,
  bonusAttack = 0,
  bonusHealth = 0,
  compact = false
) {
  const pair = el("div", compact ? "stat-pair compact" : "stat-pair");
  pair.append(
    statBlock("attack", "攻击", attack, bonusAttack),
    statBlock("health", "生命", health, bonusHealth)
  );
  return pair;
}

function perkGlossary() {
  return game?.state.perkGlossary ?? [];
}

function foodGlossary() {
  return game?.state.foodGlossary ?? [];
}

function termGlossary() {
  return [...perkGlossary(), ...foodGlossary()];
}

function findGlossaryTerm(reference, kind = null) {
  if (!reference) return null;
  const object = typeof reference === "object" ? reference : null;
  const id = object?.id ?? reference;
  const name = object?.nameZh ?? reference;
  const requestedKind = kind ?? object?.kind ?? null;
  return (
    termGlossary().find(
      (entry) =>
        (!requestedKind || entry.kind === requestedKind) &&
        (entry.id === id || entry.nameZh === name)
    ) ?? null
  );
}

function findPerk(perk) {
  return findGlossaryTerm(perk, "perk");
}

function hidePerkPopover() {
  clearTimeout(perkHideTimer);
  if (activePerkTerm) {
    activePerkTerm.setAttribute("aria-expanded", "false");
  }
  activePerkTerm = null;
  perkPopoverPinned = false;
  refs.perkPopover.classList.add("hidden");
  refs.perkPopover.style.removeProperty("top");
  refs.perkPopover.style.removeProperty("left");
  refs.perkPopover.style.removeProperty("right");
  refs.perkPopover.style.removeProperty("bottom");
}

function showPerkPopover(term, perk, pinned) {
  const definition = findGlossaryTerm(perk);
  if (!definition) return;
  const host = term.closest("dialog") ?? document.body;
  if (refs.perkPopover.parentElement !== host) host.append(refs.perkPopover);
  clearTimeout(perkHideTimer);
  if (activePerkTerm) {
    activePerkTerm.setAttribute("aria-expanded", "false");
  }
  activePerkTerm = term;
  perkPopoverPinned = pinned;
  refs.perkPopoverTitle.textContent = definition.nameZh;
  refs.perkPopoverKind.textContent =
    definition.kind === "food" ? "食物" : "Perk";
  refs.perkPopoverKind.className =
    `glossary-kind ${definition.kind}`;
  refs.perkPopoverDescription.textContent = definition.description;
  refs.perkPopover.classList.remove("hidden");
  term.setAttribute("aria-expanded", "true");

  const termRect = term.getBoundingClientRect();
  const popoverRect = refs.perkPopover.getBoundingClientRect();
  if (window.matchMedia("(max-width: 480px)").matches) {
    refs.perkPopover.style.width = "auto";
    refs.perkPopover.style.top = "auto";
    refs.perkPopover.style.left = "8px";
    refs.perkPopover.style.right = "8px";
    refs.perkPopover.style.bottom = "8px";
    return;
  }

  refs.perkPopover.style.removeProperty("width");
  refs.perkPopover.style.removeProperty("right");
  refs.perkPopover.style.removeProperty("bottom");
  const left = Math.max(
    8,
    Math.min(
      window.innerWidth - popoverRect.width - 8,
      termRect.left + termRect.width / 2 - popoverRect.width / 2
    )
  );
  const above = termRect.top - popoverRect.height - 8;
  const top = above >= 8 ? above : termRect.bottom + 8;
  refs.perkPopover.style.left = `${left}px`;
  refs.perkPopover.style.top = `${top}px`;
}

function schedulePerkHide() {
  if (perkPopoverPinned) return;
  clearTimeout(perkHideTimer);
  perkHideTimer = setTimeout(hidePerkPopover, 140);
}

function pointerInside(element, tolerance = 4) {
  if (!element || perkPointerX === null || perkPointerY === null) return false;
  const rect = element.getBoundingClientRect();
  return (
    perkPointerX >= rect.left - tolerance &&
    perkPointerX <= rect.right + tolerance &&
    perkPointerY >= rect.top - tolerance &&
    perkPointerY <= rect.bottom + tolerance
  );
}

function glossaryTerm(reference, className = "glossary-term", kind = null) {
  const definition = findGlossaryTerm(reference, kind);
  if (!definition) return null;
  const term = el(
    "button",
    `${className} glossary-term ${definition.kind}-term`,
    definition.nameZh
  );
  term.type = "button";
  term.dataset.termId = definition.id;
  term.dataset.termKind = definition.kind;
  if (definition.kind === "perk") term.dataset.perkId = definition.id;
  term.setAttribute("aria-expanded", "false");
  term.setAttribute("aria-haspopup", "dialog");
  term.setAttribute("aria-controls", "perk-popover");
  term.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (activePerkTerm === term && perkPopoverPinned) {
      hidePerkPopover();
    } else {
      showPerkPopover(term, definition, true);
    }
  });
  term.addEventListener("mouseenter", () => {
    if (!perkPopoverPinned) showPerkPopover(term, definition, false);
  });
  term.addEventListener("focus", () => {
    if (!perkPopoverPinned) showPerkPopover(term, definition, false);
  });
  term.addEventListener("blur", schedulePerkHide);
  return term;
}

function perkTerm(perk, className = "perk-term") {
  return glossaryTerm(perk, className, "perk");
}

function renderAbilityText(text, tagName = "p", className = "ability") {
  const node = el(tagName, className);
  const names = [...new Set(termGlossary().map((term) => term.nameZh))]
    .sort((a, b) => b.length - a.length);
  if (!text || names.length === 0) {
    node.textContent = text ?? "";
    return node;
  }
  const escaped = names.map((name) =>
    name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  );
  const matcher = new RegExp(`(${escaped.join("|")})`, "g");
  let lastIndex = 0;
  for (const match of text.matchAll(matcher)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      node.append(document.createTextNode(text.slice(lastIndex, index)));
    }
    const candidates = termGlossary().filter(
      (entry) => entry.nameZh === match[0]
    );
    const suffix = text.slice(
      index + match[0].length,
      index + match[0].length + 8
    );
    const definition = suffix.match(/^\s*Perk\b/i)
      ? candidates.find((entry) => entry.kind === "perk")
      : candidates.find((entry) => entry.kind === "food") ?? candidates[0];
    const term = definition
      ? glossaryTerm(definition, "inline-term")
      : null;
    node.append(term ?? document.createTextNode(match[0]));
    lastIndex = index + match[0].length;
  }
  if (lastIndex < text.length) {
    node.append(document.createTextNode(text.slice(lastIndex)));
  }
  return node;
}

function button(label, className, onClick, options = {}) {
  const node = el("button", className, options.icon ? undefined : label);
  node.type = "button";
  if (options.icon) {
    node.append(icon(options.icon), document.createTextNode(label));
  }
  if (options.ariaLabel) node.setAttribute("aria-label", options.ariaLabel);
  if (options.disabled) node.disabled = true;
  if (options.title) node.title = options.title;
  if (onClick) {
    node.addEventListener("click", (event) => {
      event.stopPropagation();
      onClick(event);
    });
  }
  return node;
}

function showNotice(message, type = "") {
  refs.notice.textContent = message;
  refs.notice.className = "notice";
  void refs.notice.offsetWidth;
  refs.notice.className = `notice ${type}`.trim();
}

function setBusy(value) {
  requestInFlight = value;
  refs.busy.classList.toggle("hidden", !value);
  refs.busy.setAttribute("aria-hidden", String(!value));
  if (!value && game) render();
}

function showGameOver(state = game?.state) {
  if (!state || state.phase !== "gameOver") return;
  clearTimeout(gameOverTimer);
  if (refs.battleDialog.open) refs.battleDialog.close();
  if (refs.newRunDialog.open) refs.newRunDialog.close();
  refs.runStatePill.classList.remove("hidden");
  const won = state.wins >= 10;
  refs.gameOverDialog.classList.toggle("victory", won);
  refs.gameOverDialog.classList.toggle("defeat", !won);
  refs.gameOverMark.textContent = won ? "WIN" : "GG";
  refs.gameOverTitle.textContent = won ? "10 胜达成" : "生命耗尽";
  refs.gameOverReason.textContent = won
    ? `你完成了 SAP Normal Arena，最终战绩 ${state.wins} 胜、剩余 ${state.lives} 命。种子：${state.seed}`
    : `本局在第 ${state.turn} 回合结束。种子：${state.seed}`;
  const hasLevelThree = state.team.some((pet) => pet.level === 3);
  refs.gameOverAccolade.classList.toggle("hidden", !won);
  refs.gameOverAccoladeTitle.textContent = hasLevelThree
    ? "满级阵容成就"
    : "标准通关";
  refs.gameOverAccoladeDetail.textContent = hasLevelThree
    ? "最终阵容包含至少一只 3 级宠物，获得 SAP 官方通关纪念：红丝带。"
    : "最终阵容没有 3 级宠物，本次不会获得红丝带纪念。";
  refs.runStatePill.textContent = won ? "本局胜利" : "本局失败";
  refs.gameOverStats.replaceChildren();
  for (const [label, value] of [
    ["最终回合", state.turn],
    ["最终胜场", `${state.wins}/10`],
    ["剩余生命", `${state.lives}/5`]
  ]) {
    const item = el("div", "game-over-stat");
    item.append(el("b", "", String(value)), el("span", "", label));
    refs.gameOverStats.append(item);
  }
  refs.gameOverTeam.replaceChildren();
  const teamBySlot = new Map(state.team.map((pet) => [pet.index, pet]));
  for (let index = 1; index <= state.maxTeamSize; index++) {
    const pet = teamBySlot.get(index);
    if (pet) {
      refs.gameOverTeam.append(renderFinalPetCard(pet));
    } else {
      const empty = el("div", "pet-card final-pet-card empty");
      empty.append(el("b", "", String(index)), el("span", "", "空槽位"));
      refs.gameOverTeam.append(empty);
    }
  }
  showNotice(
    won ? "10 胜达成，本局胜利。" : "生命耗尽，本局结束。",
    won ? "ok" : "error"
  );
  if (!refs.gameOverDialog.open) refs.gameOverDialog.showModal();
  // 窄屏下结算内容比弹窗高：focus() 默认会把「再来一局」滚进视口，标题就被推到上方看不见。
  refs.gameOverNew.focus({ preventScroll: true });
  refs.gameOverDialog.scrollTop = 0;
}

function scheduleGameOver(delay = 900) {
  clearTimeout(gameOverTimer);
  if (game?.state.phase !== "gameOver") return;
  gameOverTimer = setTimeout(() => showGameOver(), delay);
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const data = await response.json().catch(() => ({
    ok: false,
    error: `服务器返回了无法解析的响应 (${response.status})`
  }));
  if (!response.ok && data.ok !== false) {
    throw new Error(data.error ?? `请求失败 (${response.status})`);
  }
  return data;
}

async function loadGame() {
  setBusy(true);
  try {
    const data = await api("/api/state");
    game = data.view;
    selectedUid = null;
    pendingPurchase = null;
    pendingMergeSource = null;
    render();
    showNotice("点击商店购买，点击队伍宠物选择食物目标。");
    if (game.state.phase === "gameOver") scheduleGameOver(350);
  } catch (error) {
    showNotice(error instanceof Error ? error.message : String(error), "error");
  } finally {
    setBusy(false);
  }
}

async function performAction(action, successMessage) {
  if (requestInFlight) return;
  const goldBefore = game?.state.gold ?? 0;
  const petsBefore = new Map(
    (game?.state.team ?? []).map((pet) => [pet.uid, pet])
  );
  setBusy(true);
  try {
    const data = await api("/api/action", {
      method: "POST",
      body: JSON.stringify(action)
    });
    if (!data.ok) {
      showNotice(data.message ?? data.error ?? "操作失败", "error");
      return null;
    }
    game = data.view;
    selectedUid = game.state.team.some((pet) => pet.uid === selectedUid)
      ? selectedUid
      : null;
    pendingPurchase = null;
    pendingMergeSource = null;
    render();
    const goldDelta = game.state.gold - goldBefore;
    if (
      goldDelta !== 0 &&
      ["buyPet", "buyFood", "sell", "roll"].includes(action.type)
    ) {
      animateGoldChange(goldDelta);
    }
    const leveledPets = game.state.team.filter(
      (pet) => pet.level > (petsBefore.get(pet.uid)?.level ?? pet.level)
    );
    if (leveledPets.length) showLevelUpFeedback(leveledPets, petsBefore);
    if (data.addedLog?.length) lastBattleLog = data.addedLog;
    showNotice(successMessage ?? data.message ?? "操作成功。", "ok");
    return data;
  } catch (error) {
    showNotice(error instanceof Error ? error.message : String(error), "error");
    return null;
  } finally {
    setBusy(false);
  }
}

function signed(value) {
  return value >= 0 ? `+${value}` : String(value);
}

function animateGoldChange(delta) {
  clearTimeout(goldAnimationTimer);
  refs.shopGold.classList.remove("gold-up", "gold-down");
  refs.goldChange.className = "gold-change";
  void refs.shopGold.offsetWidth;
  refs.goldChange.textContent =
    `${delta > 0 ? "+" : ""}${delta} 金`;
  refs.goldChange.classList.add(
    "visible",
    delta > 0 ? "increase" : "decrease"
  );
  refs.shopGold.classList.add(delta > 0 ? "gold-up" : "gold-down");
  goldAnimationTimer = setTimeout(() => {
    refs.goldChange.className = "gold-change";
    refs.shopGold.classList.remove("gold-up", "gold-down");
  }, 900);
}

function showLevelUpFeedback(leveledPets, petsBefore) {
  clearTimeout(levelUpTimer);
  refs.levelUpDetail.textContent = leveledPets
    .map(
      (pet) => {
        const before = petsBefore.get(pet.uid);
        const record = (game.state.levelUps ?? []).find(
          (entry) =>
            entry.petUid === pet.uid &&
            entry.fromLevel === before?.level &&
            entry.toLevel === pet.level
        );
        const stats = record
          ? `攻 ${signed(record.attackGained)} / 命 ${signed(record.healthGained)}`
          : "技能已强化";
        const rewardGroups = record?.rewardGroups ?? [];
        const reward =
          rewardGroups.length > 1
            ? ` · ${rewardGroups.length} 组升级候选`
            : rewardGroups[0]
              ? ` · ${rewardGroups[0].tier} 阶升级候选`
              : record?.rewardSuppressed
                ? " · 满级合并不提供候选"
                : "";
        return `${pet.nameZh} Lv.${before?.level ?? "?"} → Lv.${pet.level} · ${stats}${reward}`;
      }
    )
    .join("；");
  refs.levelUpToast.classList.remove("hidden");
  refs.rewardSection.classList.add("reward-flash");
  for (const pet of leveledPets) {
    const card = refs.teamGrid.querySelector(
      `[data-uid="${CSS.escape(pet.uid)}"]`
    );
    card?.classList.add("just-leveled");
  }
  levelUpTimer = setTimeout(() => {
    refs.levelUpToast.classList.add("hidden");
    refs.rewardSection.classList.remove("reward-flash");
    refs.teamGrid
      .querySelectorAll(".just-leveled")
      .forEach((card) => card.classList.remove("just-leveled"));
  }, 5200);
}

function render() {
  if (!game) return;
  hidePerkPopover();
  renderPackSelection();
  renderStats();
  renderTeam();
  renderShop();
  renderLog();
  const gameOver = game.state.phase === "gameOver";
  refs.runStatePill.classList.toggle("hidden", !gameOver);
  refs.rollButton.disabled =
    requestInFlight || gameOver || game.state.gold < 1;
  refs.endTurn.disabled = requestInFlight || gameOver;
  refs.endTurnTop.disabled = requestInFlight || gameOver;
  renderChoices();
}

function renderChoices() {
  const pending = game.state.pendingChoices ?? [];
  refs.choiceSection.classList.toggle("hidden", pending.length === 0);
  refs.choiceOptions.replaceChildren();
  const choice = pending[0];
  if (choice) {
    refs.choiceOptions.append(
      el(
        "p",
        "choice-source",
        choice.kind === "toy"
          ? `${choice.sourceNameZh} 提供一个 Toy 选择`
          : `${choice.sourceNameZh} 提供上一对手的免费宠物`
      )
    );
    for (const option of choice.options) {
      refs.choiceOptions.append(
        button(
          `${option.nameZh}${option.name !== option.nameZh ? ` · ${option.name}` : ""}`,
          "button secondary choice-button",
          async () => {
            await performAction(
              { type: "choose", option: option.id },
              "选择已生效。"
            );
          }
        )
      );
    }
  }
  const blocked = pending.length > 0;
  if (blocked) {
    refs.endTurn.disabled = true;
    refs.endTurnTop.disabled = true;
  }

  const toy = game.state.activeToy;
  refs.activeToy.classList.toggle("hidden", !toy);
  refs.activeToy.textContent = toy
    ? `当前 Toy：${toy.nameZh} · Lv.${toy.level} · 剩余 ${toy.remainingTurns} 回合`
    : "";
}

function renderPackSelection() {
  if (!game) return;
  refs.packLabel.textContent = `${game.pack.name} · SAP Normal`;
  const selected = refs.packSelect.value;
  refs.packSelect.replaceChildren();
  for (const pack of game.availablePacks ?? []) {
    const option = el("option", "", `${pack.name}${pack.available ? "" : "（开发中）"}`);
    option.value = pack.id;
    option.disabled = !pack.available || !pack.implemented;
    option.selected = pack.id === (selected || game.pack.id);
    refs.packSelect.append(option);
  }
  if (!refs.packSelect.value) refs.packSelect.value = game.pack.id;
}

function renderStats() {
  refs.stats.replaceChildren();
  const chips = [
    { label: "回合", value: String(game.state.turn), icon: "clock" },
    {
      label: "胜场",
      value: `${game.state.wins}/10`,
      kind: "wins",
      icon: "trophy",
      pips: [game.state.wins, 10]
    },
    {
      label: "生命",
      value: `${game.state.lives}/5`,
      kind: "lives",
      icon: "health",
      pips: [game.state.lives, 5]
    },
    { label: "商店", value: `${game.state.shopTier} 档`, icon: "layers" }
  ];
  if (game.state.lastBattleOutcome) {
    chips.push({
      label: "上场",
      value: outcomeLabel(game.state.lastBattleOutcome),
      kind: `outcome ${game.state.lastBattleOutcome}`,
      icon: "star"
    });
  }
  if (game.state.phase === "gameOver") {
    chips.push({
      label: "GAME OVER",
      value: game.state.wins >= 10 ? "胜利" : "结束",
      kind: "over",
      icon: "flag"
    });
  }
  for (const chip of chips) {
    const card = el("div", `stat ${chip.kind ?? ""}`.trim());
    const body = el("div", "stat-body");
    body.append(el("b", "", chip.value), el("span", "", chip.label));
    if (chip.pips) {
      const pips = el("div", "pips");
      pips.setAttribute("aria-hidden", "true");
      for (let index = 0; index < chip.pips[1]; index++) {
        const on = index < chip.pips[0];
        pips.append(
          chip.kind === "lives"
            ? icon("health", `icon pip${on ? " on" : ""}`)
            : el("i", on ? "pip on" : "pip")
        );
      }
      body.append(pips);
    }
    card.append(icon(chip.icon, "icon stat-icon"), body);
    refs.stats.append(card);
  }
}

function renderTeam() {
  refs.teamGrid.replaceChildren();
  const bySlot = new Map(game.state.team.map((pet) => [pet.index, pet]));
  for (let index = 1; index <= game.state.maxTeamSize; index++) {
    const pet = bySlot.get(index);
    if (!pet) {
      const empty = el("div", "pet-card empty");
      empty.append(el("b", "", `${index}`), el("span", "", "空槽位"));
      refs.teamGrid.append(empty);
      continue;
    }
    refs.teamGrid.append(renderPetCard(pet));
  }

  renderLevelUpSummary();

  if (pendingPurchase) {
    refs.selectionHint.textContent = "请选择一只同名队伍宠物作为合并目标。";
  } else if (pendingMergeSource) {
    refs.selectionHint.textContent =
      "请选择另一只同名宠物，将当前宠物合并到它身上。";
  } else if (selectedUid) {
    const selected = game.state.team.find((pet) => pet.uid === selectedUid);
    refs.selectionHint.textContent = selected
      ? `已选中 ${selected.nameZh}（${selected.name}），可对它使用单体食物，或点击其他宠物改选。`
      : "";
  } else {
    refs.selectionHint.textContent =
      "单体食物和队伍内合并需要先点击宠物选择目标。";
  }
}

function renderLevelUpSummary() {
  refs.levelUpSummary.replaceChildren();
  const records = game.state.levelUps ?? [];
  refs.levelUpSummary.classList.toggle("hidden", records.length === 0);
  if (records.length === 0) return;

  refs.levelUpSummary.append(el("strong", "level-up-summary-title", "本回合升级"));
  const list = el("div", "level-up-summary-list");
  for (const record of records) {
    const rewardGroups = record.rewardGroups ?? [];
    const reward =
      rewardGroups.length > 1
        ? `${rewardGroups.length} 组升级候选，每组二选一`
        : rewardGroups[0]
          ? `${rewardGroups[0].tier} 阶升级候选，二选一`
          : record.rewardSuppressed
            ? "两只 2 级合并满级，本次不提供候选"
            : "本次没有升级候选";
    const levelUps =
      (record.levelUps ?? 1) > 1 ? ` · 连续升 ${record.levelUps} 级` : "";
    list.append(
      el(
        "div",
        "level-up-summary-item",
        `${record.nameZh} Lv.${record.fromLevel} → Lv.${record.toLevel} · ` +
          `攻 ${signed(record.attackGained)} / 命 ${signed(record.healthGained)}` +
          `${levelUps} · ${reward}`
      )
    );
  }
  refs.levelUpSummary.append(list);
}

function renderPetCard(pet) {
  const source = pendingMergeSource
    ? game.state.team.find((entry) => entry.uid === pendingMergeSource)
    : null;
  const validMergeTarget =
    pendingMergeSource &&
    source &&
    source.uid !== pet.uid &&
    source.templateId === pet.templateId;
  const card = el(
    "article",
    [
      "pet-card",
      tierClass(pet.tier),
      selectedUid === pet.uid ? "selected" : "",
      validMergeTarget ? "merge-target" : ""
    ]
      .filter(Boolean)
      .join(" ")
  );
  card.dataset.uid = pet.uid;
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.setAttribute("aria-pressed", String(selectedUid === pet.uid));
  card.setAttribute("aria-label", `选择 ${pet.nameZh}`);
  card.addEventListener("click", () => handleTeamClick(pet));
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleTeamClick(pet);
    }
  });

  const head = el("header", "card-head");
  head.append(el("span", "slot-badge", `${pet.index}`));
  const heading = el("div", "pet-heading");
  heading.append(
    el("h3", "pet-title", pet.nameZh),
    el("span", "pet-name-en", pet.name)
  );
  head.append(heading);
  card.append(head);

  const meta = el("div", "pet-meta");
  meta.append(
    tierPill(pet.tier)
  );
  if (!pet.levelXpRequired) meta.append(el("span", "pill", "Lv.3 · 已满级"));
  for (const perk of pet.perks) {
    const term = perkTerm(perk, "pill perk");
    if (term) meta.append(term);
  }
  if (pet.ailment === "weak") {
    const weak = el("span", "pill ailment", "Weak");
    weak.title = "Weak：每次受到伤害时额外承受 3 点伤害。";
    meta.append(weak);
  }
  if (pet.copiedAbilityName) {
    meta.append(el("span", "pill copy", `复制：${pet.copiedAbilityName}`));
  }
  card.append(meta);

  card.append(
    statPair(
      pet.attack,
      pet.health,
      pet.battleAttackBonus,
      pet.battleHealthBonus
    )
  );
  if (pet.levelXpRequired) card.append(renderXpProgress(pet));
  card.append(renderAbilityText(pet.ability));

  const actions = el("div", "card-actions");
  actions.append(
    button(
      "",
      "mini-button icon-only",
      () => performAction({ type: "move", uid: pet.uid, targetSlot: pet.index - 1 }),
      {
        disabled: pet.index <= 1,
        title: "向前移动",
        ariaLabel: "向前移动",
        icon: "left"
      }
    ),
    button(
      "",
      "mini-button icon-only",
      () => performAction({ type: "move", uid: pet.uid, targetSlot: pet.index + 1 }),
      {
        disabled: pet.index >= game.state.teamSize,
        title: "向后移动",
        ariaLabel: "向后移动",
        icon: "right"
      }
    )
  );
  const hasMergePartner = game.state.team.some(
    (entry) => entry.uid !== pet.uid && entry.templateId === pet.templateId
  );
  if (hasMergePartner) {
    actions.append(button("合并", "mini-button", () => beginMerge(pet)));
  }
  actions.append(
    button(
      `出售 +${pet.sellValue}`,
      "mini-button danger",
      () => performAction({ type: "sell", uid: pet.uid }, "宠物已出售。")
    )
  );
  card.append(actions);
  return card;
}

function renderXpProgress(pet) {
  const required = pet.levelXpRequired;
  const row = el("div", "xp-row");
  const track = el("div", "xp-track");
  track.setAttribute("role", "progressbar");
  track.setAttribute("aria-label", `${pet.nameZh} 升级进度`);
  track.setAttribute("aria-valuemin", "0");
  track.setAttribute("aria-valuemax", String(required));
  track.setAttribute("aria-valuenow", String(pet.levelXp));
  const fill = el("span", "xp-fill");
  fill.style.width = `${Math.min(100, (pet.levelXp / required) * 100)}%`;
  track.append(fill);
  row.append(
    el("span", "xp-level", `Lv.${pet.level}`),
    track,
    el("span", "xp-count", `${pet.levelXp}/${required}`)
  );
  return row;
}

function renderFinalPetCard(pet) {
  const card = el(
    "article",
    `pet-card final-pet-card ${tierClass(pet.tier)}`
  );
  card.setAttribute("aria-label", `最终阵容第 ${pet.index} 格 ${pet.nameZh}`);
  const head = el("header", "card-head");
  head.append(el("span", "slot-badge", `${pet.index}`));
  const heading = el("div", "pet-heading");
  heading.append(
    el("h3", "pet-title", pet.nameZh),
    el("span", "pet-name-en", pet.name)
  );
  head.append(heading);
  card.append(head);

  const meta = el("div", "pet-meta");
  meta.append(
    tierPill(pet.tier)
  );
  if (!pet.levelXpRequired) meta.append(el("span", "pill", "Lv.3 · 已满级"));
  for (const perk of pet.perks) {
    const term = perkTerm(perk, "pill perk");
    if (term) meta.append(term);
  }
  if (pet.copiedAbilityName) {
    meta.append(el("span", "pill copy", `复制：${pet.copiedAbilityName}`));
  }
  card.append(meta);

  card.append(
    statPair(
      pet.attack,
      pet.health,
      pet.battleAttackBonus,
      pet.battleHealthBonus
    )
  );
  if (pet.levelXpRequired) card.append(renderXpProgress(pet));
  card.append(
    renderAbilityText(pet.ability, "p", "ability final-pet-ability")
  );
  const footer = el("div", "final-pet-footer");
  footer.append(el("span", "pill", `出售 +${pet.sellValue} 金`));
  card.append(footer);
  return card;
}

function handleTeamClick(pet) {
  if (pendingPurchase) {
    if (!pendingPurchase.duplicates.includes(pet.uid)) {
      showNotice("这只宠物不是该商品的同名合并目标。", "error");
      return;
    }
    const action = {
      type: "buyPet",
      targetUid: pet.uid,
      ...(pendingPurchase.slot !== undefined
        ? { slot: pendingPurchase.slot }
        : {}),
      ...(pendingPurchase.rewardIndex !== undefined
        ? { rewardIndex: pendingPurchase.rewardIndex }
        : {})
    };
    performAction(action, `已购买并合并到 ${pet.nameZh}。`);
    return;
  }
  if (pendingMergeSource) {
    if (pendingMergeSource === pet.uid) {
      showNotice("不能与自身合并。", "error");
      return;
    }
    const source = game.state.team.find(
      (entry) => entry.uid === pendingMergeSource
    );
    if (!source || source.templateId !== pet.templateId) {
      showNotice("请选择另一只同名宠物。", "error");
      return;
    }
    performAction(
      {
        type: "merge",
        sourceUid: pendingMergeSource,
        targetUid: pet.uid
      },
      `已合并到 ${pet.nameZh}。`
    );
    return;
  }
  selectedUid = selectedUid === pet.uid ? null : pet.uid;
  renderTeam();
}

function beginMerge(pet) {
  pendingPurchase = null;
  pendingMergeSource = pet.uid;
  selectedUid = null;
  renderTeam();
  showNotice("请选择另一只同名宠物作为合并目标。");
}

function renderShop() {
  refs.petShop.replaceChildren();
  refs.foodShop.replaceChildren();
  refs.shopGoldValue.textContent = String(game.state.gold);
  refs.shopGold.classList.toggle("low", game.state.gold < 3);
  const petBySlot = new Map(game.state.pets.map((offer) => [offer.slot, offer]));
  for (let slot = 0; slot < game.state.petSlotCount; slot++) {
    const offer = petBySlot.get(slot);
    refs.petShop.append(
      offer ? renderPetOffer(offer) : renderEmptyShopCard("宠物槽位")
    );
  }

  const foodBySlot = new Map(game.state.foods.map((offer) => [offer.slot, offer]));
  for (let slot = 0; slot < game.state.foodSlotCount; slot++) {
    const offer = foodBySlot.get(slot);
    refs.foodShop.append(
      offer
        ? renderFoodOffer(offer)
        : renderEmptyShopCard(
            slot >= game.state.ordinaryFoodSlotCount
              ? "生成食物槽位"
              : "普通食物槽位"
          )
    );
  }

  const buff = game.state.shopPetBuff;
  refs.shopCapacity.textContent = [
    `当前宠物槽 ${game.state.petSlotCount} / 上限 5`,
    buff.attack || buff.health
      ? `商店宠物永久加成 +${buff.attack}/+${buff.health}`
      : ""
  ]
    .filter(Boolean)
    .join(" · ");

  renderRewards();
}

function renderEmptyShopCard(label) {
  const card = el("div", "shop-card empty");
  card.append(el("span", "", label));
  return card;
}

function renderPetOffer(offer) {
  const card = el(
    "article",
    `shop-card ${tierClass(offer.tier)}${offer.frozen ? " frozen" : ""}`
  );
  const header = el("div", "shop-card-header");
  const title = el("div");
  title.append(el("h4", "", offer.nameZh));
  title.append(el("span", "pet-name-en", offer.name));
  header.append(title, priceChip(offer.cost));
  card.append(header);

  const meta = el("div", "pet-meta");
  meta.append(
    tierPill(offer.tier)
  );
  if (offer.frozen) meta.append(statusPill("frozen", "已冻结", "snow"));
  card.append(meta);

  card.append(statPair(offer.attack, offer.health, 0, 0, true));
  card.append(renderAbilityText(offer.ability));

  const actions = el("div", "card-actions");
  const cannotFit =
    game.state.teamSize >= game.state.maxTeamSize &&
    offer.duplicateUids.length === 0;
  actions.append(
    button(
      offer.duplicateUids.length ? `购买并合并` : "购买",
      "mini-button",
      () => buyPetOffer(offer),
      {
        disabled:
          game.state.phase === "gameOver" ||
          game.state.gold < offer.cost ||
          cannotFit
      }
    ),
    button(
      offer.frozen ? "解冻" : "冻结",
      "mini-button",
      () =>
        performAction(
          { type: "freeze", kind: "pet", slot: offer.slot },
          offer.frozen ? "已解冻宠物。" : "已冻结宠物。"
        )
    )
  );
  card.append(actions);
  return card;
}

function buyPetOffer(offer) {
  if (offer.duplicateUids.length > 1) {
    pendingPurchase = {
      slot: offer.slot,
      duplicates: offer.duplicateUids
    };
    selectedUid = null;
    pendingMergeSource = null;
    renderTeam();
    showNotice("有多只同名宠物，请点击要合并到的队伍宠物。");
    return;
  }
  performAction(
    {
      type: "buyPet",
      slot: offer.slot,
      ...(offer.duplicateUids.length === 1
        ? { targetUid: offer.duplicateUids[0] }
        : {})
    },
    offer.duplicateUids.length ? "宠物已购买并合并。" : "宠物已购买。"
  );
}

function renderFoodOffer(offer) {
  const card = el(
    "article",
    `shop-card food${
      offer.tier !== null ? ` ${tierClass(offer.tier)}` : ""
    }${offer.frozen ? " frozen" : ""}`
  );
  const header = el("div", "shop-card-header");
  const title = el("div");
  title.append(el("h4", "", offer.nameZh));
  title.append(el("span", "pet-name-en", offer.name));
  header.append(title, priceChip(offer.cost));
  card.append(header);
  const meta = el("div", "pet-meta");
  if (offer.tier !== null) {
    meta.append(
      tierPill(offer.tier)
    );
  }
  if (offer.generated) meta.append(statusPill("", "生成食物", "sparkle"));
  if (offer.frozen) meta.append(statusPill("frozen", "已冻结", "snow"));
  meta.append(
    el(
      "span",
      "pill",
      offer.targetMode === "single"
        ? "单体目标"
        : offer.targetMode === "random"
          ? "随机目标"
          : "无需目标"
    )
  );
  card.append(meta);
  card.append(renderAbilityText(offer.text));

  const actions = el("div", "card-actions");
  actions.append(
    button(
      offer.targetMode === "single" ? "喂给已选宠物" : "购买并使用",
      "mini-button",
      () => buyFoodOffer(offer),
      {
        disabled:
          game.state.phase === "gameOver" ||
          game.state.gold < offer.cost ||
          game.state.teamSize === 0
      }
    ),
    button(
      offer.frozen ? "解冻" : "冻结",
      "mini-button",
      () =>
        performAction(
          { type: "freeze", kind: "food", slot: offer.slot },
          offer.frozen ? "已解冻食物。" : "已冻结食物。"
        )
    )
  );
  card.append(actions);
  return card;
}

function buyFoodOffer(offer) {
  if (offer.targetMode === "single" && !selectedUid) {
    showNotice("请先点击队伍中的一个宠物，再购买该食物。", "error");
    return;
  }
  performAction(
    {
      type: "buyFood",
      slot: offer.slot,
      ...(offer.targetMode === "single" ? { targetUid: selectedUid } : {})
    },
    `${offer.nameZh} 已使用。`
  );
}

function renderRewards() {
  refs.rewardShop.replaceChildren();
  refs.rewardSection.classList.toggle("hidden", game.state.rewards.length === 0);
  for (const group of game.state.rewards) {
    const wrapper = el("div", "reward-group");
    const groupHeader = el("div", "reward-group-header");
    const source = group.source
      ? `${group.source.nameZh} Lv.${group.source.fromLevel} → Lv.${group.source.toLevel}`
      : "升级候选";
    groupHeader.append(
      el("strong", "", source),
      el("span", "", `${group.rewardTier} 阶 · 二选一`)
    );
    wrapper.append(groupHeader);
    const pair = el("div", "reward-pair");
    for (const offer of group.offers) {
      const card = el("article", `shop-card ${tierClass(offer.tier)}`);
      const header = el("div", "shop-card-header");
      const title = el("div");
      title.append(el("h4", "", offer.nameZh));
      title.append(el("span", "pet-name-en", offer.name));
      header.append(title, priceChip(offer.cost));
      card.append(header);
      const meta = el("div", "pet-meta");
      meta.append(
        tierPill(offer.tier)
      );
      card.append(meta);
      card.append(statPair(offer.attack, offer.health, 0, 0, true));
      card.append(renderAbilityText(offer.ability));
      const actions = el("div", "card-actions");
      const cannotFit =
        game.state.teamSize >= game.state.maxTeamSize &&
        offer.duplicateUids.length === 0;
      actions.append(
        button("选择奖励", "mini-button", () => buyReward(offer), {
          disabled:
            game.state.phase === "gameOver" ||
            game.state.gold < offer.cost ||
            cannotFit
        })
      );
      card.append(actions);
      pair.append(card);
    }
    wrapper.append(pair);
    refs.rewardShop.append(wrapper);
  }
}

function buyReward(offer) {
  if (offer.duplicateUids.length > 1) {
    pendingPurchase = {
      rewardIndex: offer.rewardIndex,
      duplicates: offer.duplicateUids
    };
    selectedUid = null;
    renderTeam();
    showNotice("有多只同名宠物，请点击要合并到的队伍宠物。");
    return;
  }
  performAction(
    {
      type: "buyPet",
      rewardIndex: offer.rewardIndex,
      ...(offer.duplicateUids.length === 1
        ? { targetUid: offer.duplicateUids[0] }
        : {})
    },
    "升级奖励已选择。"
  );
}

function renderLog() {
  refs.recentLog.replaceChildren();
  const lines = game.state.recentLog.slice(-30);
  for (const line of lines) {
    refs.recentLog.append(renderAbilityText(line, "li", ""));
  }
  if (lines.length === 0) refs.recentLog.append(el("li", "muted", "暂无日志"));
}

function openPlainBattleLog(lines) {
  clearTimeout(battleTimer);
  battlePlayback = null;
  refs.playerBattleTeam.replaceChildren();
  refs.enemyBattleTeam.replaceChildren();
  refs.battleResult.className = "battle-result";
  refs.battleResult.textContent = "暂无结构化战斗回放";
  refs.battleTitle.textContent = "战斗报告";
  refs.battleLog.replaceChildren();
  const items = lines.length
    ? lines
    : game?.state.recentLog.filter((line) => line.includes("战斗")) ?? [];
  for (const line of items) {
    refs.battleLog.append(renderAbilityText(line, "li", ""));
  }
  if (items.length === 0) {
    refs.battleLog.append(el("li", "muted", "暂无战斗记录"));
  }
  if (!refs.battleDialog.open) refs.battleDialog.showModal();
}

function outcomeLabel(outcome) {
  return outcome === "win" ? "胜利" : outcome === "loss" ? "失败" : "平局";
}

function createBattlePetCard(pet, side, position = null) {
  const card = el("article", `battle-pet ${tierClass(pet.tier)}`);
  card.dataset.uid = pet.uid;
  card.dataset.nameZh = pet.nameZh;
  if (position !== null) card.dataset.position = String(position);
  const head = el("header", "battle-pet-head");
  if (position !== null) {
    head.append(el("span", "battle-slot", String(position)));
  }
  head.append(el("h4", "", pet.nameZh));
  const meta = el(
    "span",
    "battle-pet-en",
    `${pet.name} · ${pet.tier} 阶 · Lv.${pet.level}`
  );
  const stats = statPair(pet.attack, pet.health, 0, 0, true);
  const ability = renderAbilityText(
    pet.ability || "无技能",
    "div",
    "battle-pet-ability"
  );
  ability.title = pet.ability || "无技能";
  const perks = el("div", "battle-perks");
  for (const perk of pet.perks ?? []) {
    const term = perkTerm(perk, "battle-perk-term");
    if (term) perks.append(term);
  }
  if (pet.ailment === "weak") {
    const weak = el("span", "battle-perk-term ailment", "Weak");
    weak.title = "Weak：每次受到伤害时额外承受 3 点伤害。";
    perks.append(weak);
  }
  card.append(head, meta, stats, ability, perks);
  card.dataset.side = side;
  battleCards.set(pet.uid, card);
  battleStats.set(pet.uid, {
    attack: pet.attack,
    health: pet.health,
    alive: true
  });
  return card;
}

function fillBattleTeam(container, team, side) {
  container.replaceChildren();
  team.forEach((pet, index) =>
    container.append(createBattlePetCard(pet, side, index + 1))
  );
  for (let index = team.length; index < 5; index++) {
    container.append(el("div", "battle-pet empty", "空"));
  }
  updateBattleSlotBadges(container);
}

function updateBattleSlotBadges(container) {
  let position = 1;
  for (const card of container.children) {
    if (card.classList.contains("empty")) continue;
    card.dataset.position = String(position);
    const badge = card.querySelector(".battle-slot");
    if (badge) badge.textContent = String(position);
    position++;
  }
}

function normalizeBattleBoard(container) {
  const active = [...container.children].filter(
    (card) => !card.classList.contains("empty")
  );
  container.replaceChildren(...active);
  for (let index = active.length; index < 5; index++) {
    container.append(el("div", "battle-pet empty", "空"));
  }
  updateBattleSlotBadges(container);
}

function settleBattleBoard(container, state, side) {
  if (!state?.units?.length) {
    normalizeBattleBoard(container);
    return;
  }
  const active = state.units
    .filter((unit) => unit.side === side && unit.status === "active")
    .sort((a, b) => a.position - b.position)
    .map((unit) => battleCards.get(unit.uid))
    .filter(Boolean);
  if (active.length === 0 && container.children.length === 0) return;
  container.replaceChildren(...active);
  normalizeBattleBoard(container);
}

function opponentLabel(replay) {
  return replay.opponentKind === "snapshot" ? "玩家幽灵" : "系统 Ghost";
}

function resetBattleTheater(replay) {
  clearTimeout(battleTimer);
  attackVisualToken++;
  battleCards.clear();
  battleStats.clear();
  refs.battleResult.className = "battle-result";
  const opponent = opponentLabel(replay);
  refs.battleResult.textContent =
    game?.state.phase === "gameOver"
      ? `第 ${replay.turn} 回合 · ${opponent} · 本局最终战斗`
      : `第 ${replay.turn} 回合 · ${opponent} · 准备战斗`;
  refs.battleTitle.textContent =
    game?.state.phase === "gameOver"
      ? `第 ${replay.turn} 回合 · ${opponent} · 最终战斗`
      : `第 ${replay.turn} 回合 · ${opponent} 战斗回放`;
  fillBattleTeam(refs.enemyBattleTeam, replay.enemyTeam, "enemy");
  fillBattleTeam(refs.playerBattleTeam, replay.playerTeam, "player");
  refs.attackEffect.textContent = "";
  refs.battleLog.replaceChildren();
  refs.battleFeed.textContent =
    `对手来源：${opponent}。战斗开始：观察双方出手顺序与目标。`;
  refs.battleProgress.max = Math.max(1, replay.events.length);
  refs.battleProgress.value = 0;
  refs.battleStep.textContent = `0 / ${replay.events.length}`;
  refs.battlePlay.textContent = "暂停";
  refs.battlePlay.disabled = replay.events.length === 0;
  refs.battleLine.classList.remove("active");
  refs.battleLine.removeAttribute("x1");
  refs.battleLine.removeAttribute("y1");
  refs.battleLine.removeAttribute("x2");
  refs.battleLine.removeAttribute("y2");
}

function clearAttackVisuals() {
  refs.battleLine.classList.remove("active");
  refs.battleDialog.querySelectorAll(".battle-pet.attacking, .battle-pet.targeted")
    .forEach((card) => card.classList.remove("attacking", "targeted"));
  refs.battleDialog.querySelector(".battle-arena")?.classList.remove("striking");
}

function updateBattleCard(uid) {
  const values = battleStats.get(uid);
  const card = battleCards.get(uid);
  if (!values || !card) return;
  card.querySelector(".stat-value.attack").textContent = String(
    values.attack
  );
  card.querySelector(".stat-value.health").textContent = String(
    Math.max(0, values.health)
  );
}

function floatText(uid, text, kind) {
  const card = battleCards.get(uid);
  if (!card) return;
  const floating = el("span", `float-text ${kind}`, text);
  card.append(floating);
  setTimeout(() => floating.remove(), 700);
}

function flashClass(uid, className, duration = 260) {
  const card = battleCards.get(uid);
  if (!card) return;
  card.classList.add(className);
  setTimeout(() => card.classList.remove(className), duration);
}

function edgePoint(fromX, fromY, toX, toY, rect, inset) {
  const dx = toX - fromX;
  const dy = toY - fromY;
  let t = 1;
  if (dx > 0) t = Math.min(t, (rect.right - inset - fromX) / dx);
  else if (dx < 0) t = Math.min(t, (rect.left + inset - fromX) / dx);
  if (dy > 0) t = Math.min(t, (rect.bottom - inset - fromY) / dy);
  else if (dy < 0) t = Math.min(t, (rect.top + inset - fromY) / dy);
  t = Math.max(0, Math.min(1, t));
  return [fromX + dx * t, fromY + dy * t];
}

function drawAttackArrow(actorUid, targetUid) {
  const actor = battleCards.get(actorUid);
  const target = battleCards.get(targetUid);
  const arena = refs.battleDialog.querySelector(".battle-arena");
  if (!actor || !target || !arena) return;
  clearAttackVisuals();
  const token = ++attackVisualToken;
  const arenaRect = arena.getBoundingClientRect();
  const relative = (rect) => ({
    left: rect.left - arenaRect.left,
    right: rect.right - arenaRect.left,
    top: rect.top - arenaRect.top,
    bottom: rect.bottom - arenaRect.top
  });
  const actorRect = relative(actor.getBoundingClientRect());
  const targetRect = relative(target.getBoundingClientRect());
  const actorX = (actorRect.left + actorRect.right) / 2;
  const actorY = (actorRect.top + actorRect.bottom) / 2;
  const targetX = (targetRect.left + targetRect.right) / 2;
  const targetY = (targetRect.top + targetRect.bottom) / 2;
  const [startX, startY] = edgePoint(
    actorX,
    actorY,
    targetX,
    targetY,
    actorRect,
    3
  );
  const [endX, endY] = edgePoint(
    targetX,
    targetY,
    actorX,
    actorY,
    targetRect,
    8
  );
  refs.battleLines.setAttribute(
    "viewBox",
    `0 0 ${Math.max(1, arenaRect.width)} ${Math.max(1, arenaRect.height)}`
  );
  refs.battleLine.setAttribute("x1", String(startX));
  refs.battleLine.setAttribute("y1", String(startY));
  refs.battleLine.setAttribute("x2", String(endX));
  refs.battleLine.setAttribute("y2", String(endY));
  refs.battleLine.classList.remove("active");
  void refs.battleLine.getBoundingClientRect();
  refs.battleLine.classList.add("active");
  arena.classList.add("striking");
  actor.classList.add("attacking");
  target.classList.add("targeted");
  setTimeout(() => {
    if (token !== attackVisualToken) return;
    refs.battleLine.classList.remove("active");
    arena.classList.remove("striking");
    actor.classList.remove("attacking");
    target.classList.remove("targeted");
  }, 1150);
}

function formatBattleUnit(unit) {
  const perkNames = (unit.perks ?? []).map(
    (perk) => perk.nameZh ?? perk
  );
  const perks = perkNames.length ? ` [${perkNames.join(",")}]` : "";
  return `${unit.position}.${unit.nameZh} L${unit.level} ${unit.attack}/${unit.health}${perks}`;
}

function formatBattleState(state) {
  if (!state?.units?.length) return "旧回放没有逐事件状态快照";
  const units = [...state.units].sort(
    (a, b) => a.position - b.position
  );
  const player = units
    .filter((unit) => unit.side === "player" && unit.status === "active")
    .map(formatBattleUnit);
  const enemy = units
    .filter((unit) => unit.side === "enemy" && unit.status === "active")
    .map(formatBattleUnit);
  const fainted = units
    .filter((unit) => unit.status === "fainted")
    .map((unit) => `${unit.side === "player" ? "我方" : "敌方"} ${unit.nameZh}`);
  const swallowed = units
    .filter((unit) => unit.status === "swallowed")
    .map((unit) => `${unit.nameZh} 被吞`);
  return [
    `你：${player.join("；") || "无"}`,
    `敌：${enemy.join("；") || "无"}`,
    fainted.length ? `倒下：${fainted.join("、")}` : "",
    swallowed.length ? `吞下：${swallowed.join("、")}` : ""
  ]
    .filter(Boolean)
    .join(" ｜ ");
}

function appendBattleFeed(message, state) {
  const item = renderAbilityText(message, "div", "");
  refs.battleFeed.append(item);
  while (refs.battleFeed.children.length > 3) {
    refs.battleFeed.firstElementChild.remove();
  }
  const logItem = el("li");
  logItem.append(renderAbilityText(message, "div", ""));
  logItem.append(el("div", "log-state", formatBattleState(state)));
  refs.battleLog.append(logItem);
  refs.battleLog.scrollTop = refs.battleLog.scrollHeight;
}

function applyBattleEvent(event) {
  if (event.type === "attack" && event.actorUid) {
    const targetUid = event.targetUids[0];
    const actorCard = battleCards.get(event.actorUid);
    const targetCard = battleCards.get(targetUid);
    if (targetUid) {
      drawAttackArrow(event.actorUid, targetUid);
    } else {
      clearAttackVisuals();
      flashClass(event.actorUid, "attacking", 300);
    }
    refs.attackEffect.textContent =
      `${actorCard?.dataset.nameZh ?? "宠物"} → ${targetCard?.dataset.nameZh ?? "目标"} · ${event.values?.attack ?? ""} 伤害`;
    refs.attackEffect.classList.remove("striking");
    void refs.attackEffect.offsetWidth;
    refs.attackEffect.classList.add("striking");
  }

  if (event.type === "damage") {
    const targetUid = event.targetUids[0];
    const damage = Number(event.values?.damage ?? 0);
    const health = Number(event.values?.health ?? 0);
    const sourceCard = event.actorUid
      ? battleCards.get(event.actorUid)
      : null;
    const targetCard = battleCards.get(targetUid);
    if (event.actorUid && targetUid) {
      drawAttackArrow(event.actorUid, targetUid);
      refs.attackEffect.textContent =
        `${sourceCard?.dataset.nameZh ?? "效果"} → ${targetCard?.dataset.nameZh ?? "目标"} · ${damage} 伤害`;
    }
    const stats = battleStats.get(targetUid);
    if (stats) {
      stats.health = health;
      updateBattleCard(targetUid);
    }
    flashClass(targetUid, "hit", 250);
    floatText(targetUid, `-${damage}`, "damage");
  }

  if (event.type === "buff") {
    const targetUid = event.targetUids[0];
    const gainedAttack = Number(event.values?.attack ?? 0);
    const gainedHealth = Number(event.values?.health ?? 0);
    const stats = battleStats.get(targetUid);
    if (stats) {
      stats.attack += gainedAttack;
      stats.health += gainedHealth;
      updateBattleCard(targetUid);
    }
    flashClass(targetUid, "buffed", 380);
    const gain =
      gainedAttack && gainedHealth
        ? `+${gainedAttack}/+${gainedHealth}`
        : gainedAttack
          ? `+${gainedAttack} 攻`
          : gainedHealth
            ? `+${gainedHealth} 命`
            : "";
    if (gain) floatText(targetUid, gain, "buff");
  }

  if (event.type === "faint") {
    const uid = event.actorUid;
    const stats = battleStats.get(uid);
    const card = battleCards.get(uid);
    if (stats) {
      stats.health = 0;
      stats.alive = false;
      updateBattleCard(uid);
    }
    if (card) card.remove();
    battleCards.delete(uid);
    battleStats.delete(uid);
    const side =
      event.side ??
      (uid?.startsWith("enemy:") ? "enemy" : "player");
    const container =
      side === "enemy" ? refs.enemyBattleTeam : refs.playerBattleTeam;
    settleBattleBoard(container, event.state, side);
  }

  if (event.type === "summon" && event.summoned) {
    const side =
      event.side ?? (event.summoned.uid.startsWith("enemy:") ? "enemy" : "player");
    const container =
      side === "enemy" ? refs.enemyBattleTeam : refs.playerBattleTeam;
    const statePosition = event.state?.units?.find(
      (unit) =>
        unit.uid === event.summoned.uid &&
        unit.side === side &&
        unit.status === "active"
    )?.position;
    const position = Number(
      event.values?.position ??
        (statePosition !== undefined ? statePosition - 1 : 0)
    );
    const card = createBattlePetCard(event.summoned, side, position + 1);
    card.classList.add("summoned");
    const anchor = container.children[position] ?? null;
    container.insertBefore(card, anchor);
    settleBattleBoard(container, event.state, side);
  }

  if (event.type === "battleEnd") {
    const outcome =
      battlePlayback?.replay.outcome ??
      game?.state.lastBattleOutcome ??
      "draw";
    refs.battleResult.className = `battle-result ${outcome}`;
    const survivors =
      event.values?.playerSurvivors !== undefined
        ? ` · 你方存活 ${event.values.playerSurvivors}，对手存活 ${event.values.enemySurvivors}`
        : "";
    refs.battleResult.textContent =
      `${outcomeLabel(outcome)}${survivors}`;
    refs.battlePlay.textContent = "已结束";
    refs.battlePlay.disabled = true;
    if (game?.state.phase === "gameOver") {
      refs.battleResult.textContent += " · 本局结束";
      scheduleGameOver(1300);
    }
  }

  if (event.type !== "attack") {
    refs.attackEffect.textContent =
      event.type === "faint" ? "倒下" : event.type === "summon" ? "召唤" : "";
  }
  appendBattleFeed(event.message, event.state);
}

function scheduleNextBattleEvent(delay) {
  clearTimeout(battleTimer);
  if (!battlePlayback || battlePlayback.paused) return;
  if (battlePlayback.index >= battlePlayback.replay.events.length) return;
  battleTimer = setTimeout(() => {
    if (!battlePlayback || battlePlayback.paused) return;
    const event = battlePlayback.replay.events[battlePlayback.index];
    applyBattleEvent(event);
    battlePlayback.index++;
    refs.battleProgress.value = battlePlayback.index;
    refs.battleStep.textContent =
      `${battlePlayback.index} / ${battlePlayback.replay.events.length}`;
    scheduleNextBattleEvent(battlePlayback.speed);
  }, delay);
}

function openBattleTheater(replay, autoplay = true) {
  if (!replay) {
    openPlainBattleLog(lastBattleLog);
    return;
  }
  if (refs.battleDialog.open) refs.battleDialog.close();
  resetBattleTheater(replay);
  battlePlayback = {
    replay,
    index: 0,
    paused: !autoplay,
    speed: Number(refs.battleSpeed.value)
  };
  refs.battlePlay.textContent = autoplay ? "暂停" : "播放";
  refs.battleDialog.showModal();
  if (autoplay) scheduleNextBattleEvent(380);
}

refs.rollButton.addEventListener("click", async () => {
  await performAction({ type: "roll" }, "商店已刷新，消耗 1 金。");
});

async function endTurnFromUi() {
  const data = await performAction({ type: "end" }, "回合已结算。");
  if (data) {
    lastBattleLog = data.addedLog ?? [];
    openBattleTheater(data.view.state.lastBattleReplay);
  }
}

refs.endTurn.addEventListener("click", endTurnFromUi);
refs.endTurnTop.addEventListener("click", endTurnFromUi);

refs.newRunButton.addEventListener("click", () => {
  if (refs.gameOverDialog.open) refs.gameOverDialog.close();
  refs.seedInput.value = "";
  renderPackSelection();
  refs.newRunDialog.showModal();
  refs.seedInput.focus();
});

refs.confirmNewRun.addEventListener("click", async () => {
  const seed = refs.seedInput.value.trim();
  refs.newRunDialog.close();
  setBusy(true);
  try {
    const packId = refs.packSelect.value || game?.pack.id;
    const data = await api("/api/new", {
      method: "POST",
      body: JSON.stringify({ ...(seed ? { seed } : {}), packId })
    });
    game = data.view;
    selectedUid = null;
    pendingPurchase = null;
    pendingMergeSource = null;
    lastBattleLog = [];
    gameOverTimer = null;
    refs.runStatePill.classList.add("hidden");
    if (refs.gameOverDialog.open) refs.gameOverDialog.close();
    refs.levelUpToast.classList.add("hidden");
    clearTimeout(levelUpTimer);
    render();
    showNotice("新对局已开始。", "ok");
  } catch (error) {
    showNotice(error instanceof Error ? error.message : String(error), "error");
  } finally {
    setBusy(false);
  }
});

refs.showBattle.addEventListener("click", () => {
  openBattleTheater(game?.state.lastBattleReplay, false);
});
refs.closeBattle.addEventListener("click", () => {
  clearTimeout(battleTimer);
  refs.battleDialog.close();
  if (game?.state.phase === "gameOver") scheduleGameOver(250);
});
refs.battlePlay.addEventListener("click", () => {
  if (!battlePlayback) return;
  battlePlayback.paused = !battlePlayback.paused;
  refs.battlePlay.textContent = battlePlayback.paused ? "继续" : "暂停";
  if (!battlePlayback.paused) scheduleNextBattleEvent(120);
});
refs.battleReplay.addEventListener("click", () => {
  if (game?.state.lastBattleReplay) openBattleTheater(game.state.lastBattleReplay);
});
refs.battleSpeed.addEventListener("change", () => {
  if (battlePlayback) battlePlayback.speed = Number(refs.battleSpeed.value);
});
refs.gameOverReview.addEventListener("click", () => {
  refs.gameOverDialog.close();
  openBattleTheater(game?.state.lastBattleReplay, false);
});
refs.gameOverNew.addEventListener("click", () => {
  refs.gameOverDialog.close();
  refs.seedInput.value = "";
  renderPackSelection();
  refs.newRunDialog.showModal();
  refs.seedInput.focus();
});
refs.gameOverDismiss.addEventListener("click", () => {
  refs.gameOverDialog.close();
});

refs.perkPopoverClose.addEventListener("click", (event) => {
  event.stopPropagation();
  hidePerkPopover();
});
refs.perkPopover.addEventListener("mouseenter", () => {
  clearTimeout(perkHideTimer);
});
document.addEventListener(
  "pointermove",
  (event) => {
    perkPointerX = event.clientX;
    perkPointerY = event.clientY;
    if (!activePerkTerm || perkPopoverPinned) return;
    if (
      pointerInside(activePerkTerm) ||
      pointerInside(refs.perkPopover)
    ) {
      clearTimeout(perkHideTimer);
    } else {
      schedulePerkHide();
    }
  },
  { passive: true }
);
document.addEventListener("pointerdown", (event) => {
  if (
    !event.target.closest(".perk-term") &&
    !event.target.closest("#perk-popover")
  ) {
    hidePerkPopover();
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") hidePerkPopover();
});
window.addEventListener("resize", hidePerkPopover);
window.addEventListener("scroll", hidePerkPopover, true);

loadGame();
