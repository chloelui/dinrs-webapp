export default function Avatar({ src }) {
  return (
    <div className="request-avatar">
      {src ? (
        <img src={src} alt="" />
      ) : (
        <svg viewBox="0 0 80 80" aria-hidden="true">
          <circle cx="40" cy="31" r="11" />
          <path d="M16 80 C16 58 28 48 40 48 C52 48 64 58 64 80 Z" />
        </svg>
      )}
    </div>
  );
}