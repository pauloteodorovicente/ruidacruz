"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

const PT_LABELS = { toLight: "Mudar para tema claro", toDark: "Mudar para tema escuro" };

// O admin usa este botão fora do sistema de idiomas: por isso ele não pode depender de traduções.
// No site público usa-se o SiteThemeToggle, abaixo.
export function ThemeToggle({ labels = PT_LABELS }: { labels?: typeof PT_LABELS }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    setTheme(current === "light" ? "light" : "dark");
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    setTheme(next);
    // Força o repaint do <body> sem gravar cor inline (a cor inline ficava grudada
    // e vencia a paleta da página seguinte).
    void document.body.offsetHeight;
  }

  return (
    <button
      onClick={toggle}
      aria-label={theme === "dark" ? labels.toLight : labels.toDark}
      className="relative before:absolute before:-inset-3 before:content-[''] text-current hover:text-accent transition-colors"
    >
      {theme === "dark" ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="12" cy="12" r="4.2" />
          <path strokeLinecap="round" d="M12 2.5v2M12 19.5v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2.5 12h2M19.5 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5Z" />
        </svg>
      )}
    </button>
  );
}

export function SiteThemeToggle() {
  const t = useTranslations("themeToggle");
  return <ThemeToggle labels={{ toLight: t("toLight"), toDark: t("toDark") }} />;
}
