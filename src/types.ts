export type Region = "hawaii" | "tokyo" | "wales";

export type PieceKind = "heart" | "note" | "letter";

export type GameMode = "title" | "play" | "outro" | "win";

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PlatformMove {
  axis: "x" | "y";
  amp: number;
  speed: number;
  phase: number;
  originX: number;
  originY: number;
}

export interface Platform extends Rect {
  region: Region;
  kind: "ground" | "float" | "piano" | "roof" | "hill" | "stone";
  variant: number;
  move?: PlatformMove;
}

export interface Piece {
  x: number;
  y: number;
  kind: PieceKind;
  taken: boolean;
  bob: number;
  ride?: number;
  rideDX?: number;
  rideDY?: number;
}

export interface Checkpoint {
  x: number;
  y: number;
  region: Region;
}

export type NpcKind =
  | "beachFriend"
  | "ukulele"
  | "pianist"
  | "taiko"
  | "cityFriend"
  | "singer"
  | "mother";

export interface Npc {
  x: number;
  y: number;
  kind: NpcKind;
  facing: 1 | -1;
}

export interface Player {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  onGround: boolean;
  coyote: number;
  jumpBuffer: number;
  walk: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface RainDrop {
  x: number;
  y: number;
  speed: number;
  len: number;
}
