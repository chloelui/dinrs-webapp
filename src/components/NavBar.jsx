import { useContext } from "react";
import { NavLink, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { MessageIcon } from "./Icons";
import useUnreadMessages from "../hooks/useUnreadMessages";

const linkClass = ({ isActive }) => (isActive ? "nav-link active" : "nav-link");

function NavBar() {
  const { user, isLoggedIn, isRestoring, logout } = useContext(AuthContext);
  const unread = useUnreadMessages();

  return (
    <header className="navbar">
      <Link to="/" className="navbar-logo">dinrs</Link>
      <nav className="navbar-links">
        <NavLink to="/posts" className={linkClass}>Posts</NavLink>
        <NavLink to="/discover" className={linkClass}>Discover</NavLink>
        <NavLink to="/about" className={linkClass}>About</NavLink>
      </nav>
      <div className="navbar-actions">
        {isRestoring ? null : isLoggedIn ? (
          <>
            <NavLink to="/requests" aria-label="Connection requests" title="Connection requests" className={({ isActive }) => (isActive ? "nav-icon active" : "nav-icon")}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <line x1="19" y1="8" x2="19" y2="14" />
                <line x1="16" y1="11" x2="22" y2="11" />
              </svg>
            </NavLink>

            <NavLink to="/messages" title="Messages" aria-label={unread > 0 ? `Messages (${unread} unread)` : "Messages"} className={({ isActive }) => (isActive ? "nav-icon active" : "nav-icon")}>
              <MessageIcon />
              {unread > 0 && <span className="nav-badge">{unread > 9 ? "9+" : unread}</span>}
            </NavLink>

            <NavLink to="/profile" aria-label="My profile" className={({ isActive }) => (isActive ? "navbar-avatar active" : "navbar-avatar")}>
              {user.photoUrl ? (
                <img src={user.photoUrl} alt="" />
              ) : (
                <svg viewBox="0 0 80 80" aria-hidden="true">
                  <circle cx="40" cy="31" r="11" />
                  <path d="M16 80 C16 58 28 48 40 48 C52 48 64 58 64 80 Z" />
                </svg>
              )}
            </NavLink>
            <button type="button" className="btn-outline" onClick={logout}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/create-profile" className="btn-outline">Sign up</Link>
            <Link to="/login" className="btn-primary">Log in</Link>
          </>
        )}
      </div>
    </header>
  );
}

export default NavBar;