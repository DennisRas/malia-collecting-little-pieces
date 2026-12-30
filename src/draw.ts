import npcLines from "./npc-lines.json";
import type { GameMode, Npc, Particle, Piece, Player, RainDrop, Region } from "./types.ts";
import {
  DRAGON_X,
  DRAGON_Y,
  TOUCH_JUMP,
  TOUCH_LEFT,
  TOUCH_RIGHT,
  VIEW_H,
  VIEW_W,
  greetingFor,
  npcs,
  palms,
  placeName,
  platforms,
  welshStones,
  type BiomeMix,
} from "./world.ts";

const SKY: Record<Region, [string, string]> = {
  hawaii: ["#4eb6e0", "#b7e8ef"],
  tokyo: ["#12182e", "#3a2a58"],
  wales: ["#6d7f8c", "#c5d0c4"],
};

export function drawSky(
  ctx: CanvasRenderingContext2D,
  mix: BiomeMix,
  time: number,
  camX: number,
  buildingFade = mix.tokyo,
): void {
  const top = mixRgb(SKY.hawaii[0], SKY.tokyo[0], SKY.wales[0], mix);
  const bottom = mixRgb(SKY.hawaii[1], SKY.tokyo[1], SKY.wales[1], mix);
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  if (mix.hawaii > 0.01) {
    ctx.save();
    ctx.globalAlpha = mix.hawaii;
    drawSun(ctx, 760 - camX * 0.04, 92, time);
    drawCloud(ctx, wrapX(160 - camX * 0.08 - time * 12), 78, 1.25);
    drawCloud(ctx, wrapX(460 - camX * 0.1 - time * 8), 118, 1.05);
    drawCloud(ctx, wrapX(760 - camX * 0.06 - time * 10), 64, 0.9);
    drawBirds(ctx, time, camX, "#3d4a3a");
    ctx.save();
    ctx.translate(0, mix.waterDrop * 86);
    drawOcean(ctx, time, camX);
    drawHawaiiSurfers(ctx, time, camX);
    ctx.restore();
    ctx.restore();
  }
  if (mix.tokyo > 0.01) {
    ctx.save();
    ctx.globalAlpha = mix.tokyo;
    drawMoon(ctx, 800 - camX * 0.03, 78);
    drawStars(ctx, camX, time);
    drawShootingStar(ctx, time);
    ctx.restore();
  }
  if (buildingFade > 0.01) {
    ctx.save();
    ctx.globalAlpha = buildingFade;
    drawTokyoSkyline(ctx, camX, time);
    ctx.restore();
  }
  if (mix.tokyo > 0.01) {
    ctx.save();
    ctx.globalAlpha = mix.tokyo;
    drawTokyoTrain(ctx, time);
    ctx.restore();
  }
  if (mix.wales > 0.01) {
    ctx.save();
    ctx.globalAlpha = mix.wales;
    drawCloud(ctx, wrapX(180 - camX * 0.06 - time * 9), 70, 1.1);
    drawCloud(ctx, wrapX(520 - camX * 0.09 - time * 7), 110, 0.9);
    drawCloud(ctx, wrapX(820 - camX * 0.05 - time * 6), 58, 0.75);
    drawWelshHills(ctx, camX, time);
    drawMedievalBattle(ctx, camX, time);
    drawBirds(ctx, time * 0.8, camX, "#4d5a52");
    ctx.restore();
  }
}

export function drawWorld(
  ctx: CanvasRenderingContext2D,
  camX: number,
  time: number,
  mix: BiomeMix,
): void {
  ctx.save();
  ctx.translate(-camX, 0);

  if (mix.hawaii > 0.01) {
    ctx.save();
    ctx.globalAlpha = mix.hawaii;
    for (const x of palms) drawPalm(ctx, x, 470, time, Math.abs(Math.floor(x)) % 3);
    ctx.restore();
  }

  for (const platform of platforms) {
    drawPlatform(ctx, platform.x, platform.y, platform.w, platform.h, platform.kind, time, platform.variant);
  }

  if (mix.hawaii > 0.01 || mix.waterDrop < 0.99) {
    ctx.save();
    ctx.globalAlpha = Math.max(mix.hawaii, 1 - mix.waterDrop);
    ctx.translate(0, mix.waterDrop * 92);
    drawHawaiiWater(ctx, camX, time);
    ctx.restore();
  }

  if (mix.street > 0.01) {
    drawCityStreet(ctx, camX, time, mix.street);
  }
  if (mix.fogRise > 0.01) {
    drawValleyFog(ctx, camX, time, mix.fogRise);
  }

  for (const stone of welshStones) drawStandingStone(ctx, stone.x, stone.y, Math.abs(Math.floor(stone.x)) % 3);
  drawGrass(ctx, time);
  for (const npc of npcs) drawNpc(ctx, npc, time);

  ctx.restore();
}

export function drawSpeeches(
  ctx: CanvasRenderingContext2D,
  speeches: { x: number; y: number; text: string }[],
  camX: number,
): void {
  ctx.save();
  ctx.translate(-camX, 0);
  for (const speech of speeches) {
    ctx.font = "13px Trebuchet MS, sans-serif";
    const width = Math.min(240, ctx.measureText(speech.text).width + 18);
    const screenX = speech.x - camX;
    const left = screenX - width / 2;
    const right = screenX + width / 2;
    const top = speech.y - 92;
    if (left <= 0 || right >= VIEW_W || top <= 0) continue;
    drawSpeechBubble(ctx, speech.x, speech.y, speech.text);
  }
  ctx.restore();
}

function drawSpeechBubble(ctx: CanvasRenderingContext2D, x: number, y: number, text: string): void {
  ctx.font = "13px Trebuchet MS, sans-serif";
  const width = Math.min(240, ctx.measureText(text).width + 18);
  const left = x - width / 2;
  const top = y - 92;
  ctx.fillStyle = "rgba(255, 250, 240, 0.94)";
  roundRect(ctx, left, top, width, 26, 10);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 6, top + 26);
  ctx.lineTo(x, top + 34);
  ctx.lineTo(x + 6, top + 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#2b3348";
  ctx.textAlign = "center";
  ctx.fillText(text, x, top + 18);
  ctx.textAlign = "left";
}

export function drawPieces(
  ctx: CanvasRenderingContext2D,
  pieces: Piece[],
  camX: number,
  time: number,
): void {
  ctx.save();
  ctx.translate(-camX, 0);
  for (const piece of pieces) {
    if (piece.taken) continue;
    const bob = Math.sin(time * 3 + piece.bob) * 5;
    const variant = Math.abs(Math.floor(piece.x)) % 3;
    if (piece.kind === "heart") drawHeart(ctx, piece.x, piece.y + bob, time, variant);
    if (piece.kind === "note") drawNote(ctx, piece.x, piece.y + bob, time, variant);
    if (piece.kind === "letter") drawLetter(ctx, piece.x, piece.y + bob, time, variant);
  }
  ctx.restore();
}

export function dragonPose(
  time: number,
  flying: boolean,
  flyT: number,
): { x: number; y: number; scale: number; alpha: number } {
  if (!flying) {
    return { x: DRAGON_X, y: DRAGON_Y + Math.sin(time * 2) * 4, scale: 1.15, alpha: 1 };
  }
  const rise = Math.min(1, flyT / 1.6);
  const cruise = Math.max(0, Math.min(flyT - 1.6, 2.8));
  const away = Math.max(0, flyT - 4.4);
  const recede = Math.min(1, away / 4);
  const fade = Math.max(0, Math.min(1, (flyT - 8.2) / 1.8));
  return {
    x: DRAGON_X + cruise * 86 + recede * 30,
    y: DRAGON_Y - rise * 70 - cruise * 10 - recede * 96 + Math.sin(time * 2.1) * 7 * (1 - recede * 0.65),
    scale: (1.15 + rise * 0.1) * (1 - recede * 0.8),
    alpha: 1 - fade,
  };
}

export function drawDragon(
  ctx: CanvasRenderingContext2D,
  camX: number,
  time: number,
  flying: boolean,
  flyT: number,
): void {
  const pose = dragonPose(time, flying, flyT);
  ctx.save();
  ctx.translate(-camX, 0);
  ctx.globalAlpha = pose.alpha;
  drawRedDragon(ctx, pose.x, pose.y, time, flying, pose.scale);
  ctx.restore();
}

export function drawMalia(
  ctx: CanvasRenderingContext2D,
  player: Player,
  camX: number,
  time: number,
  riding = false,
  rideScale = 1,
  alpha = 1,
): void {
  const x = player.x + player.w / 2 - camX;
  const y = player.y + player.h;
  const moving = !riding && player.onGround && Math.abs(player.vx) > 8;
  const stride = moving ? Math.sin(player.walk) : 0;
  const bounce = riding ? 0 : moving ? Math.abs(Math.sin(player.walk)) * 1.6 : Math.sin(time * 2.2) * 0.4;
  const air = !riding && !player.onGround;
  const hairSway = riding
    ? -0.7 + Math.sin(time * 7) * 0.18
    : air
      ? -0.45 - player.vy * 0.0008
      : moving
        ? -0.32 + Math.sin(player.walk) * 0.1
        : Math.sin(time * 2.6) * 0.12;

  const backLeg = riding ? 0.12 : air ? 0.55 : -stride * 0.82;
  const frontLeg = riding ? 0.22 : air ? -0.35 : stride * 0.82;
  const backKnee = riding ? 0.35 : air ? 0.2 : Math.max(0, stride) * 0.7;
  const frontKnee = riding ? 0.45 : air ? 0.15 : Math.max(0, -stride) * 0.7;
  const farArm = riding ? 0.28 : air ? 0.92 : stride * 0.72;
  const nearArm = riding ? -0.38 : air ? -1.12 : -stride * 0.68;
  const lean = moving ? 0.12 : air ? 0.08 : 0;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y - bounce);
  ctx.scale((riding ? 1 : player.facing) * 1.12 * rideScale, 1.12 * rideScale);
  ctx.rotate(-lean);

  ctx.fillStyle = "rgba(20, 16, 24, 0.22)";
  ctx.beginPath();
  ctx.ellipse(0, 2 + bounce, 13, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  drawMaliaHair(ctx, hairSway, true);

  drawLeg(ctx, -1.6, -18, backLeg, backKnee, "#e0b090");
  drawArm(ctx, -3.6, -34.2, farArm, false, true);

  drawMaliaTorso(ctx);

  drawLeg(ctx, 1.8, -18, frontLeg, frontKnee, "#f3c7a4");
  drawArm(ctx, -1.8, -34.2, nearArm, true, false);

  ctx.fillStyle = "#f3c7a4";
  ctx.beginPath();
  ctx.arc(0, -46, 8.6, 0, Math.PI * 2);
  ctx.fill();

  drawMaliaHairBack(ctx, hairSway);
  drawMaliaHair(ctx, hairSway, false);

  ctx.fillStyle = "#3a2a28";
  ctx.beginPath();
  ctx.ellipse(-0.4, -46.2, 1.15, 1.45, 0, 0, Math.PI * 2);
  ctx.ellipse(4.4, -46.2, 1.15, 1.45, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(0.05, -46.6, 0.4, 0, Math.PI * 2);
  ctx.arc(4.85, -46.6, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e0b090";
  ctx.beginPath();
  ctx.ellipse(2.6, -44.6, 0.7, 0.9, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#c4846a";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(2.4, -43.2, 2.1, 0.2, Math.PI - 0.25);
  ctx.stroke();

  ctx.restore();
}

function drawMaliaHair(ctx: CanvasRenderingContext2D, sway: number, behind: boolean): void {
  ctx.save();
  ctx.translate(0, -47);
  ctx.rotate(sway * 0.16);

  if (behind) {
    ctx.fillStyle = "#c49a52";
    ctx.beginPath();
    ctx.moveTo(-8.6, -1);
    ctx.quadraticCurveTo(-11.2, 8, -8.4, 14 + sway * 2);
    ctx.quadraticCurveTo(-4.5, 11, -3.2, 4);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(8.4, -1);
    ctx.quadraticCurveTo(11, 8, 8.2, 13.5 - sway * 2);
    ctx.quadraticCurveTo(4.4, 10.5, 3.2, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  ctx.fillStyle = "#d4ae62";
  ctx.beginPath();
  ctx.moveTo(-9.2, 1.5);
  ctx.quadraticCurveTo(-10.2, -8.5, 0, -10.2);
  ctx.quadraticCurveTo(10.2, -8.5, 9.2, 1.5);
  ctx.quadraticCurveTo(7.4, -1.2, 5.2, -2.4);
  ctx.quadraticCurveTo(2.4, -5.6, 0.4, -3.2);
  ctx.quadraticCurveTo(-2.2, -6.2, -5.4, -2.2);
  ctx.quadraticCurveTo(-7.4, -0.6, -9.2, 1.5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#e8c878";
  ctx.beginPath();
  ctx.ellipse(-2.8, -6.6, 3.6, 2.2, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#b8894a";
  ctx.beginPath();
  ctx.ellipse(3.4, -5.8, 2.8, 1.8, 0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawMaliaTorso(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = "#f3c7a4";
  ctx.beginPath();
  ctx.moveTo(-1.4, -41.6);
  ctx.lineTo(2.6, -41.6);
  ctx.lineTo(2.2, -37.2);
  ctx.lineTo(-1.8, -37.2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#fffdf8";
  ctx.beginPath();
  ctx.moveTo(-4.4, -22.4);
  ctx.lineTo(5.2, -22.4);
  ctx.quadraticCurveTo(6.1, -19.4, 5.4, -16.6);
  ctx.lineTo(-4.2, -16.6);
  ctx.quadraticCurveTo(-5.1, -19.6, -4.4, -22.4);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#3faf62";
  ctx.beginPath();
  ctx.moveTo(-4.6, -37.4);
  ctx.quadraticCurveTo(-5.6, -30.2, -4.5, -22.2);
  ctx.lineTo(5.1, -22.2);
  ctx.quadraticCurveTo(7.4, -27.4, 6.6, -33.6);
  ctx.quadraticCurveTo(5.8, -38.2, 2.4, -38.6);
  ctx.quadraticCurveTo(-1.2, -39.1, -4.6, -37.4);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#2f8f4e";
  ctx.beginPath();
  ctx.moveTo(-4.5, -23.5);
  ctx.lineTo(5.3, -23.5);
  ctx.lineTo(5.2, -21.8);
  ctx.lineTo(-4.6, -21.8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#348f52";
  ctx.beginPath();
  ctx.moveTo(-4.6, -37.2);
  ctx.quadraticCurveTo(-5.5, -30, -4.4, -22.4);
  ctx.lineTo(-3.1, -22.4);
  ctx.quadraticCurveTo(-3.8, -30.2, -3.2, -37.1);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#57c878";
  ctx.beginPath();
  ctx.ellipse(-1.6, -34.5, 2.5, 3.3, -0.28, 0, Math.PI * 2);
  ctx.fill();
}

function drawMaliaHairBack(ctx: CanvasRenderingContext2D, sway: number): void {
  ctx.save();
  ctx.translate(0, -47);
  ctx.rotate(sway * 0.16);
  ctx.fillStyle = "#c49a52";
  ctx.beginPath();
  ctx.moveTo(1.4, -9.6);
  ctx.quadraticCurveTo(-6.8, -11.2, -10.8, -4.4);
  ctx.quadraticCurveTo(-12.4, 2.2, -10.2, 9.4);
  ctx.quadraticCurveTo(-8.6, 14.8 + sway * 1.8, -5.4, 13.2 + sway);
  ctx.quadraticCurveTo(-3.2, 8.4, -3.8, 2.2);
  ctx.quadraticCurveTo(-5.6, -2.8, -3.4, -6.8);
  ctx.quadraticCurveTo(-1.2, -9.4, 1.4, -9.6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#d4ae62";
  ctx.beginPath();
  ctx.moveTo(0.6, -8.8);
  ctx.quadraticCurveTo(-6.2, -10.2, -9.6, -3.8);
  ctx.quadraticCurveTo(-11.1, 2.4, -9.1, 8.6);
  ctx.quadraticCurveTo(-7.4, 12.4 + sway, -5.2, 10.6);
  ctx.quadraticCurveTo(-4.4, 6.2, -4.8, 1.4);
  ctx.quadraticCurveTo(-6.2, -3.2, -3.6, -6.6);
  ctx.quadraticCurveTo(-1.4, -8.6, 0.6, -8.8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#e8c878";
  ctx.beginPath();
  ctx.ellipse(-5.6, -6.4, 2.8, 1.8, -0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  angle: number,
  knee: number,
  color: string,
): void {
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.fillRect(-2.1, 0, 4.2, 9);
  ctx.translate(0, 9);
  ctx.rotate(knee);
  ctx.fillRect(-2, 0, 4, 8);
  ctx.beginPath();
  ctx.ellipse(1.2, 8.4, 3.6, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawArm(
  ctx: CanvasRenderingContext2D,
  shoulderX: number,
  shoulderY: number,
  angle: number,
  holdGame: boolean,
  far: boolean,
): void {
  ctx.save();
  ctx.translate(shoulderX, shoulderY);
  ctx.rotate(angle);
  ctx.fillStyle = far ? "#2f8a4c" : "#57c878";
  ctx.beginPath();
  ctx.ellipse(0, 3.1, far ? 1.7 : 2.05, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = far ? "#e0b090" : "#f3c7a4";
  ctx.beginPath();
  ctx.ellipse(0.15, 10.1, far ? 1.45 : 1.7, 4.3, 0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0.3, 14.4, far ? 1.55 : 1.8, 0, Math.PI * 2);
  ctx.fill();
  if (holdGame) {
    const handX = 0.3;
    const handY = 14.4;
    const phoneW = 8.6;
    const phoneH = 5.6;
    ctx.fillStyle = "#2b3348";
    ctx.fillRect(handX - phoneW / 2, handY - phoneH / 2, phoneW, phoneH);
    ctx.fillStyle = "#7dffb3";
    ctx.fillRect(handX - phoneW / 2 + 1.4, handY - phoneH / 2 + 1.15, 5.8, 3.1);
    ctx.fillStyle = "#f3c7a4";
    ctx.beginPath();
    ctx.arc(handX, handY, 1.85, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawParticles(
  ctx: CanvasRenderingContext2D,
  particles: Particle[],
  camX: number,
): void {
  ctx.save();
  ctx.translate(-camX, 0);
  for (const particle of particles) {
    ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

export function drawRain(ctx: CanvasRenderingContext2D, drops: RainDrop[], alpha = 1): void {
  if (alpha <= 0.01) return;
  ctx.strokeStyle = `rgba(230, 238, 245, ${0.45 * alpha})`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const drop of drops) {
    ctx.moveTo(drop.x, drop.y);
    ctx.lineTo(drop.x - 2, drop.y + drop.len);
  }
  ctx.stroke();
}

export function drawHud(
  ctx: CanvasRenderingContext2D,
  collected: number,
  total: number,
  region: Region,
  muted: boolean,
): void {
  ctx.fillStyle = "rgba(16, 18, 28, 0.62)";
  roundRect(ctx, 16, 16, 280, 62, 12);
  ctx.fill();

  ctx.fillStyle = "#fff8ea";
  ctx.font = "700 20px Trebuchet MS, sans-serif";
  ctx.fillText("Malia", 30, 40);
  ctx.font = "14px Trebuchet MS, sans-serif";
  ctx.fillStyle = "#f3e2c0";
  ctx.fillText(`${placeName(region)}  ·  ${greetingFor(region)}`, 30, 62);

  ctx.fillStyle = "rgba(16, 18, 28, 0.62)";
  roundRect(ctx, VIEW_W - 196, 16, 180, 42, 12);
  ctx.fill();
  ctx.fillStyle = "#fff8ea";
  ctx.font = "700 16px Trebuchet MS, sans-serif";
  ctx.fillText(`Keepsakes  ${collected}/${total}`, VIEW_W - 182, 42);

  ctx.fillStyle = "rgba(16, 18, 28, 0.62)";
  roundRect(ctx, VIEW_W - 268, 66, 252, 28, 10);
  ctx.fill();
  ctx.fillStyle = "#f3e2c0";
  ctx.font = "13px Trebuchet MS, sans-serif";
  ctx.fillText(muted ? "Music off  ·  M to unmute" : "♪  Collecting Little Pieces  ·  M to mute", VIEW_W - 256, 85);
}

export function drawOverlay(
  ctx: CanvasRenderingContext2D,
  mode: GameMode,
  collected: number,
  total: number,
  time: number,
  _muted: boolean,
  endT = 0,
): void {
  if (mode === "play") return;
  if (mode === "outro") {
    if (endT <= 0) return;
    ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(0.88, (endT / 1.6) * 0.88)})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    return;
  }

  const fadeIn = mode === "win" ? Math.min(1, Math.max(0, (endT - 1.2) / 0.9)) : 1;
  ctx.fillStyle = mode === "win" ? "rgba(0, 0, 0, 0.86)" : "rgba(10, 12, 22, 0.36)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.save();
  ctx.globalAlpha = fadeIn;
  ctx.textAlign = "center";
  if (mode === "title") {
    ctx.fillStyle = "#fff6e4";
    ctx.font = "700 64px Trebuchet MS, sans-serif";
    ctx.fillText("MALIA", VIEW_W / 2, 196);
    ctx.font = "24px Trebuchet MS, sans-serif";
    ctx.fillStyle = "#f4d7a4";
    ctx.fillText("Collecting Little Pieces", VIEW_W / 2, 236);
    ctx.font = "16px Trebuchet MS, sans-serif";
    ctx.fillStyle = "#e8eef6";
    ctx.fillText("There's a little bit of everywhere growing inside of me", VIEW_W / 2, 268);
    ctx.fillStyle = "#ffffff";
    ctx.font = "18px Trebuchet MS, sans-serif";
    const pulse = 0.65 + Math.sin(time * 3) * 0.35;
    ctx.globalAlpha = pulse;
    ctx.fillText("Press Enter, Space, or tap to start", VIEW_W / 2, 348);
    ctx.globalAlpha = 1;
    ctx.font = "14px Trebuchet MS, sans-serif";
    ctx.fillStyle = "#d5deea";
    ctx.fillText("Move with arrows or A D    Jump with W, Up, or Space    M mutes the song", VIEW_W / 2, 388);
  } else {
    ctx.fillStyle = "#fff6e4";
    ctx.font = "700 64px Trebuchet MS, sans-serif";
    ctx.fillText("MALIA", VIEW_W / 2, 188);
    ctx.globalAlpha = fadeIn * Math.min(1, Math.max(0, (endT - 1.8) / 0.7));
    ctx.font = "24px Trebuchet MS, sans-serif";
    ctx.fillStyle = "#f4d7a4";
    ctx.fillText("The world is getting bigger", VIEW_W / 2, 236);
    ctx.font = "20px Trebuchet MS, sans-serif";
    ctx.fillText("And so am I", VIEW_W / 2, 268);
    ctx.fillStyle = "#e8eef6";
    ctx.font = "16px Trebuchet MS, sans-serif";
    ctx.fillText(`Malia found ${collected} of ${total} keepsakes`, VIEW_W / 2, 308);
    ctx.fillText("Keep your head up, keep your heart open", VIEW_W / 2, 338);
    ctx.fillStyle = "#ffffff";
    ctx.font = "18px Trebuchet MS, sans-serif";
    ctx.fillText("Press R or tap to travel again", VIEW_W / 2, 372);
    ctx.font = "14px Trebuchet MS, sans-serif";
    ctx.fillStyle = "#d5deea";
    ctx.fillText("Song / Game by Mr. Robot", VIEW_W / 2, 404);
  }
  ctx.restore();
  ctx.textAlign = "left";
}

export function drawTouchHints(ctx: CanvasRenderingContext2D, visible: boolean): void {
  if (!visible) return;
  drawTouchButton(ctx, TOUCH_JUMP, "Jump");
  drawTouchButton(ctx, TOUCH_LEFT, "◀");
  drawTouchButton(ctx, TOUCH_RIGHT, "▶");
}

function drawTouchButton(
  ctx: CanvasRenderingContext2D,
  button: { x: number; y: number; w: number; h: number },
  label: string,
): void {
  ctx.fillStyle = "rgba(16, 18, 28, 0.42)";
  roundRect(ctx, button.x, button.y, button.w, button.h, 18);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 2;
  roundRect(ctx, button.x, button.y, button.w, button.h, 18);
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.font = "700 22px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(label, button.x + button.w / 2, button.y + button.h / 2 + 8);
  ctx.textAlign = "left";
}

function drawPlatform(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  kind: string,
  time: number,
  variant: number,
): void {
  if (kind === "ground") {
    const dry = variant === 1 ? "#e2c08a" : variant === 2 ? "#f0d2a0" : "#ebc992";
    const mid = variant === 1 ? "#d4ae74" : variant === 2 ? "#e4c08c" : "#ddb67c";
    const wet = variant === 1 ? "#b88958" : variant === 2 ? "#c9a06a" : "#c09460";
    const grass = variant === 1 ? "#2f9a62" : variant === 2 ? "#3cb56e" : "#34a868";
    const sand = ctx.createLinearGradient(x, y, x, y + h);
    sand.addColorStop(0, dry);
    sand.addColorStop(0.45, mid);
    sand.addColorStop(1, wet);
    ctx.fillStyle = sand;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = grass;
    ctx.fillRect(x, y, w, 7);
    ctx.fillStyle = "rgba(255, 244, 214, 0.28)";
    ctx.fillRect(x, y + 7, w, 5);
    for (let i = 0; i < Math.floor(w / 18); i += 1) {
      const sx = x + 10 + ((i * 37 + variant * 11) % Math.max(12, w - 20));
      const sy = y + 16 + ((i * 13 + variant * 7) % 28);
      ctx.fillStyle = i % 3 === 0 ? "rgba(168, 122, 72, 0.35)" : "rgba(255, 236, 196, 0.28)";
      ctx.beginPath();
      ctx.ellipse(sx, sy, 2.2 + (i % 3), 1.3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (variant === 1) {
      ctx.fillStyle = "#f4efe4";
      ctx.beginPath();
      ctx.ellipse(x + 28, y + 22, 5, 3.2, 0.4, 0, Math.PI * 2);
      ctx.ellipse(x + w - 40, y + 26, 4.2, 2.8, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff8a7a";
      ctx.beginPath();
      ctx.arc(x + w * 0.55, y + 20, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (variant === 2) {
      ctx.fillStyle = "#7dcea0";
      ctx.beginPath();
      ctx.ellipse(x + 34, y + 18, 8, 3, 0.2, 0, Math.PI * 2);
      ctx.ellipse(x + w - 48, y + 24, 7, 2.6, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(70, 140, 150, 0.22)";
    ctx.fillRect(x, y + h - 16, w, 16);
    return;
  }
  if (kind === "float") {
    const body = variant === 1 ? "#2aa8b0" : variant === 2 ? "#e07a6a" : "#c9844a";
    const top = variant === 1 ? "#7edce0" : variant === 2 ? "#f4b0a4" : "#efc27a";
    ctx.fillStyle = body;
    roundRect(ctx, x, y, w, h, 6);
    ctx.fill();
    ctx.fillStyle = top;
    ctx.fillRect(x + 4, y + 3, w - 8, 4);
    return;
  }
  if (kind === "stone") {
    ctx.fillStyle = variant === 1 ? "#5f675f" : variant === 2 ? "#7a8278" : "#6d756c";
    roundRect(ctx, x, y, w, h + 6, 5);
    ctx.fill();
    ctx.fillStyle = variant === 2 ? "#a8c98a" : "#8fbf78";
    ctx.fillRect(x + 3, y, w - 6, 6);
    if (variant === 1) {
      ctx.fillStyle = "#4e564e";
      ctx.fillRect(x + 10, y + 8, 8, 3);
    }
    return;
  }
  if (kind === "roof") {
    ctx.fillStyle = variant === 1 ? "#23283c" : variant === 2 ? "#313852" : "#2a3148";
    ctx.fillRect(x, y, w, h <= 16 ? h + 10 : h + 70);
    ctx.fillStyle = variant === 1 ? "#3d6fd4" : variant === 2 ? "#e0b04a" : "#d4534a";
    ctx.fillRect(x - 4, y, w + 8, 8);
    if (h > 16) {
      for (let i = 12; i < w - 10; i += 28) {
        const lit = Math.sin(time * 2.2 + x * 0.05 + i) > -0.15;
        ctx.fillStyle = lit ? "#f0c36a" : "#3a425c";
        ctx.fillRect(x + i, y + 22, 10, 12);
      }
      ctx.fillStyle = variant === 2 ? "#7ad7ff" : "#ff7a59";
      ctx.globalAlpha = 0.55 + Math.sin(time * 3 + x) * 0.25;
      ctx.fillRect(x + 8, y + 42, 18, 8);
      ctx.globalAlpha = 1;
    }
    return;
  }
  if (kind === "piano") {
    const keys = 8;
    const keyW = w / keys;
    for (let i = 0; i < keys; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? "#f4f0e6" : "#d9d2c4";
      ctx.fillRect(x + i * keyW, y, keyW - 1, 28);
    }
    ctx.fillStyle = variant === 1 ? "#2a2030" : "#1b1b1f";
    for (let i = 0; i < keys - 1; i += 1) {
      if (i === 2 || i === 6) continue;
      ctx.fillRect(x + i * keyW + keyW * 0.65, y, keyW * 0.4, 16);
    }
    return;
  }
  ctx.fillStyle = variant === 1 ? "#456b42" : variant === 2 ? "#5b8650" : "#4f7a4a";
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 10);
  ctx.quadraticCurveTo(x + w / 2, y - 8, x + w, y + 10);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = variant === 2 ? "#86b56a" : "#6ea35d";
  ctx.fillRect(x, y + 8, w, 8);
  if (variant === 1) {
    ctx.fillStyle = "#6a7068";
    ctx.fillRect(x + 16, y + 18, 14, 6);
  }
}

function drawPalm(ctx: CanvasRenderingContext2D, x: number, ground: number, time: number, variant: number): void {
  const sway = Math.sin(time * 1.4 + x) * (variant === 2 ? 8 : 6);
  const height = variant === 1 ? 128 : variant === 2 ? 164 : 148;
  const lean = variant === 1 ? 8 : variant === 2 ? 18 : 14;
  ctx.fillStyle = "rgba(40, 50, 30, 0.16)";
  ctx.beginPath();
  ctx.ellipse(x + 6, ground + 2, 24, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#7a4e2c";
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, ground);
  ctx.quadraticCurveTo(x + lean, ground - height * 0.48, x + sway, ground - height);
  ctx.stroke();
  ctx.strokeStyle = "#9a6840";
  ctx.lineWidth = 2.4;
  for (let i = 1; i <= 8; i += 1) {
    const t = i / 10;
    const u = 1 - t;
    const px = u * u * x + 2 * u * t * (x + lean) + t * t * (x + sway);
    const py = u * u * ground + 2 * u * t * (ground - height * 0.48) + t * t * (ground - height);
    const tx = 2 * u * lean + 2 * t * (sway - lean);
    const ty = 2 * u * (-height * 0.48) + 2 * t * (-height + height * 0.48);
    const len = Math.hypot(tx, ty) || 1;
    const nx = -ty / len;
    const ny = tx / len;
    ctx.beginPath();
    ctx.moveTo(px - nx * 5, py - ny * 5);
    ctx.lineTo(px + nx * 5, py + ny * 5);
    ctx.stroke();
  }

  const crownX = x + sway;
  const crownY = ground - height;
  ctx.fillStyle = "#6b4424";
  ctx.beginPath();
  ctx.arc(crownX - 7, crownY + 8, 4.4, 0, Math.PI * 2);
  ctx.arc(crownX + 6, crownY + 9, 4.1, 0, Math.PI * 2);
  ctx.arc(crownX, crownY + 13, 3.8, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 7; i += 1) {
    const angle = -2.55 + i * 0.72 + Math.sin(time * 1.6 + i) * 0.04;
    ctx.save();
    ctx.translate(crownX, crownY);
    ctx.rotate(angle);
    ctx.fillStyle = i % 2 === 0 ? "#2f8a4a" : "#3aa35a";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(26, -14, 56, -2);
    ctx.quadraticCurveTo(28, 10, 0, 3);
    ctx.fill();
    ctx.strokeStyle = "#246b38";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.quadraticCurveTo(26, -3, 50, 0);
    ctx.stroke();
    ctx.restore();
  }
}

function drawStandingStone(ctx: CanvasRenderingContext2D, x: number, y: number, variant: number): void {
  const h = variant === 1 ? 52 : variant === 2 ? 76 : 64;
  const w = variant === 2 ? 18 : 22;
  ctx.fillStyle = variant === 1 ? "#6d756c" : variant === 2 ? "#8b938c" : "#7d8680";
  roundRect(ctx, x, y - h, w, h, 5);
  ctx.fill();
  if (variant === 2) {
    ctx.fillStyle = "#6ea35d";
    ctx.fillRect(x + 3, y - h, w - 6, 5);
  }
}

function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, variant: number): void {
  const pulse = 1 + Math.sin(time * 5 + x) * 0.08;
  const fill = variant === 1 ? "#ff8a5d" : variant === 2 ? "#ff6bb5" : "#ff5d86";
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = "rgba(255, 90, 130, 0.28)";
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-12, 1, -10, -8, 0, -3);
  ctx.bezierCurveTo(10, -8, 12, 1, 0, 8);
  ctx.fill();
  ctx.fillStyle = "#ffd0dc";
  ctx.beginPath();
  ctx.ellipse(-3.2, -2.4, 2.2, 1.4, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawNote(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, variant: number): void {
  const sway = Math.sin(time * 3 + x) * 0.18;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);
  ctx.fillStyle = "rgba(122, 215, 255, 0.28)";
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = variant === 1 ? "#f0c36a" : variant === 2 ? "#c9a0ff" : "#5ec8f0";
  ctx.beginPath();
  ctx.ellipse(-3, 5, 4.2, 3.1, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-0.2, -8, 2.2, 13);
  ctx.beginPath();
  ctx.moveTo(2, -8);
  ctx.quadraticCurveTo(9, -7, 8, -1);
  ctx.lineTo(6.2, -1);
  ctx.quadraticCurveTo(7, -5, 2, -5.4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawLetter(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, variant: number): void {
  const tilt = Math.sin(time * 2.4 + x) * 0.12;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = "rgba(244, 224, 138, 0.28)";
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = variant === 1 ? "#ffe4ef" : variant === 2 ? "#e8f4ff" : "#fff4d8";
  roundRect(ctx, -8, -6, 16, 12, 2);
  ctx.fill();
  ctx.strokeStyle = "#d4b56a";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-8, -6);
  ctx.lineTo(0, 1);
  ctx.lineTo(8, -6);
  ctx.stroke();
  ctx.fillStyle = "#ff6b8a";
  ctx.beginPath();
  ctx.moveTo(0, 2.4);
  ctx.bezierCurveTo(-2.6, 0.4, -2.2, -2, 0, -0.6);
  ctx.bezierCurveTo(2.2, -2, 2.6, 0.4, 0, 2.4);
  ctx.fill();
  ctx.restore();
}

function drawRedDragon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  flying: boolean,
  scale: number,
): void {
  const flap = Math.sin(time * (flying ? 7 : 2.4)) * (flying ? 22 : 10);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.fillStyle = "rgba(40, 12, 16, 0.22)";
  ctx.beginPath();
  ctx.ellipse(0, 28, 34, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  drawDragonWing(ctx, -4, -6, flap * 0.7, flying, true);
  ctx.fillStyle = "#b4232e";
  ctx.beginPath();
  ctx.ellipse(0, 2, 34, 16, -0.08, 0, Math.PI * 2);
  ctx.fill();
  drawDragonWing(ctx, 2, -8, flap, flying, false);

  ctx.strokeStyle = "#9d1f2a";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-28, 4);
  ctx.quadraticCurveTo(-58, 16 + Math.sin(time * 3) * 4, -78, -6);
  ctx.quadraticCurveTo(-86, -18, -72, -22);
  ctx.stroke();
  ctx.fillStyle = "#c42b34";
  ctx.beginPath();
  ctx.moveTo(-72, -22);
  ctx.lineTo(-84, -30);
  ctx.lineTo(-70, -16);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#e8b15a";
  ctx.beginPath();
  ctx.ellipse(2, 8, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#8e1b24";
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.ellipse(-16 + i * 8, -2, 3.2, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#c42b34";
  ctx.beginPath();
  ctx.moveTo(22, -4);
  ctx.quadraticCurveTo(38, -22, 54, -16);
  ctx.quadraticCurveTo(68, -12, 74, -6);
  ctx.lineTo(62, -2);
  ctx.quadraticCurveTo(48, 6, 24, 8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#f0d27a";
  ctx.beginPath();
  ctx.moveTo(40, -18);
  ctx.lineTo(36, -32);
  ctx.lineTo(46, -18);
  ctx.moveTo(50, -16);
  ctx.lineTo(54, -30);
  ctx.lineTo(58, -14);
  ctx.fill();

  ctx.fillStyle = "#fff4c8";
  ctx.beginPath();
  ctx.ellipse(52, -12, 4.2, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2a120c";
  ctx.beginPath();
  ctx.ellipse(53.2, -12, 1.5, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#7a1820";
  ctx.beginPath();
  ctx.moveTo(70, -7);
  ctx.lineTo(78, -5);
  ctx.lineTo(70, -3);
  ctx.fill();

  ctx.fillStyle = "#8e1b24";
  ctx.fillRect(-12, 14, 6, 12);
  ctx.fillRect(10, 14, 6, 12);
  ctx.fillStyle = "#f0d27a";
  ctx.fillRect(-14, 24, 10, 3);
  ctx.fillRect(8, 24, 10, 3);

  if (flying && Math.sin(time * 5) > 0.35) {
    ctx.fillStyle = "rgba(255, 140, 48, 0.8)";
    ctx.beginPath();
    ctx.moveTo(76, -6);
    ctx.quadraticCurveTo(98, -14, 112, -4);
    ctx.quadraticCurveTo(96, 2, 76, -2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 220, 110, 0.85)";
    ctx.beginPath();
    ctx.moveTo(76, -5);
    ctx.quadraticCurveTo(92, -10, 102, -4);
    ctx.quadraticCurveTo(90, -1, 76, -3);
    ctx.fill();
  }

  ctx.restore();
}

function drawDragonWing(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  flap: number,
  flying: boolean,
  behind: boolean,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(behind ? 0.82 : 1, behind ? 0.82 : 1);
  ctx.fillStyle = behind ? "#8e1b24" : flying ? "#e24b52" : "#c42b34";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-18, -22 - flap, -8, -48 - flap);
  ctx.quadraticCurveTo(16, -40 - flap, 34, -18 - flap * 0.3);
  ctx.quadraticCurveTo(22, -8, 8, -2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = behind ? "#6d141c" : "#8e1b24";
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(1, -2);
  ctx.lineTo(-6, -42 - flap);
  ctx.moveTo(1, -2);
  ctx.lineTo(14, -34 - flap);
  ctx.moveTo(1, -2);
  ctx.lineTo(28, -16 - flap * 0.3);
  ctx.stroke();
  ctx.restore();
}

function drawSun(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(time * 0.15);
  ctx.strokeStyle = "rgba(255, 214, 110, 0.55)";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    const inner = 40;
    const outer = 56 + Math.sin(time * 2 + i) * 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
    ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
    ctx.stroke();
  }
  ctx.restore();

  const glow = ctx.createRadialGradient(x, y, 10, x, y, 72);
  glow.addColorStop(0, "rgba(255, 236, 170, 0.55)");
  glow.addColorStop(1, "rgba(255, 214, 110, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 72, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffd36a";
  ctx.beginPath();
  ctx.arc(x, y, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffe7a0";
  ctx.beginPath();
  ctx.arc(x - 8, y - 8, 11, 0, Math.PI * 2);
  ctx.fill();
}

function drawMoon(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = "rgba(243, 237, 210, 0.18)";
  ctx.beginPath();
  ctx.arc(x, y, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f3edd2";
  ctx.beginPath();
  ctx.arc(x, y, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e4d7b0";
  ctx.beginPath();
  ctx.arc(x - 6, y + 4, 4, 0, Math.PI * 2);
  ctx.arc(x + 3, y - 7, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1a2140";
  ctx.beginPath();
  ctx.arc(x + 8, y - 4, 18, 0, Math.PI * 2);
  ctx.fill();
}

function drawStars(ctx: CanvasRenderingContext2D, camX: number, time: number): void {
  ctx.fillStyle = "#f7f1d2";
  for (let i = 0; i < 28; i += 1) {
    const x = ((i * 97 - camX * 0.15) % VIEW_W + VIEW_W) % VIEW_W;
    const y = 24 + ((i * 37) % 160);
    ctx.globalAlpha = 0.4 + Math.sin(time * 2 + i) * 0.3;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number): void {
  ctx.fillStyle = "rgba(255,255,255,0.28)";
  ctx.beginPath();
  ctx.ellipse(x, y + 4 * scale, 38 * scale, 12 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.62)";
  ctx.beginPath();
  ctx.ellipse(x, y, 34 * scale, 14 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 22 * scale, y + 2, 24 * scale, 12 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 20 * scale, y + 3, 20 * scale, 11 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 6 * scale, y - 8 * scale, 16 * scale, 10 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHawaiiWater(ctx: CanvasRenderingContext2D, camX: number, time: number): void {
  const shores = platforms
    .filter((platform) => platform.region === "hawaii" && platform.kind === "ground")
    .sort((a, b) => a.x - b.x);

  for (let i = 0; i < shores.length - 1; i += 1) {
    const left = shores[i].x + shores[i].w;
    const right = shores[i + 1].x;
    if (right <= left) continue;
    if (right < camX - 20 || left > camX + VIEW_W + 20) continue;
    const water = ctx.createLinearGradient(0, 478, 0, VIEW_H);
    water.addColorStop(0, "#3ec4d4");
    water.addColorStop(0.45, "#1f9fbe");
    water.addColorStop(1, "#167a9a");
    ctx.fillStyle = water;
    ctx.fillRect(left, 478, right - left, VIEW_H - 478);
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = left; x <= right; x += 10) {
      const y = 492 + Math.sin(time * 2.6 + x * 0.08) * 3;
      ctx.moveTo(x, y);
      ctx.lineTo(x + 6, y);
    }
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(32, 168, 196, 0.72)";
  ctx.beginPath();
  ctx.moveTo(camX - 20, VIEW_H);
  ctx.lineTo(camX - 20, 508);
  for (let x = camX - 20; x <= camX + VIEW_W + 20; x += 14) {
    ctx.lineTo(x, 506 + Math.sin(time * 2.2 + x * 0.05) * 4);
  }
  ctx.lineTo(camX + VIEW_W + 20, VIEW_H);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = camX - 10; x <= camX + VIEW_W + 10; x += 16) {
    const y = 510 + Math.sin(time * 2.5 + x * 0.06) * 3;
    ctx.moveTo(x, y);
    ctx.lineTo(x + 9, y);
  }
  ctx.stroke();
}

function drawOcean(ctx: CanvasRenderingContext2D, time: number, camX: number): void {
  ctx.fillStyle = "rgba(28, 150, 184, 0.62)";
  ctx.beginPath();
  ctx.moveTo(0, 478);
  for (let x = 0; x <= VIEW_W; x += 16) {
    ctx.lineTo(x, 478 + Math.sin(time * 2 + x * 0.04) * 4);
  }
  ctx.lineTo(VIEW_W, VIEW_H);
  ctx.lineTo(0, VIEW_H);
  ctx.fill();

  ctx.strokeStyle = "rgba(255,255,255,0.4)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= VIEW_W; x += 18) {
    const y = 490 + Math.sin(time * 2.4 + x * 0.05) * 3;
    ctx.moveTo(x, y);
    ctx.lineTo(x + 10, y);
  }
  ctx.stroke();

  const boatX = wrapX(220 - camX * 0.12 + Math.sin(time * 0.6) * 18);
  const boatY = 492 + Math.sin(time * 1.8) * 3;
  ctx.fillStyle = "#f4efe4";
  ctx.beginPath();
  ctx.moveTo(boatX, boatY);
  ctx.lineTo(boatX + 28, boatY);
  ctx.lineTo(boatX + 22, boatY + 8);
  ctx.lineTo(boatX + 6, boatY + 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#e85d4c";
  ctx.beginPath();
  ctx.moveTo(boatX + 14, boatY);
  ctx.lineTo(boatX + 14, boatY - 16);
  ctx.lineTo(boatX + 24, boatY - 4);
  ctx.closePath();
  ctx.fill();
}

function drawTokyoSkyline(ctx: CanvasRenderingContext2D, camX: number, time: number): void {
  for (let i = 0; i < 12; i += 1) {
    const x = ((i * 90 - camX * 0.25) % (VIEW_W + 90) + (VIEW_W + 90)) % (VIEW_W + 90) - 40;
    const h = 80 + (i % 5) * 28;
    ctx.fillStyle = "#1a2038";
    ctx.fillRect(x, 470 - h, 54, h);
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 2; col += 1) {
        const lit = Math.sin(time * 1.7 + i * 1.3 + row * 2 + col) > -0.2;
        ctx.fillStyle = lit ? (i % 3 === 0 ? "#7ad7ff" : "#f0c36a") : "#2a314c";
        ctx.fillRect(x + 10 + col * 18, 486 - h + row * 18, 8, 8);
      }
    }
    if (i % 4 === 0) {
      ctx.fillStyle = `rgba(255, 92, 138, ${0.45 + Math.sin(time * 4 + i) * 0.3})`;
      ctx.fillRect(x + 8, 470 - h - 10, 38, 8);
    }
  }
}

function drawHawaiiSurfers(ctx: CanvasRenderingContext2D, time: number, camX: number): void {
  for (let i = 0; i < 3; i += 1) {
    const wind = i !== 1;
    const speed = wind ? 38 + i * 8 : 52;
    const x = ((time * speed + i * 280 - camX * 0.08) % (VIEW_W + 160) + (VIEW_W + 160)) % (VIEW_W + 160) - 80;
    const y = 466 + Math.sin(time * 2.2 + i) * 3;
    ctx.fillStyle = "#f4efe4";
    ctx.beginPath();
    ctx.ellipse(x, y + 8, 16, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f3c7a4";
    ctx.beginPath();
    ctx.arc(x - 2, y - 2, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i === 0 ? "#ff6b8a" : i === 1 ? "#3d6fd4" : "#f0c36a";
    ctx.fillRect(x - 5, y + 1, 7, 8);
    if (wind) {
      ctx.fillStyle = i === 0 ? "#7ad7ff" : "#fff6e4";
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 2);
      ctx.lineTo(x + 4, y - 22);
      ctx.lineTo(x + 18, y - 4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#2b3348";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x + 3, y + 4);
      ctx.lineTo(x + 4, y - 22);
      ctx.stroke();
    } else {
      ctx.strokeStyle = "#2b3348";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x - 8, y + 2);
      ctx.lineTo(x + 10, y - 6);
      ctx.stroke();
    }
  }
}

function drawTokyoTrain(ctx: CanvasRenderingContext2D, time: number): void {
  const x = ((time * 70) % (VIEW_W + 180)) - 160;
  const y = 448;
  ctx.fillStyle = "#dfe7f2";
  roundRect(ctx, x, y, 132, 16, 4);
  ctx.fill();
  ctx.fillStyle = "#7ad7ff";
  for (let i = 0; i < 5; i += 1) {
    ctx.fillRect(x + 10 + i * 24, y + 4, 14, 7);
  }
  ctx.fillStyle = "#ff6b8a";
  ctx.fillRect(x + 124, y + 5, 5, 6);
}

function drawCityTraffic(ctx: CanvasRenderingContext2D, camX: number, time: number): void {
  const span = VIEW_W + 140;
  const cars = [
    { speed: 48, offset: 40, y: 508, dir: 1 as const, kind: "kei" as const, color: "#ff8fab" },
    { speed: 38, offset: 260, y: 512, dir: -1 as const, kind: "kei" as const, color: "#7ad7ff" },
    { speed: 32, offset: 520, y: 506, dir: 1 as const, kind: "carrier" as const, color: "#f0c36a" },
    { speed: 44, offset: 760, y: 510, dir: -1 as const, kind: "kei" as const, color: "#b8f2c8" },
  ];
  for (const car of cars) {
    const travel = (time * car.speed + car.offset) % span;
    const x = car.dir === 1 ? camX + travel - 50 : camX + VIEW_W - travel + 10;
    if (car.kind === "carrier") drawCityCarrier(ctx, x, car.y, car.dir, car.color);
    else drawKeiCar(ctx, x, car.y, car.dir, car.color);
  }
}

function drawKeiCar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: 1 | -1,
  color: string,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.fillStyle = color;
  roundRect(ctx, -16, -8, 32, 12, 4);
  ctx.fill();
  ctx.fillStyle = "#dfe7f2";
  roundRect(ctx, -8, -13, 16, 8, 3);
  ctx.fill();
  ctx.fillStyle = "#7ad7ff";
  ctx.fillRect(-6, -12, 5, 5);
  ctx.fillRect(1, -12, 5, 5);
  ctx.fillStyle = "#1a1f2c";
  ctx.beginPath();
  ctx.arc(-9, 5, 3.2, 0, Math.PI * 2);
  ctx.arc(9, 5, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff6e4";
  ctx.fillRect(13, -4, 3, 3);
  ctx.restore();
}

function drawCityCarrier(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: 1 | -1,
  color: string,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.fillStyle = color;
  roundRect(ctx, -22, -14, 28, 18, 3);
  ctx.fill();
  ctx.fillStyle = "#f4efe4";
  roundRect(ctx, 4, -10, 16, 14, 3);
  ctx.fill();
  ctx.fillStyle = "#7ad7ff";
  ctx.fillRect(8, -8, 8, 6);
  ctx.fillStyle = "#1a1f2c";
  ctx.beginPath();
  ctx.arc(-12, 5, 3.4, 0, Math.PI * 2);
  ctx.arc(12, 5, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ff8fab";
  ctx.fillRect(-18, -11, 8, 5);
  ctx.restore();
}

function drawWelshHills(ctx: CanvasRenderingContext2D, camX: number, time: number): void {
  ctx.fillStyle = "#6f8d6c";
  ctx.beginPath();
  ctx.moveTo(0, 450);
  for (let x = 0; x <= VIEW_W; x += 20) {
    ctx.lineTo(x, 410 + Math.sin((x + camX * 0.12 + time * 8) * 0.01) * 18);
  }
  ctx.lineTo(VIEW_W, VIEW_H);
  ctx.lineTo(0, VIEW_H);
  ctx.fill();

  ctx.fillStyle = "#7f9a78";
  ctx.beginPath();
  ctx.moveTo(0, 430);
  for (let x = 0; x <= VIEW_W; x += 20) {
    ctx.lineTo(x, 390 + Math.sin((x + camX * 0.2) * 0.01) * 24);
  }
  ctx.lineTo(VIEW_W, VIEW_H);
  ctx.lineTo(0, VIEW_H);
  ctx.fill();
}

function drawMedievalBattle(ctx: CanvasRenderingContext2D, camX: number, time: number): void {
  const groups = [
    { x: 140, y: 418, phase: 0 },
    { x: 430, y: 408, phase: 1.4 },
    { x: 740, y: 422, phase: 2.6 },
  ];
  for (const group of groups) {
    const x = wrapX(group.x - camX * 0.16);
    drawKnightFight(ctx, x - 28, group.y, time, group.phase, 1, "#c9a056", "#8f1f1f");
    drawKnightFight(ctx, x - 10, group.y + 2, time, group.phase + 0.8, 1, "#d9dee8", "#8f1f1f");
    drawKnightFight(ctx, x + 12, group.y + 2, time, group.phase + 0.4, -1, "#7f9a78", "#2b4c7e");
    drawKnightFight(ctx, x + 30, group.y, time, group.phase + 1.1, -1, "#c9a056", "#2b4c7e");
  }
}

function drawKnightFight(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  phase: number,
  facing: 1 | -1,
  tunic: string,
  shield: string,
): void {
  const swing = Math.sin(time * 7 + phase) * 0.7;
  const bob = Math.abs(Math.sin(time * 7 + phase)) * 1.4;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing * 1.35, 1.35);
  ctx.fillStyle = "#3d465c";
  ctx.fillRect(-4, -8, 8, 10);
  ctx.fillStyle = tunic;
  ctx.fillRect(-5, -16, 10, 9);
  ctx.fillStyle = "#d9dee8";
  ctx.beginPath();
  ctx.arc(0, -20, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#8b93a7";
  ctx.fillRect(-4.5, -22, 9, 3);
  ctx.fillStyle = shield;
  ctx.fillRect(-9, -15, 4, 8);
  ctx.save();
  ctx.translate(5, -14);
  ctx.rotate(-0.9 + swing);
  ctx.strokeStyle = "#e8edf5";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(12, 0);
  ctx.stroke();
  ctx.strokeStyle = "#c9a056";
  ctx.beginPath();
  ctx.moveTo(0, -2);
  ctx.lineTo(0, 2);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function drawBirds(ctx: CanvasRenderingContext2D, time: number, camX: number, color: string): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 4; i += 1) {
    const x = wrapX(80 + i * 170 - camX * 0.05 + time * (18 + i * 4));
    const y = 70 + i * 16 + Math.sin(time * 2 + i) * 8;
    const flap = Math.sin(time * 8 + i) * 4;
    ctx.beginPath();
    ctx.moveTo(x - 7, y + flap);
    ctx.quadraticCurveTo(x, y - 3, x + 7, y + flap);
    ctx.stroke();
  }
}

function drawShootingStar(ctx: CanvasRenderingContext2D, time: number): void {
  const cycle = time % 7;
  if (cycle > 1.1) return;
  const x = 120 + cycle * 280;
  const y = 40 + cycle * 50;
  ctx.strokeStyle = "rgba(255, 246, 214, 0.8)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - 28, y - 10);
  ctx.stroke();
}

function drawGrass(ctx: CanvasRenderingContext2D, time: number): void {
  ctx.strokeStyle = "#5f8f52";
  ctx.lineWidth = 2;
  for (const platform of platforms) {
    if (platform.kind !== "hill") continue;
    for (let x = platform.x + 14; x < platform.x + platform.w - 14; x += 20) {
      const sway = Math.sin(time * 2 + x * 0.05) * 3;
      ctx.beginPath();
      ctx.moveTo(x, platform.y + 10);
      ctx.quadraticCurveTo(x + sway, platform.y - 2, x + sway * 1.3, platform.y - 10);
      ctx.stroke();
    }
  }
}

function drawNpc(ctx: CanvasRenderingContext2D, npc: Npc, time: number): void {
  const bob = Math.sin(time * 2 + npc.x * 0.01) * 1.2;
  ctx.save();
  ctx.translate(npc.x, npc.y - bob);
  ctx.scale(npc.facing * 1.18, 1.18);

  ctx.fillStyle = "rgba(20, 16, 24, 0.18)";
  ctx.beginPath();
  ctx.ellipse(0, 2, 10, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  const shirt =
    npc.kind === "mother" ? "#f4efe4" :
    npc.kind === "pianist" ? "#2b3348" :
    npc.kind === "taiko" ? "#c44536" :
    npc.kind === "singer" ? "#6d8f62" :
    npc.kind === "ukulele" ? "#f0c36a" :
    npc.kind === "cityFriend" ? "#7ad7ff" :
    "#ff8a6a";
  const hair =
    npc.kind === "mother" ? "#6b4a32" :
    npc.kind === "singer" ? "#3d2a22" :
    "#2b211c";

  const hawaii = npc.kind === "beachFriend" || npc.kind === "ukulele";
  const city = npc.kind === "cityFriend" || npc.kind === "taiko" || npc.kind === "pianist";
  const grass = npc.kind === "singer" || npc.kind === "mother";

  if (grass) {
    ctx.fillStyle = npc.kind === "mother" ? "#c44536" : "#3d6fd4";
    ctx.beginPath();
    ctx.moveTo(-6, -30);
    ctx.quadraticCurveTo(-16, -18, -12, -4);
    ctx.lineTo(-4, -8);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = "#f3c7a4";
  ctx.fillRect(-5, -16, 3.5, 14);
  ctx.fillRect(1.5, -16, 3.5, 14);

  ctx.fillStyle = shirt;
  ctx.fillRect(-7, -32, 14, 16);

  const arm = Math.sin(time * 3 + npc.x) * 0.35;
  ctx.save();
  ctx.translate(7, -30);
  ctx.rotate(npc.kind === "beachFriend" || npc.kind === "cityFriend" ? -0.8 + arm : arm);
  ctx.fillStyle = "#f3c7a4";
  ctx.fillRect(-1.5, 0, 3, 10);
  if (city) {
    ctx.fillStyle = "#7dffb3";
    ctx.fillRect(-1.2, 8, 2.4, 10);
    ctx.fillStyle = "rgba(125, 255, 179, 0.45)";
    ctx.fillRect(-2.2, 8, 4.4, 10);
  }
  ctx.restore();

  if (city) {
    ctx.save();
    ctx.translate(-7, -30);
    ctx.rotate(0.7 - arm);
    ctx.fillStyle = "#f3c7a4";
    ctx.fillRect(-1.5, 0, 3, 10);
    ctx.fillStyle = "#ff7ad9";
    ctx.fillRect(-1.2, 8, 2.4, 10);
    ctx.fillStyle = "rgba(255, 122, 217, 0.45)";
    ctx.fillRect(-2.2, 8, 4.4, 10);
    ctx.restore();
  }

  ctx.fillStyle = "#f3c7a4";
  ctx.beginPath();
  ctx.arc(0, -38, 6.5, 0, Math.PI * 2);
  ctx.fill();
  if (grass) {
    ctx.fillStyle = "#c5ced8";
    ctx.beginPath();
    ctx.arc(0, -40, 7.4, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-7.4, -40, 14.8, 5);
    ctx.fillStyle = "#8b97a6";
    ctx.fillRect(-7.4, -36.2, 14.8, 1.6);
    ctx.fillStyle = "#2b3348";
    ctx.fillRect(-4.6, -38.6, 9.2, 1.8);
  } else {
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.arc(0, -40, 7, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#3a2a28";
  ctx.beginPath();
  ctx.arc(-2, -38, 0.9, 0, Math.PI * 2);
  ctx.arc(2.2, -38, 0.9, 0, Math.PI * 2);
  ctx.fill();

  if (hawaii) {
    const colors = ["#ff6b8a", "#f0c36a", "#ff8a6a", "#fff6e4", "#ff6b8a", "#f0c36a", "#ff8a6a"];
    for (let i = 0; i < colors.length; i += 1) {
      const t = i / (colors.length - 1);
      const x = -8 + t * 16;
      const y = -30 + Math.sin(t * Math.PI) * 8;
      ctx.fillStyle = colors[i];
      ctx.beginPath();
      ctx.arc(x, y, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff6e4";
      ctx.beginPath();
      ctx.arc(x, y, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (npc.kind === "ukulele") {
    ctx.fillStyle = "#c9844a";
    ctx.beginPath();
    ctx.ellipse(10, -22, 6, 4, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(8, -30, 2, 10);
  }
  if (npc.kind === "taiko") {
    ctx.fillStyle = "#8a3a28";
    ctx.beginPath();
    ctx.ellipse(12, -18, 8, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#f0d7a4";
    ctx.beginPath();
    ctx.moveTo(4, -28);
    ctx.lineTo(10, -20);
    ctx.stroke();
  }
  if (npc.kind === "pianist") {
    ctx.fillStyle = "#f4f0e6";
    ctx.fillRect(8, -16, 16, 4);
  }
  if (npc.kind === "singer") {
    ctx.strokeStyle = "#f4efe4";
    ctx.beginPath();
    ctx.arc(8, -36, 3 + Math.sin(time * 6) * 0.6, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

export type IceCreamPhase = "idle" | "talk" | "lift" | "run" | "gone";

export interface IceCreamScene {
  phase: IceCreamPhase;
  bucketX: number;
  leftX: number;
  rightX: number;
  lift: number;
  run: number;
}

export function drawIceCreamScene(
  ctx: CanvasRenderingContext2D,
  scene: IceCreamScene,
  camX: number,
  time: number,
): void {
  if (scene.phase === "gone") return;
  const ground = 470;
  const liftY = scene.lift * 28;
  const running = scene.phase === "run";
  ctx.save();
  ctx.translate(-camX, 0);
  drawSpyPickle(ctx, scene.leftX, ground, time, scene.lift, running, scene.run, 1);
  drawSpyPickle(ctx, scene.rightX, ground, time + 0.7, scene.lift, running, scene.run + 0.4, -1);
  drawSnelgroveBucket(ctx, scene.bucketX, ground - liftY, time, scene.lift);
  ctx.restore();
}

export interface BombScene {
  x: number;
  y: number;
  clicks: number;
  timer: number;
  falling: boolean;
  fallY: number;
  gone: boolean;
  button: { x: number; y: number; w: number; h: number } | null;
}

export function bombButtonShake(time: number): { x: number; y: number; rot: number } {
  return {
    x: Math.sin(time * 42) * 5.5 + Math.sin(time * 71) * 2.8,
    y: Math.cos(time * 53) * 4.2 + Math.sin(time * 33) * 2.2,
    rot: Math.sin(time * 38) * 0.14,
  };
}

export function drawBombScene(
  ctx: CanvasRenderingContext2D,
  bomb: BombScene,
  camX: number,
  time: number,
): void {
  if (bomb.gone) return;
  ctx.save();
  ctx.translate(-camX, 0);
  const y = bomb.y + bomb.fallY;
  ctx.fillStyle = "rgba(20, 16, 24, 0.22)";
  ctx.beginPath();
  ctx.ellipse(bomb.x, bomb.y + 4, 28, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2b3348";
  ctx.beginPath();
  ctx.arc(bomb.x, y - 38, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3d465c";
  ctx.beginPath();
  ctx.arc(bomb.x - 10, y - 48, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1a1f2c";
  ctx.fillRect(bomb.x - 8, y - 78, 16, 12);
  ctx.strokeStyle = "#c9a056";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bomb.x + 6, y - 76);
  ctx.quadraticCurveTo(bomb.x + 22, y - 92, bomb.x + 10, y - 100);
  ctx.stroke();
  if (!bomb.falling) {
    const spark = 0.55 + Math.sin(time * 14) * 0.45;
    ctx.fillStyle = `rgba(255, 196, 74, ${spark})`;
    ctx.beginPath();
    ctx.arc(bomb.x + 10, y - 102, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = bomb.falling ? "#7dffb3" : bomb.timer <= 3 ? "#ff3b3b" : "#ff6b6b";
  ctx.font = bomb.falling ? "700 16px Trebuchet MS, sans-serif" : "700 32px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(bomb.falling ? "SAFE" : `${Math.max(0, Math.ceil(bomb.timer))}`, bomb.x, bomb.falling ? y - 32 : y - 26);
  ctx.textAlign = "left";
  ctx.restore();
}

export function drawBombButton(
  ctx: CanvasRenderingContext2D,
  bomb: BombScene,
  time: number,
): void {
  if (!bomb.button || bomb.falling || bomb.gone) return;
  const b = bomb.button;
  const shake = bombButtonShake(time);
  const flash = Math.sin(time * 18) > 0;
  ctx.save();
  ctx.translate(b.x + b.w / 2 + shake.x, b.y + b.h / 2 + shake.y);
  ctx.rotate(shake.rot);
  ctx.scale(1.04 + Math.sin(time * 22) * 0.06, 1.04 + Math.sin(time * 22) * 0.06);
  ctx.fillStyle = flash ? "#ff2d2d" : "#ffd24a";
  roundRect(ctx, -b.w / 2 - 5, -b.h / 2 - 5, b.w + 10, b.h + 10, 14);
  ctx.fill();
  ctx.fillStyle = flash ? "#c44536" : "#8f1f1f";
  roundRect(ctx, -b.w / 2, -b.h / 2, b.w, b.h, 12);
  ctx.fill();
  ctx.fillStyle = "#fff6e4";
  ctx.font = "700 13px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("DEFUSE", 0, 5);
  ctx.textAlign = "left";
  ctx.restore();
}

export function iceCreamSpeeches(scene: IceCreamScene): { x: number; y: number; text: string }[] {
  if (scene.phase === "talk") return [{ x: scene.leftX, y: 470, text: npcLines.pickles.left }];
  if (scene.phase === "lift" || scene.phase === "run") {
    return [{ x: scene.rightX, y: 470, text: npcLines.pickles.right }];
  }
  return [];
}

function drawSnelgroveBucket(
  ctx: CanvasRenderingContext2D,
  x: number,
  ground: number,
  time: number,
  lift: number,
): void {
  ctx.save();
  ctx.translate(x, ground);
  ctx.fillStyle = "rgba(20, 16, 24, 0.2)";
  ctx.beginPath();
  ctx.ellipse(0, 2, 28, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#1d4f9c";
  ctx.beginPath();
  ctx.moveTo(-26, -46);
  ctx.lineTo(26, -46);
  ctx.lineTo(22, -4);
  ctx.lineTo(-22, -4);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#f4a0c0";
  ctx.lineWidth = 1.4;
  for (let i = -4; i <= 4; i += 1) {
    const top = i * 5.2;
    const bot = i * 4.3;
    ctx.beginPath();
    ctx.moveTo(top, -44);
    ctx.lineTo(bot, -6);
    ctx.stroke();
  }

  ctx.fillStyle = "#f7f4ee";
  ctx.beginPath();
  ctx.ellipse(0, -46, 28, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#efe6d6";
  ctx.beginPath();
  ctx.ellipse(0, -45, 22, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#f4efe6";
  ctx.beginPath();
  ctx.ellipse(-8, -54, 11, 8, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c48a52";
  ctx.beginPath();
  ctx.ellipse(8, -55, 10, 7.5, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fffaf2";
  ctx.beginPath();
  ctx.ellipse(1, -60, 7, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(12, -58);
  ctx.rotate(-0.7 + Math.sin(time * 2) * 0.03 * (1 - lift));
  ctx.fillStyle = "#f0d24a";
  ctx.fillRect(-2.2, -18, 4.4, 22);
  ctx.beginPath();
  ctx.ellipse(0, -20, 5.2, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "#f7f4ee";
  ctx.beginPath();
  ctx.ellipse(-5, -28, 6.2, 5.2, 0, 0, Math.PI * 2);
  ctx.ellipse(5, -28, 6.2, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-3.4, -23);
  ctx.lineTo(3.4, -23);
  ctx.lineTo(0, -16);
  ctx.closePath();
  ctx.fill();
  ctx.font = "bold 8px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Snelgrove", 0, -10);
  ctx.textAlign = "left";
  ctx.restore();
}

function drawSpyPickle(
  ctx: CanvasRenderingContext2D,
  x: number,
  ground: number,
  time: number,
  lift: number,
  running: boolean,
  run: number,
  face: 1 | -1,
): void {
  const bob = running ? Math.abs(Math.sin(run)) * 2.2 : Math.sin(time * 2.4) * 0.8;
  const stride = running ? Math.sin(run) : 0;
  ctx.save();
  ctx.translate(x, ground - bob);
  ctx.scale(face * 1.15, 1.15);

  ctx.fillStyle = "rgba(20, 16, 24, 0.18)";
  ctx.beginPath();
  ctx.ellipse(0, 2, 11, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#3f8f3a";
  ctx.save();
  ctx.translate(-3, -14);
  ctx.rotate(stride * 0.5);
  ctx.fillRect(-2, 0, 4, 12);
  ctx.restore();
  ctx.save();
  ctx.translate(3, -14);
  ctx.rotate(-stride * 0.5);
  ctx.fillRect(-2, 0, 4, 12);
  ctx.restore();

  ctx.fillStyle = "#4caf45";
  ctx.beginPath();
  ctx.ellipse(0, -28, 9, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3d8f38";
  ctx.beginPath();
  ctx.ellipse(-3, -30, 2.2, 1.4, 0.4, 0, Math.PI * 2);
  ctx.ellipse(2.5, -24, 2, 1.3, -0.3, 0, Math.PI * 2);
  ctx.ellipse(-1.5, -20, 1.8, 1.2, 0.2, 0, Math.PI * 2);
  ctx.fill();

  const armLift = lift * -1.35;
  ctx.save();
  ctx.translate(-7, -32);
  ctx.rotate(0.5 + armLift);
  ctx.fillStyle = "#4caf45";
  ctx.fillRect(-1.6, 0, 3.2, 11);
  ctx.restore();
  ctx.save();
  ctx.translate(7, -32);
  ctx.rotate(-0.5 - armLift);
  ctx.fillStyle = "#4caf45";
  ctx.fillRect(-1.6, 0, 3.2, 11);
  ctx.restore();

  ctx.fillStyle = "#1a1a1e";
  ctx.fillRect(-8.5, -36.5, 17, 4.2);
  ctx.fillStyle = "#2b3348";
  ctx.beginPath();
  ctx.ellipse(-3.6, -34.4, 3.4, 2.4, 0, 0, Math.PI * 2);
  ctx.ellipse(3.8, -34.4, 3.4, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(180, 220, 255, 0.35)";
  ctx.beginPath();
  ctx.ellipse(-4.4, -35, 1.1, 0.7, 0, 0, Math.PI * 2);
  ctx.ellipse(3, -35, 1.1, 0.7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#2a2a30";
  ctx.beginPath();
  ctx.ellipse(0, -44, 8.5, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-6, -50, 12, 7);

  ctx.restore();
}

function mixRgb(hawaii: string, tokyo: string, wales: string, mix: BiomeMix): string {
  const h = hexRgb(hawaii);
  const t = hexRgb(tokyo);
  const w = hexRgb(wales);
  const r = Math.round(h[0] * mix.hawaii + t[0] * mix.tokyo + w[0] * mix.wales);
  const g = Math.round(h[1] * mix.hawaii + t[1] * mix.tokyo + w[1] * mix.wales);
  const b = Math.round(h[2] * mix.hawaii + t[2] * mix.tokyo + w[2] * mix.wales);
  return `rgb(${r}, ${g}, ${b})`;
}

function hexRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ];
}

function drawCityStreet(
  ctx: CanvasRenderingContext2D,
  camX: number,
  time: number,
  amount: number,
): void {
  const rise = (1 - amount) * 46;
  ctx.save();
  ctx.globalAlpha = amount;
  ctx.translate(0, rise);
  const street = ctx.createLinearGradient(0, 498, 0, VIEW_H);
  street.addColorStop(0, "#2a3148");
  street.addColorStop(0.35, "#1b2033");
  street.addColorStop(1, "#121624");
  ctx.fillStyle = street;
  ctx.fillRect(camX - 20, 498, VIEW_W + 40, VIEW_H - 498);
  ctx.fillStyle = "rgba(255, 214, 120, 0.18)";
  ctx.fillRect(camX - 20, 498, VIEW_W + 40, 3);
  ctx.strokeStyle = "rgba(240, 210, 120, 0.28)";
  ctx.lineWidth = 2;
  ctx.setLineDash([16, 18]);
  ctx.beginPath();
  ctx.moveTo(camX - 20, 522);
  ctx.lineTo(camX + VIEW_W + 20, 522);
  ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 0; i < 8; i += 1) {
    const x = camX + ((i * 130 - camX * 0.2) % (VIEW_W + 80));
    const glow = 0.12 + Math.sin(time * 2 + i) * 0.05;
    ctx.fillStyle = i % 2 === 0 ? `rgba(122, 215, 255, ${glow})` : `rgba(255, 122, 168, ${glow})`;
    ctx.fillRect(x, 508, 10, 28);
  }
  drawCityTraffic(ctx, camX, time);
  ctx.restore();
}

function drawValleyFog(
  ctx: CanvasRenderingContext2D,
  camX: number,
  time: number,
  rise: number,
): void {
  const top = VIEW_H - rise * (VIEW_H - 492);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(camX - 20, VIEW_H);
  ctx.lineTo(camX - 20, top);
  for (let x = camX - 20; x <= camX + VIEW_W + 20; x += 14) {
    ctx.lineTo(x, top + Math.sin(time * 2.2 + x * 0.05) * 4);
  }
  ctx.lineTo(camX + VIEW_W + 20, VIEW_H);
  ctx.closePath();
  const fog = ctx.createLinearGradient(0, top - 18, 0, VIEW_H);
  fog.addColorStop(0, "rgba(255, 255, 255, 0)");
  fog.addColorStop(0.18, `rgba(255, 255, 255, ${0.28 + rise * 0.22})`);
  fog.addColorStop(0.55, `rgba(255, 255, 255, ${0.62 + rise * 0.22})`);
  fog.addColorStop(1, `rgba(255, 255, 255, ${0.88 + rise * 0.1})`);
  ctx.fillStyle = fog;
  ctx.fill();
  ctx.restore();
}

function wrapX(x: number): number {
  const span = VIEW_W + 160;
  return ((x % span) + span) % span - 80;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
