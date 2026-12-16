const iconProps = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
};

export function PencilIcon() {
    return (
        <svg {...iconProps}>
            <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
        </svg>
    );
}

export function PlusIcon() {
  return (
    <svg {...iconProps}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg {...iconProps}>
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

export function CommentIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3.5c-5 0-9 3-9 6.7 0 2.1 1.3 4 3.4 5.2-.3 1.4-1 2.6-2.1 3.6 2.2-.2 4.1-1 5.6-2.2.7.1 1.4.2 2.1.2 5 0 9-3 9-6.8S17 3.5 12 3.5z" />
    </svg>
  );
}

export function ImageIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <circle cx="16.5" cy="9" r="1.8" />
      <path d="M3 17l5.5-5 4 3.5 3-2.5 5.5 4.5" />
    </svg>
  );
}

export function HeartIcon({ filled = false, className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20.5C12 20.5 3.5 15.4 3.5 9.4A4.9 4.9 0 0 1 12 6.6 4.9 4.9 0 0 1 20.5 9.4C20.5 15.4 12 20.5 12 20.5Z" />
    </svg>
  );
}