import { NavLink, Link } from "react-router-dom";

const links = [
  { label: "Home", to: "/" },
  { label: "Discover", to: "/discover" },
  { label: "About", to: null },       // page doesn't exist yet
];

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