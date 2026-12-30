import type { Checkpoint, Npc, Piece, Platform, Region } from "./types.ts";

export const VIEW_W = 960;
export const VIEW_H = 540;

export const TOUCH_JUMP = { x: 28, y: VIEW_H - 112, w: 96, h: 84 };
export const TOUCH_LEFT = { x: VIEW_W - 220, y: VIEW_H - 112, w: 88, h: 84 };
export const TOUCH_RIGHT = { x: VIEW_W - 118, y: VIEW_H - 112, w: 88, h: 84 };
export const HAWAII_END = 3360;
export const TOKYO_END = 6720;
export const WORLD_W = 10220;
export const GRAVITY = 1750;
export const MOVE_SPEED = 250;
export const JUMP_VELOCITY = -560;
export const MAX_FALL = 780;
export const FALL_LIMIT = 640;
export const DRAGON_X = 10040;
export const DRAGON_Y = 316;
export const BOMB_X = 5292;
export const BOMB_Y = 358;
export const BOMB_W = 70;
export const BOMB_H = 96;
export const BOMB_PLATFORM = { x: 5194, y: 358, w: 196, h: 18 };
export const ICE_PLATFORM = { x: 1810, y: 470, w: 346, h: 70 };
export const ICE_BUCKET_X = 1983;

export const platforms: Platform[] = [];
export const pieces: Piece[] = [];
export const checkpoints: Checkpoint[] = [];
export const palms: number[] = [];
export const welshStones: { x: number; y: number }[] = [];
export const npcs: Npc[] = [];

buildWorld();

export function regionAt(x: number): Region {
  if (x < HAWAII_END) return "hawaii";
  if (x < TOKYO_END) return "tokyo";
  return "wales";
}

export interface BiomeMix {
  hawaii: number;
  tokyo: number;
  wales: number;
  waterDrop: number;
  fogRise: number;
  street: number;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function biomeMix(x: number): BiomeMix {
  const toCity = smoothstep(HAWAII_END, HAWAII_END + 240, x);
  const toWales = smoothstep(TOKYO_END, TOKYO_END + 240, x);
  return {
    hawaii: 1 - toCity,
    tokyo: toCity * (1 - toWales),
    wales: toWales,
    waterDrop: toCity,
    fogRise: toWales,
    street: toCity * (1 - toWales),
  };
}

export const HAWAII_MIX: BiomeMix = {
  hawaii: 1,
  tokyo: 0,
  wales: 0,
  waterDrop: 0,
  fogRise: 0,
  street: 0,
};

export function greetingFor(region: Region): string {
  if (region === "hawaii") return "Aloha";
  if (region === "tokyo") return "Kon'nichiwa";
  return "Cariad";
}

export function placeName(region: Region): string {
  if (region === "hawaii") return "Hawaiian shore";
  if (region === "tokyo") return "Tokyo night";
  return "Welsh hills";
}

export function speechFor(kind: Npc["kind"], seed: number): string {
  const lines: Record<Npc["kind"], string[]> = {
    beachFriend: ["Aloha, that sun is so nice!", "The waves look amazing today.", "This breeze is everything.", "Wauw, those palm trees!"],
    ukulele: ["This sunshine is everything.", "Island vibes forever!", "The ocean is so pretty today.", "I could stay here all day."],
    pianist: ["These keys feel like stars.", "Kon'nichiwa, love this night!", "The city lights are glowing."],
    taiko: ["That beat is everything!", "Tokyo nights are alive!", "Wauw, those drums are so cool."],
    cityFriend: ["The lights are glowing!", "New friends everywhere!", "This night feels electric."],
    singer: ["Cariad, what a pretty view!", "The hills look so peaceful.", "This rain feels kind of cozy."],
    mother: ["Keep your head up.", "Keep your heart open.", "You'll figure out the way."],
  };
  const options = lines[kind];
  return options[Math.abs(Math.floor(seed)) % options.length];
}

export function resetPieces(): void {
  for (const piece of pieces) {
    piece.taken = false;
  }
}

export function clonePieces(): Piece[] {
  return pieces.map((piece) => ({ ...piece }));
}

function buildWorld(): void {
  buildHawaii();
  buildTokyo();
  buildWales();
}

function addPlatform(
  x: number,
  y: number,
  w: number,
  h: number,
  region: Region,
  kind: Platform["kind"],
  variant: number,
): Platform {
  const platform: Platform = { x, y, w, h, region, kind, variant: variant % 3 };
  platforms.push(platform);
  return platform;
}

function makeMover(platform: Platform, axis: "x" | "y", amp: number, speed: number, phase: number): void {
  platform.move = {
    axis,
    amp,
    speed,
    phase,
    originX: platform.x,
    originY: platform.y,
  };
}

export function resetMovingPlatforms(): void {
  for (const platform of platforms) {
    if (!platform.move) continue;
    platform.x = platform.move.originX;
    platform.y = platform.move.originY;
  }
}

export function updateMovingPlatforms(time: number): void {
  for (const platform of platforms) {
    const move = platform.move;
    if (!move) continue;
    const wave = Math.sin(time * move.speed + move.phase) * move.amp;
    platform.x = move.originX + (move.axis === "x" ? wave : 0);
    platform.y = move.originY + (move.axis === "y" ? wave : 0);
  }
}

export function ridePieces(pieces: Piece[]): void {
  for (const piece of pieces) {
    if (piece.ride === undefined || piece.rideDX === undefined || piece.rideDY === undefined) continue;
    const platform = platforms[piece.ride];
    if (!platform) continue;
    piece.x = platform.x + piece.rideDX;
    piece.y = platform.y + piece.rideDY;
  }
}

function buildHawaii(): void {
  addPlatform(0, 470, 520, 70, "hawaii", "ground", 0);
  palms.push(70, 220, 400);
  npcs.push({ x: 160, y: 470, kind: "beachFriend", facing: 1 });
  checkpoints.push({ x: 48, y: 418, region: "hawaii" });

  let x = 616;
  let i = 0;
  while (x < HAWAII_END - 400) {
    const w = 280 + (i % 4) * 22;
    addPlatform(x, 470, w, 70, "hawaii", "ground", i);
    palms.push(x + 36, x + w - 48);

    const iceCreamPlatform = i === 3;
    if (!iceCreamPlatform && i % 2 === 0) {
      addPlatform(x + 70, 400, 128, 16, "hawaii", "float", i);
      if (i % 4 === 0) {
        addPlatform(x + 96, 330, 108, 16, "hawaii", "float", i + 1);
        pieces.push({ x: x + 150, y: 296, kind: "heart", taken: false, bob: i * 0.4 });
      } else {
        pieces.push({ x: x + 134, y: 366, kind: "heart", taken: false, bob: i * 0.4 });
      }
    }
    if (!iceCreamPlatform && i % 3 === 1) {
      addPlatform(x + 140, 400, 110, 16, "hawaii", "float", i + 2);
      addPlatform(x + 156, 330, 96, 16, "hawaii", "float", i);
      pieces.push({ x: x + 204, y: 296, kind: "heart", taken: false, bob: i * 0.35 });
    }
    if (i === 2) {
      checkpoints.push({ x: x + 40, y: 418, region: "hawaii" });
      npcs.push({ x: x + 120, y: 470, kind: "ukulele", facing: -1 });
    }
    if (i === 4) {
      npcs.push({ x: x + 90, y: 470, kind: "beachFriend", facing: 1 });
      checkpoints.push({ x: x + 40, y: 418, region: "hawaii" });
    }

    x += w + 96;
    i += 1;
  }

  addPlatform(HAWAII_END - 340, 448, 300, 92, "hawaii", "ground", 2);
  palms.push(HAWAII_END - 280);
}

function buildTokyo(): void {
  addPlatform(HAWAII_END + 40, 448, 280, 92, "tokyo", "roof", 1);
  checkpoints.push({ x: HAWAII_END + 80, y: 396, region: "tokyo" });
  npcs.push({ x: HAWAII_END + 160, y: 448, kind: "cityFriend", facing: 1 });

  let x = HAWAII_END + 370;
  let i = 0;
  while (x < TOKYO_END - 400) {
    const y = i % 2 === 0 ? 418 : 358;
    const piano = i === 4 || i === 8;
    const w = piano ? 230 : 196;
    addPlatform(x, y, w, 18, "tokyo", piano ? "piano" : "roof", i);

    const bombPlatform = i === 5;
    if (!bombPlatform && i % 3 === 0) {
      addPlatform(x + 36, y - 70, 120, 16, "tokyo", "roof", i + 1);
      pieces.push({ x: x + 96, y: y - 106, kind: i % 2 === 0 ? "heart" : "note", taken: false, bob: i * 0.3 });
    } else if (!bombPlatform && i % 2 === 0) {
      pieces.push({ x: x + w / 2, y: y - 36, kind: i % 4 === 0 ? "heart" : "note", taken: false, bob: i * 0.3 });
    }
    if (i === 2) {
      npcs.push({ x: x + 50, y, kind: "taiko", facing: 1 });
    }
    if (i === 4) {
      npcs.push({ x: x + 40, y, kind: "pianist", facing: 1 });
      checkpoints.push({ x: x + 20, y: y - 52, region: "tokyo" });
    }
    if (i === 6) {
      npcs.push({ x: x + 70, y, kind: "cityFriend", facing: -1 });
      checkpoints.push({ x: x + 20, y: y - 52, region: "tokyo" });
    }
    if (i === 8) {
      npcs.push({ x: x + 150, y, kind: "pianist", facing: -1 });
    }

    x += w + 90;
    i += 1;
  }

  addPlatform(TOKYO_END - 340, 448, 280, 92, "tokyo", "roof", 0);
}

function buildWales(): void {
  addPlatform(TOKYO_END + 40, 428, 280, 112, "wales", "hill", 0);
  checkpoints.push({ x: TOKYO_END + 80, y: 376, region: "wales" });
  welshStones.push({ x: TOKYO_END + 120, y: 428 });
  npcs.push({ x: TOKYO_END + 180, y: 428, kind: "singer", facing: 1 });

  let x = TOKYO_END + 370;
  let i = 0;
  while (x < WORLD_W - 700) {
    const hill = i % 3 === 0;
    const y = hill ? 428 : i % 2 === 0 ? 388 : 358;
    const w = hill ? 250 : 180;
    const platform = addPlatform(x, y, w, hill ? 112 : 18, "wales", hill ? "hill" : "stone", i);
    if (!hill) {
      makeMover(platform, i % 2 === 0 ? "x" : "y", i % 2 === 0 ? 36 : 16.8, 1.38 + (i % 3) * 0.216, i * 0.7);
    }

    if (hill) welshStones.push({ x: x + 36, y });
    if (!hill && i % 3 === 1) {
      const thin = addPlatform(x + 28, y - 70, 112, 16, "wales", "stone", i + 1);
      makeMover(thin, "x", 31.2, 1.62, i * 0.9);
      const ride = platforms.length - 1;
      pieces.push({
        x: x + 84,
        y: y - 106,
        kind: i % 2 === 0 ? "heart" : "letter",
        taken: false,
        bob: i * 0.35,
        ride,
        rideDX: x + 84 - thin.x,
        rideDY: y - 106 - thin.y,
      });
    } else if (i % 2 === 1) {
      const ride = platforms.length - 1;
      pieces.push({
        x: x + w / 2,
        y: y - 36,
        kind: i % 4 === 1 ? "heart" : "letter",
        taken: false,
        bob: i * 0.35,
        ride,
        rideDX: w / 2,
        rideDY: -36,
      });
    }
    if (i === 3) {
      checkpoints.push({ x: x + 30, y: y - 52, region: "wales" });
      npcs.push({ x: x + 90, y, kind: "singer", facing: -1 });
    }
    if (i === 6) {
      checkpoints.push({ x: x + 30, y: y - 52, region: "wales" });
      npcs.push({ x: x + 80, y, kind: "mother", facing: 1 });
    }

    x += w + 90;
    i += 1;
  }

  addPlatform(WORLD_W - 620, 348, 520, 192, "wales", "hill", 2);
  welshStones.push({ x: WORLD_W - 560, y: 348 });
  npcs.push({ x: WORLD_W - 500, y: 348, kind: "mother", facing: 1 });
}
