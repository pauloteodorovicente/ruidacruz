"use client";

import { useEffect, useRef, useState } from "react";

// Ponto de destaque que segue o mouse pelo site inteiro — só liga em
// mouse/trackpad de verdade (pointer: fine), nunca em toque, mesmo em telas
// largas onde um tablet com teclado passaria pelo antigo filtro só de
// largura. Cresce um pouco sobre links/botões.
//
// Pedido do Paulo (10/08): o cursor nativo do sistema (seta, mãozinha,
// barra de texto) não deve aparecer nunca — só esse pontinho, exceto dentro
// das galerias, onde o cursor customizado delas (useCustomCursor) assume.
// O cursor nativo global é escondido via classe no <html> (ver globals.css,
// regra ".cursor-none-global"), ligada só depois que este efeito confirma
// pointer:fine — se o JS falhar antes disso, a classe nunca é aplicada e o
// cursor nativo normal continua disponível (mesmo cuidado de antes).
// Zonas de galeria são marcadas com [data-gallery-cursor], não mais pelo
// valor computado de "cursor", pra não colidir com a classe global.
export function GlobalCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    setEnabled(true);
    document.documentElement.classList.add("cursor-none-global");

    function handleMove(e: MouseEvent) {
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest("[data-gallery-cursor]")) {
        setVisible(false);
        return;
      }
      const dot = dotRef.current;
      if (dot) dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
      setVisible(true);
      setActive(!!target?.closest("a, button, input, textarea, select, [role='button']"));
    }
    function handleLeave() {
      setVisible(false);
    }

    window.addEventListener("mousemove", handleMove);
    document.documentElement.addEventListener("mouseleave", handleLeave);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      document.documentElement.removeEventListener("mouseleave", handleLeave);
      document.documentElement.classList.remove("cursor-none-global");
    };
  }, []);

  if (!enabled) return null;

  return (
    // Âncora sem tamanho que segue o mouse; o círculo se centraliza nela e pode crescer à vontade.
    // Reunião com o Rui (20/11/2026): sobre menus e links a bolinha cresce e mostra o monograma "RC"
    // (o mesmo do ícone do site). Repouso: o mesmo pontinho de antes.
    <div ref={dotRef} aria-hidden className="pointer-events-none fixed top-0 left-0 z-[9990] h-0 w-0">
      <div
        className={`absolute left-0 top-0 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-[opacity,width,height,background-color,border-color] duration-300 ease-out ${
          visible ? (active ? "opacity-100" : "opacity-60") : "opacity-0"
        } ${active ? "h-10 w-10 border border-accent/80 bg-background/35" : "h-2.5 w-2.5 border border-transparent bg-accent"}`}
      >
        <span
          className={`font-display text-[12px] font-semibold leading-none tracking-tight text-accent transition-[opacity,transform] duration-300 ease-out ${
            active ? "scale-100 opacity-100" : "scale-50 opacity-0"
          }`}
        >
          RC
        </span>
      </div>
    </div>
  );
}
