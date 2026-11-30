// The PixiJS battle scene (680×280 scene units, scaled to fit). Plain class — React only mounts and
// destroys it; store changes come in through playEffect / setOpponentHp / setPlayerHp.
//
// Intro: a 3-2-1 countdown plays over the empty backdrop while all art loads (art-private → art →
// placeholder). Fighters appear only once their art is known, then "Start!" and `onStart` fires.
import { Application, Container, Graphics, Sprite, Text, type Texture } from "pixi.js";
import type { ArenaEffect } from "../effects";
import { Tweens, easeInQuad, easeOutCubic, linear } from "../tween";
import { Fighter } from "./Fighter";
import { drawBackdrop, drawDummy, drawNinja, paletteFor } from "./placeholders";
import { loadBackgroundTexture, loadFighterTextures, type FighterTextures } from "./textures";

export const SCENE_WIDTH = 680;
export const SCENE_HEIGHT = 280;
const GROUND_Y = 232;
const FIGHTER_HEIGHT = 150;
const PROJECTILE_MS = 380;

/** Countdown steps, one per second; art loads meanwhile. */
export const COUNTDOWN = ["3", "2", "1"] as const;
const COUNTDOWN_STEP_MS = 1000;
/** If art is still loading after the countdown, wait at most this long before using placeholders. */
const ART_WAIT_LIMIT_MS = 5000;

export interface ArenaSceneOptions {
  /** Character id for the player's art (null = placeholder ninja). */
  playerCharacterId: string | null;
  /** Art id for the opponent: a character id, or "dummy". */
  opponentArtId: string;
  opponentName: string;
  opponentIsDummy: boolean;
  /** Called once, when the countdown ends and the fight should start. */
  onStart?: () => void;
}

interface LoadedArt {
  background: Texture | null;
  player: FighterTextures;
  opponent: FighterTextures;
}

export class ArenaScene {
  private readonly tweens = new Tweens();
  private readonly bg = new Container();
  private readonly fighters = new Container();
  private readonly fx = new Container();
  private readonly ui = new Container();
  private readonly overlay = new Container();
  private player: Fighter | null = null;
  private opponent: Fighter | null = null;
  private readonly hpBar = new Graphics();
  private readonly hpText: Text;
  private pendingOpponentHp: { hp: number; maxHp: number } | null = null;
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();
  private destroyed = false;

  private constructor(
    private readonly app: Application,
    private readonly opts: ArenaSceneOptions,
  ) {
    app.stage.addChild(this.bg, this.fighters, this.fx, this.ui, this.overlay);

    const name = new Text({
      text: opts.opponentName,
      style: { fill: 0xf2ebe3, fontSize: 14, fontWeight: "600", fontFamily: "system-ui, sans-serif" },
    });
    name.anchor.set(0.5, 1);
    name.position.set(540, 80);
    this.hpText = new Text({
      text: "",
      style: { fill: 0xa89a8c, fontSize: 11, fontFamily: "system-ui, sans-serif" },
    });
    this.hpText.anchor.set(0.5, 0);
    this.hpText.position.set(540, 100);
    this.ui.addChild(name, this.hpBar, this.hpText);
    this.ui.visible = false; // shown together with the fighters

    app.ticker.add((ticker) => {
      this.tweens.update(ticker.deltaMS);
      const now = performance.now();
      this.player?.update(now);
      this.opponent?.update(now);
    });

    void this.runIntro();
  }

  /** Creates the Pixi app inside `host` (async: Pixi 8 initialises the renderer asynchronously). */
  static async create(host: HTMLElement, opts: ArenaSceneOptions): Promise<ArenaScene> {
    const app = new Application();
    await app.init({
      width: SCENE_WIDTH,
      height: SCENE_HEIGHT,
      background: 0x2b1e2f,
      antialias: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,
    });
    app.canvas.style.width = "100%";
    app.canvas.style.height = "auto";
    app.canvas.style.display = "block";
    host.appendChild(app.canvas);
    return new ArenaScene(app, opts);
  }

  setOpponentHp(hp: number, maxHp: number): void {
    if (!this.opponent) {
      this.pendingOpponentHp = { hp, maxHp };
      return;
    }
    const ratio = maxHp > 0 ? Math.max(0, hp) / maxHp : 0;
    this.hpBar.clear();
    this.hpBar.roundRect(480, 86, 120, 10, 5).fill(0x1a1219);
    if (ratio > 0) this.hpBar.roundRect(480, 86, 120 * ratio, 10, 5).fill(0xe5533d);
    this.hpText.text = `${Math.max(0, hp)} / ${maxHp}`;
    if (hp <= 0 && maxHp > 0) void this.opponent.ko();
  }

  /** The player's HP (the bar lives in the side panel); falls over at 0. */
  setPlayerHp(hp: number, maxHp: number): void {
    if (hp <= 0 && maxHp > 0) void this.player?.ko();
  }

  /** Animate one cast from the server (nothing can be cast during the countdown). */
  playEffect(effect: ArenaEffect): void {
    if (this.destroyed || !this.player || !this.opponent) return;
    const caster = effect.from === "me" ? this.player : this.opponent;
    const target = effect.from === "me" ? this.opponent : this.player;

    if (effect.kind === "guard") {
      void this.guardBubble(caster);
      return;
    }
    if (effect.kind === "clone") {
      void caster.ghost(this.fx);
      return;
    }
    void caster.attack();
    void this.projectile(effect, caster, target);
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    for (const t of this.timers) clearTimeout(t);
    this.timers.clear();
    this.tweens.clear();
    this.app.destroy(true, { children: true });
  }

  // ---- intro ----

  /** 3 → 2 → 1 while art loads, then reveal the fighters and "Start!". */
  private async runIntro(): Promise<void> {
    const art = this.loadArt();
    for (const step of COUNTDOWN) {
      void this.flashText(step, 0xf2ebe3, COUNTDOWN_STEP_MS);
      await this.sleep(COUNTDOWN_STEP_MS);
      if (this.destroyed) return;
    }

    let loaded = await Promise.race([art, this.sleep(0).then(() => null)]);
    if (!loaded) {
      const waiting = this.makeLabel("Loading…", 0xa89a8c, 24);
      loaded = await Promise.race([art, this.sleep(ART_WAIT_LIMIT_MS).then(() => null)]);
      waiting.destroy();
    }
    if (this.destroyed) return;

    this.reveal(loaded ?? { background: null, player: {}, opponent: {} });
    void this.flashText("Start!", 0xf07a1a, 800);
    this.opts.onStart?.();
  }

  private async loadArt(): Promise<LoadedArt> {
    const { playerCharacterId, opponentArtId } = this.opts;
    const [background, player, opponent] = await Promise.all([
      loadBackgroundTexture(),
      playerCharacterId ? loadFighterTextures(playerCharacterId) : Promise.resolve({}),
      loadFighterTextures(opponentArtId),
    ]);
    return { background, player, opponent };
  }

  /** Build the scene with whatever art was found (placeholders for the rest). */
  private reveal(art: LoadedArt): void {
    const { opts } = this;
    if (art.background) {
      const sprite = new Sprite(art.background);
      sprite.width = SCENE_WIDTH;
      sprite.height = SCENE_HEIGHT;
      this.bg.addChild(sprite);
    } else {
      this.bg.addChild(drawBackdrop());
    }

    this.player = new Fighter({
      x: 130,
      groundY: GROUND_Y,
      facing: 1,
      height: FIGHTER_HEIGHT,
      placeholder: drawNinja(paletteFor(opts.playerCharacterId)),
      tweens: this.tweens,
    });
    this.opponent = new Fighter({
      x: 540,
      groundY: GROUND_Y,
      facing: -1,
      height: opts.opponentIsDummy ? 120 : FIGHTER_HEIGHT,
      placeholder: opts.opponentIsDummy ? drawDummy() : drawNinja(paletteFor(opts.opponentArtId)),
      tweens: this.tweens,
    });
    this.player.setTextures(art.player);
    this.opponent.setTextures(art.opponent);
    this.fighters.addChild(this.player.view, this.opponent.view);

    this.ui.visible = true;
    const pending = this.pendingOpponentHp;
    if (pending) this.setOpponentHp(pending.hp, pending.maxHp);
  }

  /** Big centered text that pops in and fades over `durationMs`. */
  private async flashText(text: string, color: number, durationMs: number): Promise<void> {
    const label = this.makeLabel(text, color, 72);
    await this.tweens.add(
      durationMs,
      (v) => {
        label.scale.set(1.4 - 0.4 * easeOutCubic(Math.min(1, v * 3)));
        label.alpha = v < 0.7 ? 1 : 1 - (v - 0.7) / 0.3;
      },
      linear,
    );
    label.destroy();
  }

  private makeLabel(text: string, color: number, fontSize: number): Text {
    const label = new Text({
      text,
      style: {
        fill: color,
        fontSize,
        fontWeight: "800",
        fontFamily: "system-ui, sans-serif",
        stroke: { color: 0x1a1219, width: 6 },
      },
    });
    label.anchor.set(0.5);
    label.position.set(SCENE_WIDTH / 2, SCENE_HEIGHT / 2 - 10);
    this.overlay.addChild(label);
    return label;
  }

  /** Wall-clock wait (keeps the countdown at 3 s even if frames are slow); cleared on destroy. */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => {
      const t = setTimeout(() => {
        this.timers.delete(t);
        resolve();
      }, ms);
      this.timers.add(t);
    });
  }

  // ---- effects ----

  private async projectile(effect: ArenaEffect, caster: Fighter, target: Fighter): Promise<void> {
    const from = caster.handPoint();
    const to = target.center();
    const shot = this.drawProjectile(effect.kind, caster.facing);
    shot.position.set(from.x, from.y);
    this.fx.addChild(shot);

    await this.tweens.add(
      PROJECTILE_MS,
      (v) => {
        shot.x = from.x + (to.x - from.x) * v;
        shot.y = from.y + (to.y - from.y) * v;
        if (effect.kind === "shuriken") shot.rotation = v * Math.PI * 6;
      },
      easeInQuad,
    );
    shot.destroy();
    if (this.destroyed || effect.damage <= 0) return;

    void target.hurt();
    void this.impact(to);
    void this.damagePopup(effect, to);
  }

  private drawProjectile(kind: ArenaEffect["kind"], facing: 1 | -1): Graphics {
    const g = new Graphics();
    if (kind === "kunai") {
      g.poly([0, -4, 26, -2, 34, 0, 26, 2, 0, 4]).fill(0xc9d4dd);
      g.rect(-10, -2, 12, 4).fill(0x3a2a22);
    } else if (kind === "shuriken") {
      g.poly([0, -12, 4, -4, 12, 0, 4, 4, 0, 12, -4, 4, -12, 0, -4, -4]).fill(0xc9d4dd);
      g.circle(0, 0, 2.5).fill(0x2b1e2f);
    } else {
      g.circle(0, 0, 14).fill({ color: 0x3aa0ff, alpha: 0.5 });
      g.circle(0, 0, 8).fill(0xbfe0ff);
    }
    g.scale.x = facing;
    return g;
  }

  private async impact(at: { x: number; y: number }): Promise<void> {
    const flash = new Graphics().circle(0, 0, 22).fill(0xfce3a8);
    flash.position.set(at.x, at.y);
    this.fx.addChild(flash);
    await this.tweens.add(
      320,
      (v) => {
        flash.scale.set(0.3 + 1.4 * v);
        flash.alpha = 0.95 * (1 - v);
      },
      easeOutCubic,
    );
    flash.destroy();
  }

  private async damagePopup(effect: ArenaEffect, at: { x: number; y: number }): Promise<void> {
    const tags = [effect.counter && "counter!", effect.guarded && "blocked"].filter(Boolean).join(" · ");
    const text = new Text({
      text: `−${effect.damage}${tags ? `  ${tags}` : ""}`,
      style: { fill: 0xfce3a8, fontSize: 22, fontWeight: "700", fontFamily: "system-ui, sans-serif" },
    });
    text.anchor.set(0, 0.5);
    text.position.set(at.x + 34, at.y - 10);
    this.ui.addChild(text);
    await this.tweens.add(
      750,
      (v) => {
        text.y = at.y - 10 - 36 * v;
        text.alpha = 1 - v;
      },
      linear,
    );
    text.destroy();
  }

  private async guardBubble(fighter: Fighter): Promise<void> {
    const c = fighter.center();
    const bubble = new Graphics()
      .circle(0, 0, 62)
      .fill({ color: 0x8a6a4a, alpha: 0.25 })
      .stroke({ width: 3, color: 0xc9a66b });
    bubble.position.set(c.x, c.y);
    this.fx.addChild(bubble);
    await this.tweens.add(
      1100,
      (v) => {
        bubble.scale.set(0.8 + 0.35 * v);
        bubble.alpha = 0.9 * (1 - v);
      },
      easeOutCubic,
    );
    bubble.destroy();
  }
}
