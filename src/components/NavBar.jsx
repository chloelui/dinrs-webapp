import { NavLink, Link } from "react-router-dom";

const links = [
  { label: "Home", to: "/" },
  { label: "Discover", to: "/discover" },
  { label: "About", to: null },       // page doesn't exist yet
];

// person with + icon for connection requests
function RequestsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <line x1="19" y1="8" x2="19" y2="14" />
      <line x1="16" y1="11" x2="22" y2="11" />
    </svg>
  );
}

function NavBar({ profile, isRestoring }) {
  const isLoggedIn = profile !== null;

  return (
    <header className="navbar">
      <div className="navbar-logo">dinrs</div>
      <nav className="navbar-links">
        {links.map((link) =>
          link.to ? (
            <NavLink
              key={link.label}
              to={link.to}
              end={link.to === "/"}
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              {link.label}
            </NavLink>
          ) : (
            <a key={link.label} href="#" className="nav-link">
              {link.label}
            </a>
          )
        )}
      </nav>

      <div className="navbar-actions">
        {isRestoring ? null : isLoggedIn ? (
          <>
            <NavLink to="/requests" aria-label="Connection requests" title="Connection requests" className={({ isActive }) => (isActive ? "nav-icon active" : "nav-icon")}>
              <RequestsIcon />
            </NavLink>
            <NavLink to="/profile"
              aria-label="My profile"
              className={({ isActive }) => (isActive ? "navbar-avatar active" : "navbar-avatar")}
            >
              {profile.photoUrl ? (
                <img src={profile.photoUrl} alt="" />
              ) : (
                <svg viewBox="0 0 80 80" aria-hidden="true">
                  <circle cx="40" cy="31" r="11" />
                  <path d="M16 80 C16 58 28 48 40 48 C52 48 64 58 64 80 Z" />
                </svg>
              )}
            </NavLink>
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