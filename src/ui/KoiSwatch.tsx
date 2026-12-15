import type { KoiPattern } from "../data/portfolio";

/** A tiny top-down koi drawn in the colours of its pattern (decorative). */
export default function KoiSwatch({ pattern, size = 40 }: { pattern: KoiPattern; size?: number }) {
  const base = pattern === "asagi" ? "#6E97B8" : pattern === "ogon" ? "#F2B33D" : "#F7F3EC";
  const fin = pattern === "asagi" ? "#F4B98A" : pattern === "ogon" ? "#F7D27A" : "#F2EEE6";
  return (
    <svg className={`koi-swatch koi-swatch--${pattern}`} width={size} height={size / 2} viewBox="0 0 40 20" aria-hidden="true">
      <path d="M11 10 L1 3.5 L4 10 L1 16.5 Z" fill={fin} stroke="rgba(18, 51, 59, 0.28)" strokeWidth="0.8" strokeLinejoin="round" />
      <ellipse cx="22" cy="10" rx="13" ry="6" fill={base} stroke="rgba(18, 51, 59, 0.28)" strokeWidth="0.8" />
      {(pattern === "kohaku" || pattern === "showa") && (
        <>
          <ellipse cx="29" cy="9.5" rx="5" ry="4" fill="#E8452C" />
          <ellipse cx="18" cy="10.5" rx="4" ry="3.2" fill="#E8452C" />
        </>
      )}
      {pattern === "showa" && <ellipse cx="23" cy="8" rx="3" ry="2.4" fill="#1E1E1E" />}
      {pattern === "asagi" && <path d="M10 12 Q22 18 34 12 L34 13.5 Q22 17 10 13.5 Z" fill="#F0843C" />}
      {pattern === "tancho" && <circle cx="29" cy="10" r="3.4" fill="#E8452C" />}
      {pattern === "ogon" && <ellipse cx="23" cy="9" rx="9" ry="1.3" fill="#FFF1C2" />}
      <circle cx="32.5" cy="8" r="0.9" fill="#1E1E1E" />
      <circle cx="32.5" cy="12" r="0.9" fill="#1E1E1E" />
    </svg>
  );
}
