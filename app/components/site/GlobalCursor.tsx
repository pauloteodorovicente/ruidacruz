"use client";

import { useEffect, useRef, useState } from "react";

// Monograma RC que faz as vezes de ponteiro no site inteiro — só liga em
// mouse/trackpad de verdade (pointer: fine), nunca em toque, mesmo em telas
// largas onde um tablet com teclado passaria pelo antigo filtro só de
// largura. Cresce um pouco sobre links/botões.
//
// Pedido do Paulo (10/08): o cursor nativo do sistema (seta, mãozinha,
// barra de texto) não deve aparecer nunca — só o nosso ponteiro, exceto dentro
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
    // Âncora sem tamanho que segue o mouse; o monograma se centraliza nela e pode crescer à vontade.
    // Pedido do Paulo e do Rui (03/12/2026): o próprio ponteiro é o monograma RC (o mesmo do rodapé),
    // e sobre menus, links e botões ele cresce (fica translúcido para a palavra continuar legível).
    <div ref={dotRef} aria-hidden className="pointer-events-none fixed top-0 left-0 z-[9990] h-0 w-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/rui/cursor-rc.png"
        alt=""
        draggable={false}
        className={`absolute left-0 top-0 max-w-none -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0_3px_rgba(0,0,0,0.45)] transition-[opacity,width] duration-300 ease-out ${
          visible ? (active ? "opacity-60" : "opacity-100") : "opacity-0"
        } ${active ? "w-12" : "w-6"}`}
      />
    </div>
  );
}
