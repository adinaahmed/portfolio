// Small inline icons (decorative: buttons carry their own labels).
const common = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };

export const MoonIcon = () => (
  <svg {...common}>
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
  </svg>
);
export const SunIcon = () => (
  <svg {...common}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
export const SoundOnIcon = () => (
  <svg {...common}>
    <path d="M4 9v6h4l5 4V5L8 9H4z" />
    <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
  </svg>
);
export const SoundOffIcon = () => (
  <svg {...common}>
    <path d="M4 9v6h4l5 4V5L8 9H4z" />
    <path d="M17 9l5 6M22 9l-5 6" />
  </svg>
);
export const DownloadIcon = () => (
  <svg {...common} width={18} height={18}>
    <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
  </svg>
);
export const CloudIcon = () => (
  <svg {...common}>
    <path d="M7 17a4 4 0 0 1-.6-7.95A5.5 5.5 0 0 1 17 8.5a3.75 3.75 0 0 1 .5 7.5H7z" />
    <path d="M8 20l1-1.5M12 21l1-1.5M16 20l1-1.5" />
  </svg>
);
export const ZenIcon = () => (
  <svg {...common}>
    <path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z" />
    <path d="M4 4l16 16" />
  </svg>
);

/** The lotus on the menu button: petals open wider when the menu is open. */
export const LotusIcon = ({ open }: { open: boolean }) => (
  <svg width="30" height="30" viewBox="0 0 40 40" aria-hidden="true">
    {[-50, -25, 0, 25, 50].map((r, i) => (
      <ellipse
        key={r}
        cx="20"
        cy="15"
        rx={i === 2 ? 5 : 4.2}
        ry="10"
        fill={i % 2 ? "#F7A8B8" : "#F26B3A"}
        stroke="#fff"
        strokeWidth="1"
        style={{ transformOrigin: "20px 26px", transform: `rotate(${r * (open ? 1.45 : 1)}deg)`, transition: "transform 0.35s ease" }}
      />
    ))}
    <circle cx="20" cy="26" r="4" fill="#F2B33D" />
    <path d="M8 30 Q20 36 32 30" stroke="#5DBB4A" strokeWidth="3" fill="none" strokeLinecap="round" />
  </svg>
);

// Brand and contact icons (filled), sized by the `size` prop.
export const GitHubIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
  </svg>
);
export const LinkedInIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
  </svg>
);
export const MailIcon = ({ size = 20 }: { size?: number }) => (
  <svg {...common} width={size} height={size}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="M3.5 6.5l8.5 6.5 8.5-6.5" />
  </svg>
);
export const ArrowDownIcon = () => (
  <svg {...common} width={18} height={18}>
    <path d="M12 5v14M6 13l6 6 6-6" />
  </svg>
);
export const ExternalIcon = () => (
  <svg {...common} width={15} height={15}>
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
);
