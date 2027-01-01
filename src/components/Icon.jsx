const PATHS = {
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  notebook: (
    <>
      <path d="M6 3.5h11a2 2 0 0 1 2 2v15H8a3 3 0 0 1-3-3V4.5A1 1 0 0 1 6 3.5Z" />
      <path d="M8 17.5h11M8 3.5v14" />
    </>
  ),
  arrow: <path d="M5 12h14M14 7l5 5-5 5" />,
  spark: <path d="m12 3 1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6L12 3Z" />,
  music: (
    <>
      <path d="M9 18V7l10-2v11" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="16.5" cy="16" r="2.5" />
    </>
  ),
  play: <path d="m9 7 8 5-8 5Z" fill="currentColor" stroke="none" />,
  pause: <path d="M9 7v10M15 7v10" />,
  plus: <path d="M12 5v14M5 12h14" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  sliders: (
    <>
      <path d="M4 6h8M18 6h2M4 12h2M12 12h8M4 18h10M20 18h0" />
      <circle cx="15" cy="6" r="2.2" />
      <circle cx="9" cy="12" r="2.2" />
      <circle cx="17" cy="18" r="2.2" />
    </>
  ),
  download: <path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 20h14" />,
  copy: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2.5" />
      <path d="M5.5 15H5a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 5 3.5h8.5A1.5 1.5 0 0 1 15 5v.5" />
    </>
  ),
  refresh: <path d="M19.5 11a7.5 7.5 0 1 0-2.2 5.3M19.5 5v6h-6" />,
  stop: <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" />,
  send: <path d="M12 19V5M6 11l6-6 6 6" />,
  trash: <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 12.5h9.4L17.5 7" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  down: <path d="M12 5v14M6 13l6 6 6-6" />,
  breath: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4" />
    </>
  ),
  chat: <path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6a2.5 2.5 0 0 1-2.5 2.5H11l-4 3.5V15h-.5A2.5 2.5 0 0 1 4 12.5" />,
  phone: <path d="M6.5 4h3l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5L16 13l4 1.5v3A2.5 2.5 0 0 1 17.5 20 13.5 13.5 0 0 1 4 6.5 2.5 2.5 0 0 1 6.5 4Z" />,
  right: <path d="m9 5 7 7-7 7" />,
  left: <path d="m15 5-7 7 7 7" />,
  journal: (
    <>
      <path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Z" />
      <path d="M8 20V8h11M9 11h7M9 14h5" />
    </>
  ),
  ground: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v8M8 12h8" />
    </>
  ),
  coffee: (
    <>
      <path d="M5 10h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5v-4Z" />
      <path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16" />
      <path d="M8.5 6.5c0-1 .8-1.5.8-2.5M12.5 6.5c0-1 .8-1.5.8-2.5" />
    </>
  ),
  body: (
    <>
      <circle cx="12" cy="5.5" r="2.2" />
      <path d="M12 8v5.5M7.5 10.5l4.5-1.2 4.5 1.2M9.2 20.5 12 13.5l2.8 7" />
    </>
  ),
  leaf: (
    <>
      <path d="M19 5c-7 0-12 3.5-12 10 0 1.5.3 2.8.8 4C14.5 19 19 14.5 19 5Z" />
      <path d="M7.5 19 14 10" />
    </>
  ),
  stretch: (
    <>
      <circle cx="12" cy="5.5" r="2" />
      <path d="m7 9 5 2 5-4M12 11v4.5M9 20.5l3-5 3 5" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  ),
  moon: <path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z" />,
  heart: <path d="M12 19.5s-7-4.4-7-9.8A4.2 4.2 0 0 1 12 6.8a4.2 4.2 0 0 1 7 2.9c0 5.4-7 9.8-7 9.8Z" />,
  feather: (
    <>
      <path d="M19 5c-3.5 0-8 2-11 6l-2 7 7-2c4-3 6-7.5 6-11Z" />
      <path d="M6 18 14 10" />
    </>
  ),
  volume: (
    <>
      <path d="M11 6 6.5 9.5H3.5v5h3L11 18V6Z" />
      <path d="M15.2 9.2a4 4 0 0 1 0 5.6M18 6.5a8 8 0 0 1 0 11" />
    </>
  ),
  volumeOff: (
    <>
      <path d="M11 6 6.5 9.5H3.5v5h3L11 18V6Z" />
      <path d="m16 9.5 5 5M21 9.5l-5 5" />
    </>
  ),
  bell: (
    <>
      <path d="M6 9a6 6 0 1 1 12 0c0 5 2 6.5 2 6.5H4s2-1.5 2-6.5Z" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </>
  ),
  flame: <path d="M12 3.5c.8 2.8 4 4.5 4 8.5a4 4 0 1 1-8 0c0-2 1-3.3 2-4.5.3 1.4 1.2 2 1.8 2-.4-2.1-.6-4 .2-6Z" />,
  rain: (
    <>
      <path d="M7 13.5a4 4 0 1 1 1.1-7.8 5 5 0 0 1 9.5 1.8 3 3 0 0 1-.6 6H7Z" />
      <path d="M9 17l-1 3M13 17l-1 3M17 17l-1 3" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5v4.8l3.2 1.8" />
    </>
  ),
};

export default function Icon({ name, size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}
