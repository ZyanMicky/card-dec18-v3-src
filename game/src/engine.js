// Duel engine: energy, combo chains, 9 keywords, telegraphed intents, relics.
import { starterDeck, draftCardChoices } from "./cards.js";
import { WARDENS, RELICS, MODES, intentFor } from "./foes.js";

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function dailySeed(date = new Date()) {
  return date.getUTCFullYear() * 10000 + (date.getUTCMonth() + 1) * 100 + date.getUTCDate();
}

export class Game {
  constructor(modeId = "ladder", seed = 20261218) {
    this.mode = MODES.find((m) => m.id === modeId) || MODES[0];
    this.rng = makeRng(this.mode.id === "daily" ? dailySeed() : seed);
    this.maxHp = this.mode.hp;
    this.hp = this.maxHp;
    this.shield = 0;
    this.score = 0;
    this.wardenIndex = 0;
    this.loop = 0;
    this.relics = [];
    this.deck = starterDeck(this.rng);
    this.screen = "title";
    this.log = ["The festival gates open. Eight wardens light their lanterns."];
    this.lastPlay = null;
    this.revived = false;
    this.startDuel();
    this.screen = "title";
  }

  hasRelic(name) { return this.relics.some((r) => r.name === name); }

  startDuel() {
    const base = WARDENS[this.wardenIndex % WARDENS.length];
    const scale = this.mode.id === "endless" ? this.loop : 0;
    const hpScale = this.mode.id === "blitz" ? 0.55 : 1;
    this.warden = {
      ...base,
      maxHp: Math.max(18, Math.round((base.hp + scale * 26) * hpScale) - (this.hasRelic("Warden's Key") ? 8 : 0)),
      base: base.base + scale * 3,
    };
    this.warden.hp = this.warden.maxHp;
    this.warden.shield = 0;
    this.warden.burn = 0;
    this.turn = 1;
    this.chain = 0;
    this.lastSuit = null;
    this.bloomBonus = 0;
    this.firstCardPlayed = false;
    this.firstHitTaken = false;
    this.shield = this.hasRelic("River Charm") ? 6 : 0;
    this.drawPile = shuffle([...this.deck], this.rng);
    this.discard = [];
    this.hand = [];
    this.energy = this.mode.id === "blitz" ? 5 : 3;
    this.drawCards(this.handSize() + (this.hasRelic("Paper Moon") ? 1 : 0));
    this.intent = intentFor(this.warden, this.turn, this.rng);
    this.screen = "duel";
    this.pushLog(`${this.warden.name} steps into the lantern light. Intent: ${this.intent.label}.`);
  }

  handSize() { return 5 + (this.hasRelic("Drawstring Pouch") ? 1 : 0); }

  pushLog(line) {
    this.log.unshift(line);
    this.log = this.log.slice(0, 7);
  }

  drawCards(n) {
    for (let i = 0; i < n; i++) {
      if (!this.drawPile.length) {
        this.drawPile = shuffle(this.discard, this.rng);
        this.discard = [];
      }
      const card = this.drawPile.pop();
      if (card && this.hand.length < 8) this.hand.push(card);
    }
  }

  cardCost(card) {
    let cost = card.cost;
    if (this.turn === 1 && this.hasRelic("Lantern Oil")) cost -= 1;
    return Math.max(0, cost);
  }

  canPlay(card) { return this.screen === "duel" && this.energy >= this.cardCost(card); }

  chainMultiplier() {
    const cap = this.hasRelic("Combo Ribbon") ? 6 : 5;
    const start = this.hasRelic("Star Compass") ? 1 : 0;
    return Math.min(cap, 1 + Math.max(0, this.chain - 1) + (this.chain > 0 ? start : 0));
  }

  playCard(index) {
    const card = this.hand[index];
    if (!card || !this.canPlay(card)) return false;
    this.energy -= this.cardCost(card);
    this.hand.splice(index, 1);
    this.discard.push(card);
    // Combo chain: same suit as the previous card, or a rising cost, extends it.
    const chained = this.lastSuit === card.suit || (this.lastCost !== undefined && card.cost > this.lastCost);
    this.chain = chained ? this.chain + 1 : 1;
    this.lastSuit = card.suit;
    this.lastCost = card.cost;
    const mult = this.chainMultiplier();
    let damage = Math.round((card.power + this.bloomBonus) * (1 + (mult - 1) * 0.25));
    if (!this.firstCardPlayed && this.hasRelic("Brass Wick")) damage += 4;
    this.firstCardPlayed = true;
    this.bloomBonus = 0;
    const dealt = this.dealToWarden(damage, card.keyword === "Pierce");
    this.applyKeyword(card, dealt);
    this.score += damage * 10 + (this.hasRelic("Golden Abacus") ? 25 : 0);
    this.lastPlay = { name: card.name, damage: dealt, chain: this.chain, mult };
    this.pushLog(`${card.name} (${card.keyword}) hits for ${dealt}. Chain ×${mult}.`);
    if (this.warden.hp <= 0) this.winDuel();
    return true;
  }

  dealToWarden(amount, pierce = false) {
    let remaining = amount;
    if (!pierce && this.warden.shield > 0) {
      const blocked = Math.min(this.warden.shield, remaining);
      this.warden.shield -= blocked;
      remaining -= blocked;
    }
    this.warden.hp = Math.max(0, this.warden.hp - remaining);
    return amount;
  }

  applyKeyword(card, dealt) {
    const n = Math.max(2, Math.round(card.power / 3));
    switch (card.keyword) {
      case "Burn": this.warden.burn += n + (this.hasRelic("Ember Seed") ? 3 : 0); break;
      case "Shield": this.shield += n + 3 + (this.hasRelic("Shield Kite") ? 5 : 0); break;
      case "Draw": this.drawCards(1); break;
      case "Mend": this.hp = Math.min(this.maxHp, this.hp + n + (this.hasRelic("Honey Lantern") ? 4 : 0)); break;
      case "Echo": {
        const echoes = this.hasRelic("Echo Bell") ? 2 : 1;
        for (let i = 0; i < echoes; i++) this.dealToWarden(n, false);
        break;
      }
      case "Surge":
        this.energy += 1;
        if (this.hasRelic("Surge Battery")) this.drawCards(1);
        break;
      case "Frost":
        if (this.intent.kind === "attack" || this.intent.kind === "heavy") {
          this.intent.amount = Math.max(0, this.intent.amount - n - (this.hasRelic("Tide Pearl") ? 3 : 0));
          this.intent.label = `Frosted strike ${this.intent.amount}`;
        }
        break;
      case "Bloom": this.bloomBonus += n * (this.hasRelic("Bloom Basket") ? 2 : 1); break;
      case "Pierce":
        if (this.hasRelic("Glass Kite")) this.dealToWarden(5, true);
        break;
      default: break;
    }
    void dealt;
  }

  endTurn() {
    if (this.screen !== "duel") return;
    if (this.warden.burn > 0) {
      this.dealToWarden(this.warden.burn, true);
      this.pushLog(`Burn flares for ${this.warden.burn}.`);
      this.warden.burn = 0;
      if (this.warden.hp <= 0) { this.winDuel(); return; }
    }
    const intent = this.intent;
    if (intent.kind === "attack" || intent.kind === "heavy") {
      let amount = intent.amount;
      if (!this.firstHitTaken && this.hasRelic("Festival Mask")) amount = Math.ceil(amount / 2);
      this.firstHitTaken = true;
      const blocked = Math.min(this.shield, amount);
      this.shield -= blocked;
      const taken = amount - blocked;
      this.hp -= taken;
      this.pushLog(`${this.warden.name} strikes for ${amount}${blocked ? ` (${blocked} shielded)` : ""}. You take ${taken}.`);
      if (taken > 0 && this.hasRelic("Thorn Ribbon")) this.dealToWarden(3, true);
    } else if (intent.kind === "guard") {
      this.warden.shield += intent.amount;
      this.pushLog(`${this.warden.name} raises ${intent.amount} Shield. Pierce it or burn through.`);
    } else {
      this.warden.hp = Math.min(this.warden.maxHp, this.warden.hp + intent.amount);
      this.pushLog(`${this.warden.name} mends ${intent.amount} HP.`);
    }
    if (this.warden.hp <= 0) { this.winDuel(); return; }
    if (this.hp <= 0) {
      if (this.hasRelic("Solstice Heart") && !this.revived) {
        this.revived = true;
        this.hp = 20;
        this.pushLog("The Solstice Heart flares — you rise at 20 HP!");
      } else {
        this.hp = 0;
        this.screen = "lost";
        this.pushLog("Your lantern gutters out on the festival stones.");
        return;
      }
    }
    this.turn += 1;
    this.chain = 0;
    this.lastSuit = null;
    this.lastCost = undefined;
    this.energy = (this.mode.id === "blitz" ? 5 : 3) + (this.turn % 3 === 0 && this.hasRelic("Festival Drum") ? 1 : 0);
    this.discard.push(...this.hand);
    this.hand = [];
    this.drawCards(this.handSize());
    this.intent = intentFor(this.warden, this.turn, this.rng);
    this.pushLog(`Turn ${this.turn}. Next intent: ${this.intent.label}.`);
  }

  winDuel() {
    this.score += 500 + this.wardenIndex * 150;
    // Festival mend: the crowd relights your lantern between duels.
    this.hp = Math.min(this.maxHp, this.hp + 10 + (this.hasRelic("Root Crown") ? 4 : 0));
    const isFinal = this.wardenIndex >= WARDENS.length - 1 && this.mode.id !== "endless";
    this.pushLog(`${this.warden.name} bows. The lantern is yours.`);
    if (isFinal) {
      this.screen = "won";
      return;
    }
    const owned = new Set(this.relics.map((r) => r.id));
    const pool = RELICS.filter((r) => !owned.has(r.id));
    this.draftRelics = shuffle([...pool], this.rng).slice(0, 3);
    this.draftCards = draftCardChoices(this.rng, 3);
    this.screen = "draft";
  }

  pickRelic(index) {
    const relic = this.draftRelics?.[index];
    if (!relic) return;
    this.relics.push(relic);
    if (relic.name.includes("Medallion")) { this.maxHp += 10; this.hp += 10; }
    this.pushLog(`Relic claimed: ${relic.name}.`);
    this.draftRelics = null;
  }

  pickCard(index) {
    const card = this.draftCards?.[index];
    if (card) {
      this.deck.push({ ...card, uid: `${card.id}#draft${this.deck.length}` });
      this.pushLog(`Card added to deck: ${card.name}.`);
    }
    this.draftCards = null;
    this.advance();
  }

  skipDraft() { this.draftRelics = null; this.draftCards = null; this.advance(); }

  advance() {
    this.wardenIndex += 1;
    if (this.wardenIndex >= WARDENS.length) {
      this.wardenIndex = 0;
      this.loop += 1;
    }
    this.startDuel();
  }
}

export function shuffle(list, rng) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
