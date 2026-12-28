import confetti from "canvas-confetti";

const COLORS = ["#ffcf3f", "#ff6a4d", "#ff9fc0", "#fff3dc", "#2bb39a"];
let shoot: confetti.CreateTypes | undefined;

function fire(options: confetti.Options) {
  // Sem worker: a política de segurança da página não permite.
  shoot ??= confetti.create(undefined, { resize: true, useWorker: false });
  void shoot({ colors: COLORS, shapes: ["square"], disableForReducedMotion: true, zIndex: 60, ...options });
}

/** Papel picado saindo das bordas de uma mensagem recém-colada. */
export function confettiFrom(element: HTMLElement) {
  const { left, top, width, height } = element.getBoundingClientRect();
  fire({
    origin: { x: (left + width / 2) / innerWidth, y: (top + height / 2) / innerHeight },
    particleCount: 90,
    spread: 360,
    startVelocity: 24,
    ticks: 130,
  });
}

/** Dois canhões, um de cada lado da tela. */
export function confettiCannons() {
  for (const side of [0, 1]) {
    fire({ origin: { x: side, y: 0.85 }, angle: side ? 120 : 60, particleCount: 45, spread: 60, startVelocity: 62 });
  }
}
