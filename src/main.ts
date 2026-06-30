import "./styles.css";
import { StarPamdiGame } from "./game/StarPamdiGame";

const canvas = document.querySelector<HTMLCanvasElement>("#game-canvas");

if (!canvas) {
  throw new Error("Game canvas was not found.");
}

const game = new StarPamdiGame({
  canvas,
  bossTextureUrl: "/assets/textures/nilly-boss.png"
});

void game.init();
