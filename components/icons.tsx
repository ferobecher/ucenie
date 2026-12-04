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
