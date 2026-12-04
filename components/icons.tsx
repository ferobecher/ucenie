const Icon = ({ d, size = 18 }: { d: string; size?: number }) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
export const Check = ({ size }: { size?: number }) => <Icon size={size} d="M5 13l4.5 4.5L19 7" />;
export const ArrowRight = () => <Icon d="M5 12h14M13 6l6 6-6 6" />;
export const ChevronLeft = () => <Icon d="M15 5l-7 7 7 7" />;
export const ChevronRight = () => <Icon d="M9 5l7 7-7 7" />;
export const Contrast = () => (
  <svg className="icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2" />
    <path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" />
  </svg>
);
export const Play = () => (
  <svg className="icon" width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8a.8.8 0 0 0-1.2.7z" fill="currentColor" /></svg>
);
export const ChevronDown = () => <Icon size={14} d="M5 9l7 7 7-7" />;

/** Ikony z návrhu, mriežka 20 x 20. */
const D = {
  plus: "M10 4v12M4 10h12", x: "M5 5l10 10M15 5L5 15", lock: "M5 9h10v8H5zM7 9V6a3 3 0 0 1 6 0v3",
  people: "M7.5 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM2.5 16c0-3 2-4.5 5-4.5s5 1.5 5 4.5M13 4.2a2.5 2.5 0 0 1 0 4.6M15 11.8c1.6.6 2.5 2 2.5 4.2",
  school: "M2 8l8-4 8 4-8 4zM5 10v4c3 2 7 2 10 0v-4",
  pen: "M4 16l1-4 9-9 3 3-9 9zM12 5l3 3", marker: "M6 11l6-7 4 4-7 6zM6 11l-2 3 2 2 3-2M3 18h14", eraser: "M3 12l8-8 6 6-7 7H7zM7 8l6 6",
  lasso: "M10 12c-5 0-8-1.5-8-4s3-4.5 8-4.5 8 2 8 4.5-3 4-8 4zM6 11.5c-1 2 1 3 0 5.5",
  text: "M4 5V4h12v1M10 4v12M7.5 16h5", image: "M3 4h14v12H3zM3 14l4-4 3 3 3-3 4 4M7 7.5h.01",
  undo: "M7 4L3 8l4 4M3 8h9a4 4 0 0 1 0 8H8", redo: "M13 4l4 4-4 4M17 8H8a4 4 0 0 0 0 8h4",
  share: "M10 12V3M6 6l4-4 4 4M4 11v6h12v-6", fold: "M4 7l6 6 6-6", unfold: "M4 13l6-6 6 6",
  trash: "M4 6h12M8 6V4h4v2M6 6l1 11h6l1-11M9 9v5M11 9v5", minus: "M4 10h12",
  finger: "M8 10V4.5a1.5 1.5 0 0 1 3 0V9l4 1c1 .3 1.5 1 1.3 2l-.8 5h-6c-1-1.5-2.5-3.5-4-5 1-1 2-.5 2.5.5",
  home: "M3 9l7-6 7 6v8H3zM8 17v-5h4v5", book: "M4 4h5l1 1 1-1h5v12h-5l-1 1-1-1H4zM10 5v12", cal: "M3 5h14v12H3zM3 9h14M7 3v3M13 3v3",
  user: "M10 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3.5 17c.5-3.5 3-5 6.5-5s6 1.5 6.5 5",
};
export type IconName = keyof typeof D;
export const I = ({ k, size = 20 }: { k: IconName; size?: number }) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={D[k]} /></svg>
);
export const HasVideo = () => <svg className="icon" width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4v12l11-6z" fill="currentColor" /></svg>;
