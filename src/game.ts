import { GameAudio } from "./audio.ts";
import {
  dragonPose,
  bombButtonShake,
  drawBombButton,
  drawBombScene,
  drawDragon,
  drawHud,
  drawIceCreamScene,
  drawMalia,
  drawOverlay,
  drawParticles,
  drawPieces,
  drawRain,
  drawSky,
  drawSpeeches,
  drawTouchHints,
  drawWorld,
  iceCreamSpeeches,
  type BombScene,
  type IceCreamScene,
} from "./draw.ts";
import type { GameMode, Particle, Piece, Platform, Player, RainDrop, Region } from "./types.ts";
import {
  FALL_LIMIT,
  GRAVITY,
  JUMP_VELOCITY,
  MAX_FALL,
  MOVE_SPEED,
  TOUCH_JUMP,
  TOUCH_LEFT,
  TOUCH_RIGHT,
  VIEW_H,
  VIEW_W,
  WORLD_W,
  DRAGON_X,
  DRAGON_Y,
  BOMB_X,
  BOMB_Y,
  BOMB_W,
  BOMB_PLATFORM,
  ICE_BUCKET_X,
  checkpoints,
  clonePieces,
  npcs,
  platforms,
  regionAt,
  resetMovingPlatforms,
  resetPieces,
  ridePieces,
  updateMovingPlatforms,
  speechFor,
  biomeMix,
  HAWAII_MIX,
} from "./world.ts";

const PLAYER_W = 28;
const PLAYER_H = 52;

export class Game {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly audio = new GameAudio();
  private readonly keys = new Set<string>();
  private mode: GameMode = "title";
  private player = this.spawnPlayer(checkpoints[0].x, checkpoints[0].y);
  private pieces: Piece[] = clonePieces();
  private particles: Particle[] = [];
  private rain: RainDrop[] = [];
  private camX = 0;
  private time = 0;
  private last = 0;
  private checkpointIndex = 0;
  private collected = 0;
  private dragonFlying = false;
  private dragonFlyT = 0;
  private endT = 0;
  private creditsSong = false;
  private touchLeft = false;
  private touchRight = false;
  private touchJump = false;
  private showTouch = false;
  private readonly pointers = new Map<number, { x: number; y: number }>();
  private won = false;
  private muted = false;
  private speeches: { npc: number; text: string; until: number }[] = [];
  private spokenAt: number[] = [];
  private lastSpeech: string[] = [];
  private ice = this.freshIce();
  private bomb = this.freshBomb();
  private bombClicks = 0;
  private cityBuildingFade = 0;
  private standing: Platform | null = null;
  private standingX = 0;
  private standingY = 0;

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D is not available");
    this.canvas = canvas;
    this.ctx = ctx;
    this.makeRain();
    this.bindInput();
    this.resize();
    window.addEventListener("resize", () => this.resize());
    window.visualViewport?.addEventListener("resize", () => this.resize());
  }

  start(): void {
    this.last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.033, (now - this.last) / 1000);
      this.last = now;
      this.time += dt;
      this.update(dt);
      this.render();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  private spawnPlayer(x: number, y: number): Player {
    return {
      x,
      y,
      w: PLAYER_W,
      h: PLAYER_H,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      coyote: 0,
      jumpBuffer: 0,
      walk: 0,
    };
  }

  private bindInput(): void {
    const blockBrowserGesture = (event: Event) => {
      event.preventDefault();
    };
    this.canvas.addEventListener("contextmenu", blockBrowserGesture);
    this.canvas.addEventListener("selectstart", blockBrowserGesture);
    this.canvas.addEventListener("dragstart", blockBrowserGesture);
    document.addEventListener("gesturestart", blockBrowserGesture);
    window.addEventListener("keydown", (event) => {
      this.keys.add(event.code);
      this.audio.unlock();
      if (this.mode === "play" || this.mode === "outro") this.audio.playSong();
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code)) {
        event.preventDefault();
      }
      if (this.mode === "title" && (event.code === "Enter" || event.code === "Space")) {
        this.begin();
      }
      if (this.mode === "win" && (event.code === "KeyR" || event.code === "Enter" || event.code === "Space")) {
        this.begin();
      }
      if (event.code === "KeyM") {
        this.muted = this.audio.toggleMute();
      }
    });
    window.addEventListener("keyup", (event) => {
      this.keys.delete(event.code);
    });

    this.canvas.addEventListener("pointerdown", (event) => {
      this.audio.unlock();
      if (this.mode === "play" || this.mode === "outro") this.audio.playSong();
      if (event.pointerType !== "mouse") this.showTouch = true;
      try {
        this.canvas.setPointerCapture(event.pointerId);
      } catch {
        // Some synthetic pointer events cannot capture.
      }
      if (this.mode === "title" || this.mode === "win") {
        this.begin();
        return;
      }
      if (this.mode !== "play") return;
      const point = this.canvasPoint(event);
      if (this.tryDefuse(point)) return;
      this.pointers.set(event.pointerId, point);
      this.refreshTouch();
    });
    this.canvas.addEventListener("pointermove", (event) => {
      if (!this.pointers.has(event.pointerId)) return;
      this.pointers.set(event.pointerId, this.canvasPoint(event));
      this.refreshTouch();
    });
    const releasePointer = (event: PointerEvent) => {
      this.pointers.delete(event.pointerId);
      this.refreshTouch();
    };
    this.canvas.addEventListener("pointerup", releasePointer);
    this.canvas.addEventListener("pointercancel", releasePointer);
  }

  private canvasPoint(event: PointerEvent): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  }

  private refreshTouch(): void {
    this.touchLeft = false;
    this.touchRight = false;
    this.touchJump = false;
    for (const point of this.pointers.values()) {
      if (hits(TOUCH_JUMP, point)) this.touchJump = true;
      if (hits(TOUCH_LEFT, point)) this.touchLeft = true;
      if (hits(TOUCH_RIGHT, point)) this.touchRight = true;
    }
  }

  private shouldShowTouch(): boolean {
    return (
      this.showTouch ||
      window.matchMedia("(pointer: coarse)").matches ||
      window.innerWidth < 900
    );
  }

  private begin(): void {
    this.audio.unlock();
    this.audio.restartSong();
    resetPieces();
    resetMovingPlatforms();
    this.pieces = clonePieces();
    ridePieces(this.pieces);
    this.standing = null;
    this.player = this.spawnPlayer(checkpoints[0].x, checkpoints[0].y);
    this.particles = [];
    this.camX = 0;
    this.checkpointIndex = 0;
    this.collected = 0;
    this.dragonFlying = false;
    this.dragonFlyT = 0;
    this.endT = 0;
    this.creditsSong = false;
    this.won = false;
    this.speeches = [];
    this.spokenAt = [];
    this.lastSpeech = [];
    this.ice = this.freshIce();
    this.bomb = this.freshBomb();
    this.bombClicks = 0;
    this.cityBuildingFade = biomeMix(this.player.x + this.player.w / 2).tokyo;
    this.mode = "play";
  }

  private freshBomb(): BombScene {
    return {
      x: BOMB_X,
      y: BOMB_Y,
      clicks: 0,
      timer: 10,
      falling: false,
      fallY: 0,
      gone: false,
      button: null,
    };
  }

  private bombButtonSpot(index: number): { x: number; y: number; w: number; h: number } {
    const spots = [
      { x: -118, y: -78 },
      { x: 62, y: -92 },
      { x: -96, y: 8 },
      { x: 70, y: 4 },
      { x: -28, y: -128 },
      { x: 48, y: -48 },
      { x: -130, y: -18 },
      { x: 84, y: -36 },
      { x: -52, y: 22 },
      { x: 18, y: -142 },
    ];
    const spot = spots[index % spots.length];
    const w = 78;
    const h = 40;
    const x = Math.max(12, Math.min(VIEW_W - w - 12, this.bomb.x - this.camX + spot.x));
    const y = Math.max(72, Math.min(VIEW_H - h - 120, this.bomb.y + spot.y));
    return { x, y, w, h };
  }

  private onBombPlatform(): boolean {
    const feet = this.player.y + this.player.h;
    return (
      this.player.onGround &&
      this.player.x + this.player.w > BOMB_PLATFORM.x + 4 &&
      this.player.x < BOMB_PLATFORM.x + BOMB_PLATFORM.w - 4 &&
      Math.abs(feet - BOMB_PLATFORM.y) < 8
    );
  }

  private tryDefuse(point: { x: number; y: number }): boolean {
    if (!this.bomb.button || this.bomb.falling || this.bomb.gone) return false;
    const shake = bombButtonShake(this.time);
    const button = {
      x: this.bomb.button.x + shake.x - 6,
      y: this.bomb.button.y + shake.y - 6,
      w: this.bomb.button.w + 12,
      h: this.bomb.button.h + 12,
    };
    if (!hits(button, point)) return false;
    this.bombClicks += 1;
    this.bomb.clicks = this.bombClicks;
    if (this.bombClicks >= 10) {
      this.bomb.button = null;
      this.bomb.falling = true;
      this.bomb.fallY = 0;
    } else {
      this.bomb.button = this.bombButtonSpot(this.bombClicks);
    }
    return true;
  }

  private updateBomb(dt: number): void {
    if (this.bomb.gone) return;
    if (this.bomb.falling) {
      this.bomb.button = null;
      this.bomb.fallY = 0;
      return;
    }
    if (this.onBombPlatform()) {
      this.bomb.timer = Math.max(0, this.bomb.timer - dt);
      this.bomb.button = this.bombButtonSpot(this.bombClicks);
      if (this.bomb.timer <= 0) this.failBomb();
    } else {
      this.bomb.button = null;
      this.bomb.timer = 10;
    }
  }

  private failBomb(): void {
    this.audio.splash();
    this.bomb = this.freshBomb();
    this.bombClicks = 0;
    const checkpoint = checkpoints[this.checkpointIndex];
    this.player = this.spawnPlayer(checkpoint.x, checkpoint.y);
  }

  private blockBomb(): void {
    if (this.bomb.gone || this.bomb.falling) return;
    const left = this.bomb.x - BOMB_W / 2;
    const right = this.bomb.x + BOMB_W / 2;
    const playerRight = this.player.x + this.player.w;
    if (playerRight > left && this.player.x < right) {
      if (this.player.x + this.player.w / 2 < this.bomb.x) {
        this.player.x = left - this.player.w;
      } else {
        this.player.x = right;
      }
      this.player.vx = 0;
    }
  }

  private freshIce(): IceCreamScene {
    return {
      phase: "idle",
      bucketX: ICE_BUCKET_X,
      leftX: ICE_BUCKET_X - 42,
      rightX: ICE_BUCKET_X + 42,
      lift: 0,
      run: 0,
    };
  }

  private iceFullyVisible(): boolean {
    const left = this.ice.leftX - 22;
    const right = this.ice.rightX + 22;
    return left >= this.camX + 16 && right <= this.camX + VIEW_W - 16;
  }

  private updateIce(dt: number): void {
    if (this.ice.phase === "gone") return;
    const playerX = this.player.x + this.player.w / 2;
    const passed = playerX > this.ice.rightX + 8;
    if (this.ice.phase === "idle" && this.iceFullyVisible()) {
      this.ice.phase = passed ? "lift" : "talk";
      this.ice.run = 0;
    }
    if (this.ice.phase === "talk") {
      if (passed) {
        this.ice.phase = "lift";
        this.ice.run = 0;
      }
      return;
    }
    if (this.ice.phase === "lift") {
      this.ice.run += dt;
      this.ice.lift = Math.min(1, this.ice.run / 0.22);
      if (this.ice.run > 1.12) {
        this.ice.phase = "run";
        this.ice.run = 0;
      }
      return;
    }
    if (this.ice.phase === "run") {
      const speed = 160;
      this.ice.leftX -= speed * dt;
      this.ice.rightX -= speed * dt;
      this.ice.bucketX -= speed * dt;
      this.ice.run += dt * 14;
      if (this.ice.bucketX < -100) this.ice.phase = "gone";
    }
  }

  private updateCityBuildingFade(dt: number): void {
    const target =
      this.mode === "title" ? 0 : biomeMix(this.player.x + this.player.w / 2).tokyo;
    const step = dt / 1.2;
    if (this.cityBuildingFade < target) {
      this.cityBuildingFade = Math.min(target, this.cityBuildingFade + step);
    } else if (this.cityBuildingFade > target) {
      this.cityBuildingFade = Math.max(target, this.cityBuildingFade - step);
    }
  }

  private update(dt: number): void {
    this.updateRain(dt);
    this.updateParticles(dt);
    this.updateCityBuildingFade(dt);
    if (this.mode === "outro" || this.mode === "win") {
      this.updateOutro(dt);
      return;
    }
    if (this.mode !== "play") return;

    this.carryMovingPlatforms();

    const left = this.keys.has("ArrowLeft") || this.keys.has("KeyA") || this.touchLeft;
    const right = this.keys.has("ArrowRight") || this.keys.has("KeyD") || this.touchRight;
    const jumpHeld =
      this.keys.has("ArrowUp") || this.keys.has("KeyW") || this.keys.has("Space") || this.touchJump;

    if (jumpHeld) this.player.jumpBuffer = 0.12;
    else this.player.jumpBuffer = Math.max(0, this.player.jumpBuffer - dt);

    this.player.vx = 0;
    if (left) {
      this.player.vx = -MOVE_SPEED;
      this.player.facing = -1;
    }
    if (right) {
      this.player.vx = MOVE_SPEED;
      this.player.facing = 1;
    }

    if (this.player.onGround) this.player.coyote = 0.1;
    else this.player.coyote = Math.max(0, this.player.coyote - dt);

    if (this.player.jumpBuffer > 0 && this.player.coyote > 0) {
      this.player.vy = JUMP_VELOCITY;
      this.player.onGround = false;
      this.player.coyote = 0;
      this.player.jumpBuffer = 0;
      this.audio.jump();
    }

    if (!jumpHeld && this.player.vy < -180) {
      this.player.vy = -180;
    }

    this.player.vy = Math.min(MAX_FALL, this.player.vy + GRAVITY * dt);
    this.player.x += this.player.vx * dt;
    this.player.x = Math.max(0, Math.min(WORLD_W - this.player.w, this.player.x));
    this.blockBomb();
    this.player.y += this.player.vy * dt;
    this.resolvePlatforms(dt);
    this.rememberStanding();

    if (this.player.onGround && this.player.vx !== 0) {
      this.player.walk += dt * 12;
    }

    if (this.player.y > FALL_LIMIT) {
      this.audio.splash();
      const checkpoint = checkpoints[this.checkpointIndex];
      this.player = this.spawnPlayer(checkpoint.x, checkpoint.y);
      if (!this.bomb.gone && !this.bomb.falling) {
        this.bomb = this.freshBomb();
        this.bombClicks = 0;
      }
    }

    this.collectPieces();
    this.updateCheckpoint();
    this.updateSpeeches();
    this.updateIce(dt);
    this.updateBomb(dt);
    this.updateDragon(dt);

    const targetCam = this.player.x - VIEW_W * 0.35;
    this.camX += (targetCam - this.camX) * Math.min(1, dt * 6);
    this.camX = Math.max(0, Math.min(WORLD_W - VIEW_W, this.camX));
  }

  private carryMovingPlatforms(): void {
    updateMovingPlatforms(this.time);
    ridePieces(this.pieces);
    if (!this.standing?.move) return;
    this.player.x += this.standing.x - this.standingX;
    this.player.y += this.standing.y - this.standingY;
    this.standingX = this.standing.x;
    this.standingY = this.standing.y;
  }

  private rememberStanding(): void {
    this.standing = null;
    if (!this.player.onGround) return;
    const feet = this.player.y + this.player.h;
    for (const platform of platforms) {
      const overlaps =
        this.player.x + this.player.w > platform.x + 2 &&
        this.player.x < platform.x + platform.w - 2;
      if (!overlaps) continue;
      if (Math.abs(feet - platform.y) < 2) {
        this.standing = platform;
        this.standingX = platform.x;
        this.standingY = platform.y;
        return;
      }
    }
  }

  private resolvePlatforms(dt: number): void {
    this.player.onGround = false;
    if (this.player.vy < 0) return;

    const feet = this.player.y + this.player.h;
    const prevFeet = feet - this.player.vy * dt;
    for (const platform of platforms) {
      const overlaps =
        this.player.x + this.player.w > platform.x + 2 &&
        this.player.x < platform.x + platform.w - 2;
      if (!overlaps) continue;
      if (prevFeet <= platform.y + 10 && feet >= platform.y) {
        this.player.y = platform.y - this.player.h;
        this.player.vy = 0;
        this.player.onGround = true;
      }
    }
  }

  private collectPieces(): void {
    for (const piece of this.pieces) {
      if (piece.taken) continue;
      const dx = this.player.x + this.player.w / 2 - piece.x;
      const dy = this.player.y + this.player.h / 2 - piece.y;
      if (dx * dx + dy * dy < 28 * 28) {
        piece.taken = true;
        this.collected += 1;
        this.audio.collect();
        this.burst(piece.x, piece.y, piece.kind === "heart" ? "#ff6b8a" : piece.kind === "note" ? "#7ad7ff" : "#f4e08a");
      }
    }
  }

  private updateCheckpoint(): void {
    const x = this.player.x;
    for (let i = 0; i < checkpoints.length; i += 1) {
      if (x >= checkpoints[i].x) this.checkpointIndex = i;
    }
  }

  private updateSpeeches(): void {
    const playerX = this.player.x + this.player.w / 2;
    npcs.forEach((npc, index) => {
      if (Math.abs(playerX - npc.x) > 92) return;
      if (this.time < (this.spokenAt[index] ?? -99) + 7) return;
      this.spokenAt[index] = this.time;
      const text = speechFor(npc.kind, this.time * 10 + index * 3, this.lastSpeech[index]);
      this.lastSpeech[index] = text;
      this.speeches.push({
        npc: index,
        text,
        until: this.time + 5,
      });
    });
    this.speeches = this.speeches.filter((speech) => speech.until > this.time);
  }

  private updateDragon(_dt: number): void {
    const nearDragon = this.player.x + this.player.w > DRAGON_X - 36 && this.player.y < DRAGON_Y + 90;
    if (nearDragon && !this.dragonFlying) {
      this.dragonFlying = true;
      this.dragonFlyT = 0;
      this.mode = "outro";
      this.player.facing = 1;
      this.audio.win();
    }
  }

  private updateOutro(dt: number): void {
    this.dragonFlyT += dt;
    const pose = dragonPose(this.time, true, this.dragonFlyT);
    const ride = pose.scale / 1.15;
    this.player.x = pose.x - 4 * ride - this.player.w / 2;
    this.player.y = pose.y + 28 * ride - this.player.h;
    this.player.facing = 1;
    this.player.vx = 0;
    this.player.vy = 0;

    if (this.dragonFlyT < 4.4) {
      const targetCam = pose.x - VIEW_W * 0.38;
      this.camX += (targetCam - this.camX) * Math.min(1, dt * 3.2);
    }
    this.camX = Math.max(0, this.camX);

    if (this.dragonFlyT > 2.2 && Math.floor(this.dragonFlyT * 8) !== Math.floor((this.dragonFlyT - dt) * 8)) {
      this.particles.push({
        x: pose.x - 20,
        y: pose.y + 8,
        vx: -30 - Math.random() * 20,
        vy: 10 + Math.random() * 16,
        life: 0.7,
        maxLife: 0.7,
        color: Math.random() > 0.5 ? "#ffb347" : "#ff6b6b",
        size: 2.4,
      });
    }

    if (this.dragonFlyT > 10) {
      this.endT += dt;
      this.audio.setSongLevel(1 - Math.min(1, this.endT / 1.6));
    }

    if (!this.won && this.endT > 1.25) {
      this.won = true;
      this.mode = "win";
    }

    if (!this.creditsSong && this.endT >= 1.6) {
      this.creditsSong = true;
      this.audio.restartSong();
    }
  }

  private burst(x: number, y: number, color: string): void {
    for (let i = 0; i < 10; i += 1) {
      const angle = (Math.PI * 2 * i) / 10;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * 70,
        vy: Math.sin(angle) * 70,
        life: 0.45,
        maxLife: 0.45,
        color,
        size: 2.5,
      });
    }
  }

  private updateParticles(dt: number): void {
    for (const particle of this.particles) {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.life -= dt;
    }
    this.particles = this.particles.filter((particle) => particle.life > 0);
  }

  private makeRain(): void {
    this.rain = Array.from({ length: 70 }, () => ({
      x: Math.random() * VIEW_W,
      y: Math.random() * VIEW_H,
      speed: 220 + Math.random() * 160,
      len: 8 + Math.random() * 8,
    }));
  }

  private updateRain(dt: number): void {
    for (const drop of this.rain) {
      drop.y += drop.speed * dt;
      drop.x -= 30 * dt;
      if (drop.y > VIEW_H) {
        drop.y = -10;
        drop.x = Math.random() * VIEW_W;
      }
    }
  }

  private render(): void {
    const region: Region = regionAt(this.player.x + this.player.w / 2);
    const mix = this.mode === "title" ? HAWAII_MIX : biomeMix(this.player.x + this.player.w / 2);
    drawSky(this.ctx, mix, this.time, this.camX, this.cityBuildingFade);
    drawWorld(this.ctx, this.camX, this.time, mix);
    drawIceCreamScene(this.ctx, this.ice, this.camX, this.time);
    drawBombScene(this.ctx, this.bomb, this.camX, this.time);
    drawPieces(this.ctx, this.pieces, this.camX, this.time);
    drawDragon(this.ctx, this.camX, this.time, this.dragonFlying, this.dragonFlyT);
    if (this.mode !== "title") {
      const riding = this.mode === "outro" || (this.mode === "win" && this.dragonFlying);
      const pose = dragonPose(this.time, this.dragonFlying, this.dragonFlyT);
      drawMalia(
        this.ctx,
        this.player,
        this.camX,
        this.time,
        riding,
        riding ? pose.scale / 1.15 : 1,
        riding ? pose.alpha : 1,
      );
    }
    if (this.mode === "outro") {
      this.ctx.fillStyle = "rgba(18, 10, 16, 0.18)";
      this.ctx.fillRect(0, 0, VIEW_W, 28);
      this.ctx.fillRect(0, VIEW_H - 28, VIEW_W, 28);
    }
    if (this.mode === "play") {
      drawSpeeches(
        this.ctx,
        [
          ...this.speeches.map((speech) => ({
            x: npcs[speech.npc].x,
            y: npcs[speech.npc].y,
            text: speech.text,
          })),
          ...iceCreamSpeeches(this.ice),
        ],
        this.camX,
      );
    }
    drawParticles(this.ctx, this.particles, this.camX);
    if (this.mode !== "title") drawRain(this.ctx, this.rain, mix.wales);
    if ((this.mode === "play" || this.mode === "outro") && this.endT < 0.8) {
      drawHud(this.ctx, this.collected, this.pieces.length, region, this.muted);
      if (this.mode === "play") drawTouchHints(this.ctx, this.shouldShowTouch());
    }
    if (this.mode === "play") drawBombButton(this.ctx, this.bomb, this.time);
    drawOverlay(this.ctx, this.mode, this.collected, this.pieces.length, this.time, this.muted, this.endT);
    if (this.shouldShowTouch() && window.innerHeight > window.innerWidth) {
      this.ctx.fillStyle = "rgba(16, 18, 28, 0.55)";
      this.ctx.fillRect(250, 16, 460, 34);
      this.ctx.fillStyle = "#fff8ea";
      this.ctx.font = "14px Trebuchet MS, sans-serif";
      this.ctx.textAlign = "center";
      this.ctx.fillText("Rotate your phone for a bigger view", VIEW_W / 2, 38);
      this.ctx.textAlign = "left";
    }
  }

  private resize(): void {
    const viewW = window.visualViewport?.width ?? window.innerWidth;
    const viewH = window.visualViewport?.height ?? window.innerHeight;
    const scale = Math.min(viewW / VIEW_W, viewH / VIEW_H);
    const cssW = VIEW_W * scale;
    const cssH = VIEW_H * scale;
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;
    this.canvas.width = Math.max(1, Math.round(cssW * dpr));
    this.canvas.height = Math.max(1, Math.round(cssH * dpr));
    this.ctx.setTransform(this.canvas.width / VIEW_W, 0, 0, this.canvas.height / VIEW_H, 0, 0);
  }
}

function hits(
  button: { x: number; y: number; w: number; h: number },
  point: { x: number; y: number },
): boolean {
  return (
    point.x >= button.x &&
    point.x <= button.x + button.w &&
    point.y >= button.y &&
    point.y <= button.y + button.h
  );
}
