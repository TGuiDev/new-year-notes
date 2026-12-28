import Lenis from "lenis";
import { useEffect } from "react";

const dialogOpen = () => document.querySelector("[role=dialog], [role=alertdialog]") !== null;

/** Suaviza a roda do mouse. No toque e com movimento reduzido, a rolagem continua a do sistema. */
export function useSmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.085, prevent: dialogOpen });
    return () => lenis.destroy();
  }, []);
}
