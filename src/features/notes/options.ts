import type { Hand, Paper, Stamp } from "./schema";

export const paperOptions: Record<Paper, { wish: string; color: string; className: string }> = {
  branco: { wish: "Paz", color: "branco", className: "bg-papel-branco" },
  amarelo: { wish: "Prosperidade", color: "amarelo", className: "bg-papel-amarelo" },
  vermelho: { wish: "Paixão", color: "vermelho", className: "bg-papel-vermelho" },
  verde: { wish: "Saúde", color: "verde", className: "bg-papel-verde" },
  azul: { wish: "Serenidade", color: "azul", className: "bg-papel-azul" },
  rosa: { wish: "Amor", color: "rosa", className: "bg-papel-rosa" },
};

export const handOptions: Record<Hand, { label: string; className: string }> = {
  cursiva: { label: "Cursiva", className: "font-cursiva text-[1.55em] leading-[1.15]" },
  bastao: { label: "Bastão", className: "font-bastao text-[1.05em] leading-[1.4]" },
  maquina: { label: "Máquina", className: "font-maquina text-[1em] leading-[1.5]" },
};

export const stampOptions: Record<Stamp, string> = { taca: "Taça", estrela: "Estrela", onda: "Onda", roma: "Romã" };
