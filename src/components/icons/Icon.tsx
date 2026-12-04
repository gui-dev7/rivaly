/**
 * Ícones da RIVALY, portados de js/ui/ui.js (V3) como JSX.
 * Mesmo desenho (24×24, traço de 1,7, herdam currentColor). Sem fonte de
 * ícones, sem CDN e sem injetar HTML cru: tudo é JSX.
 * Gerado a partir da tag v3.0.0; para um ícone novo, adicione aqui à mão.
 */
import type { ReactNode, SVGProps } from "react";

const PATHS = {
  "home": (
    <>
      <path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1H10v-6h4v6h3.5a1 1 0 0 0 1-1V9.5"/>
    </>
  ),
  "id": (
    <>
      <rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><circle cx="8.5" cy="11" r="2.5"/><path d="M4.5 17c.6-1.8 2.1-2.8 4-2.8s3.4 1 4 2.8"/><path d="M15 9.5h4M15 12.5h4M15 15.5h2.5"/>
    </>
  ),
  "library": (
    <>
      <rect x="3" y="4" width="5" height="16" rx="1.2"/><rect x="10" y="4" width="5" height="16" rx="1.2"/><path d="m17.4 5.7 3.2 14"/>
    </>
  ),
  "users": (
    <>
      <circle cx="9" cy="8" r="3.2"/><path d="M3 20c.7-3.2 3-5 6-5s5.3 1.8 6 5"/><path d="M16 5.3a3.2 3.2 0 0 1 0 5.9"/><path d="M18 15.4c2 .7 3.3 2.3 3.8 4.6"/>
    </>
  ),
  "trophy": (
    <>
      <path d="M7 4h10v6a5 5 0 0 1-10 0z"/><path d="M7 6H4.5v1.5A3.5 3.5 0 0 0 8 11"/><path d="M17 6h2.5v1.5A3.5 3.5 0 0 1 16 11"/><path d="M12 15v3"/><path d="M8.5 21h7l-.8-3h-5.4z"/>
    </>
  ),
  "settings": (
    <>
      <circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M4.5 7.5l2 1.2M17.5 15.3l2 1.2M4.5 16.5l2-1.2M17.5 8.7l2-1.2"/>
    </>
  ),
  "menu": (
    <>
      <path d="M4 7h16M4 12h16M4 17h16"/>
    </>
  ),
  "close": (
    <>
      <path d="M6 6l12 12M18 6L6 18"/>
    </>
  ),
  "plus": (
    <>
      <path d="M12 5v14M5 12h14"/>
    </>
  ),
  "minus": (
    <>
      <path d="M5 12h14"/>
    </>
  ),
  "check": (
    <>
      <path d="m4.5 12.5 5 5 10-11"/>
    </>
  ),
  "star": (
    <>
      <path d="m12 3.6 2.6 5.6 6 .8-4.4 4.2 1.1 6.1L12 17.4l-5.3 2.9 1.1-6.1L3.4 10l6-.8z"/>
    </>
  ),
  "clock": (
    <>
      <circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>
    </>
  ),
  "trash": (
    <>
      <path d="M4.5 7h15"/><path d="M9.5 7V4.8h5V7"/><path d="M6.5 7v12a1.5 1.5 0 0 0 1.5 1.5h8a1.5 1.5 0 0 0 1.5-1.5V7"/><path d="M10.5 11v6M13.5 11v6"/>
    </>
  ),
  "search": (
    <>
      <circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 4.5 4.5"/>
    </>
  ),
  "chevron-right": (
    <>
      <path d="m9 5 7 7-7 7"/>
    </>
  ),
  "chevron-left": (
    <>
      <path d="m15 5-7 7 7 7"/>
    </>
  ),
  "chevron-down": (
    <>
      <path d="m5 9 7 7 7-7"/>
    </>
  ),
  "arrow-right": (
    <>
      <path d="M4 12h15"/><path d="m13 6 6 6-6 6"/>
    </>
  ),
  "arrow-up": (
    <>
      <path d="M12 20V5"/><path d="m6 11 6-6 6 6"/>
    </>
  ),
  "spark": (
    <>
      <path d="M12 3.5 13.9 9l5.6 1.9-5.6 1.9L12 18.4l-1.9-5.6L4.5 10.9 10.1 9z"/><path d="M18.5 16.5 19.4 19l2.6.9-2.6.9-.9 2.5"/>
    </>
  ),
  "dna": (
    <>
      <path d="M7 3c0 5 10 5 10 10S7 18 7 21"/><path d="M17 3c0 5-10 5-10 10s10 5 10 8"/><path d="M8.5 7.5h7M8.5 16.5h7M10 11h4"/>
    </>
  ),
  "controller": (
    <>
      <path d="M7.5 8h9a5 5 0 0 1 4.9 4.1l.5 3.1A2.8 2.8 0 0 1 19.2 18c-1 0-1.9-.5-2.4-1.4L16 15.2H8l-.8 1.4A2.8 2.8 0 0 1 4.8 18a2.8 2.8 0 0 1-2.7-2.8l.5-3.1A5 5 0 0 1 7.5 8z"/><path d="M7 11v2.5M5.8 12.2h2.5"/><circle cx="16" cy="11.6" r=".9"/><circle cx="17.9" cy="13.4" r=".9"/>
    </>
  ),
  "shield": (
    <>
      <path d="M12 3 5 5.8v5.4c0 4.3 2.9 8.2 7 9.6 4.1-1.4 7-5.3 7-9.6V5.8z"/><path d="m9 12 2.2 2.2L15.5 10"/>
    </>
  ),
  "gem": (
    <>
      <path d="m12 3.5 7 5-7 12-7-12z"/><path d="M5 8.5h14M9.5 8.5 12 20.5l2.5-12L12 3.5z"/>
    </>
  ),
  "crown": (
    <>
      <path d="M4 8.5 7.5 13 12 5.5 16.5 13 20 8.5V18a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18z"/>
    </>
  ),
  "flag": (
    <>
      <path d="M5.5 21V3.5"/><path d="M5.5 4.5h11l-1.8 3.5 1.8 3.5h-11z"/>
    </>
  ),
  "medal": (
    <>
      <circle cx="12" cy="15" r="5.5"/><path d="m8.5 10-3-7M15.5 10l3-7"/><path d="m12 12.8 1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z"/>
    </>
  ),
  "heart": (
    <>
      <path d="M12 20s-7.5-4.6-7.5-9.5A4 4 0 0 1 12 8a4 4 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>
    </>
  ),
  "grid": (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>
    </>
  ),
  "stack": (
    <>
      <path d="m12 3 8.5 4.5L12 12 3.5 7.5z"/><path d="m3.5 12 8.5 4.5 8.5-4.5"/><path d="m3.5 16.5 8.5 4.5 8.5-4.5"/>
    </>
  ),
  "info": (
    <>
      <circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><circle cx="12" cy="7.9" r=".9" fill="currentColor" stroke="none"/>
    </>
  ),
  "alert": (
    <>
      <path d="M12 4.5 21 19.5H3z"/><path d="M12 10v4"/><circle cx="12" cy="17" r=".9" fill="currentColor" stroke="none"/>
    </>
  ),
  "x-circle": (
    <>
      <circle cx="12" cy="12" r="8.5"/><path d="m9.2 9.2 5.6 5.6M14.8 9.2l-5.6 5.6"/>
    </>
  ),
  "check-circle": (
    <>
      <circle cx="12" cy="12" r="8.5"/><path d="m8.2 12.3 2.6 2.6 5-5.4"/>
    </>
  ),
  "play": (
    <>
      <path d="M8 5.5 18.5 12 8 18.5z"/>
    </>
  ),
  "zap": (
    <>
      <path d="M13.5 3 5.5 13.5H12l-1.5 7.5 8-10.5H12z"/>
    </>
  ),
  "target": (
    <>
      <circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>
    </>
  ),
  "globe": (
    <>
      <circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c2.2 2.4 3.4 5.4 3.4 8.5S14.2 18.1 12 20.5c-2.2-2.4-3.4-5.4-3.4-8.5S9.8 5.9 12 3.5z"/>
    </>
  ),
  "mic": (
    <>
      <rect x="9.5" y="3" width="5" height="10" rx="2.5"/><path d="M6 11.5a6 6 0 0 0 12 0"/><path d="M12 17.5V21"/>
    </>
  ),
  "mic-off": (
    <>
      <path d="M9.5 5.5A2.5 2.5 0 0 1 14.5 5.5v3.2"/><path d="M14.5 12.2a2.5 2.5 0 0 1-5-1.7"/><path d="M6 11.5a6 6 0 0 0 9 5.2"/><path d="M4 4l16 16"/><path d="M12 17.5V21"/>
    </>
  ),
  "calendar": (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17"/><path d="M8 3v4M16 3v4"/>
    </>
  ),
  "user": (
    <>
      <circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.5 3.5-5.5 7-5.5s6.2 2 7 5.5"/>
    </>
  ),
  "filter": (
    <>
      <path d="M3.5 5.5h17l-6.5 7.5V19l-4 1.5v-7.5z"/>
    </>
  ),
  "compass": (
    <>
      <circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5.2-5.2 2 2-5.2z"/>
    </>
  ),
  "layers": (
    <>
      <path d="M12 3.5 20 8l-8 4.5L4 8z"/><path d="m4 12.5 8 4.5 8-4.5"/>
    </>
  ),
  "bolt": (
    <>
      <path d="M13.5 3 5.5 13.5H12l-1.5 7.5 8-10.5H12z"/>
    </>
  ),
  "lock": (
    <>
      <rect x="4.5" y="10" width="15" height="10.5" rx="2"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10"/>
    </>
  ),
  "eye": (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof PATHS;

type IconProps = Omit<SVGProps<SVGSVGElement>, "name"> & {
  name: IconName;
  size?: number;
  /** Com título, o ícone é anunciado; sem título, é decorativo. */
  title?: string;
};

export function Icon({ name, size = 20, title, className, ...rest }: IconProps) {
  const a11y = title ? { role: "img", "aria-label": title } : { "aria-hidden": true, focusable: false };
  return (
    <svg
      {...a11y}
      {...rest}
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {PATHS[name]}
    </svg>
  );
}

/** O símbolo da marca: ><  (dois chevrons que se encaram, com respiro no meio). */
export function RivalyMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 32 32" className={className}>
      <path d="M3 9 12 16 3 23" fill="none" stroke="currentColor" strokeWidth={3.4} strokeLinecap="square" strokeLinejoin="miter" />
      <path d="M29 9 20 16 29 23" fill="none" stroke="currentColor" strokeWidth={3.4} strokeLinecap="square" strokeLinejoin="miter" />
    </svg>
  );
}
