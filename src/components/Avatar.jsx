import { Link } from "react-router-dom";

export default function Avatar({ src, userId, name }) {
  const picture = src ? (
    <img src={src} alt="" />
  ) : (
    <svg viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="31" r="11" />
      <path d="M16 80 C16 58 28 48 40 48 C52 48 64 58 64 80 Z" />
    </svg>
  );

  if (userId == null) return <div className="request-avatar">{picture}</div>;
  
  return (
    <Link to={`/students/${userId}`} className="request-avatar" aria-label={name ? `View ${name}'s profile` : "View profile"}>
      {picture}
    </Link>
  );
}