import "./style.css";
import { Game } from "./game.ts";

const canvas = document.querySelector<HTMLCanvasElement>("#game");
if (!canvas) {
  throw new Error("Game canvas is missing");
}

const game = new Game(canvas);
game.start();
