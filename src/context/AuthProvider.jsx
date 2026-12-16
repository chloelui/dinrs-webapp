import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "./AuthContext";
import { logIn, getMe, getUserById, updateUser, deleteUser, buildUpdateFormData, userToProfile } from "../api/users";
import { hasSession, clearSession } from "../api/session";

async function loadMyProfile() {
  const { email, profile } = await getMe();
  if (!profile) return null;
  return { ...userToProfile(await getUserById(profile.id)), email };
}

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [user, setUser] = useState(null);
  const [isRestoring, setIsRestoring] = useState(hasSession);
  const leavingOnPurpose = useRef(false);

  useEffect(() => {
    if (pathname === "/") leavingOnPurpose.current = false;
  }, [pathname]);

  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener("dinrs-logout", onExpired);
    return () => window.removeEventListener("dinrs-logout", onExpired);
  }, []);

  useEffect(() => {
    if (!hasSession()) return;
    loadMyProfile().then(setUser).catch((err) => console.error(err)).finally(() => setIsRestoring(false));
  }, []);

  async function login(email, password) {
    await logIn(email, password);
    const profile = await loadMyProfile();
    if (!profile) {
      clearSession();
      throw new Error("No profile found for this login. Please sign up.");
    }
    setUser(profile);
  }

  function logout() {
    leavingOnPurpose.current = true;
    clearSession();
    setUser(null);
    navigate("/");
  }

  async function updateProfile(changes) {
    try {
      const updated = await updateUser(user.id, buildUpdateFormData(changes));
      setUser(userToProfile(updated));
    } catch (err) {
      alert(`Couldn't save your change: ${err.message}`);
    }
  }

  async function deleteProfile() {
    try {
      await deleteUser(user.id);
      logout();
    } catch (err) {
      alert(`Couldn't delete your profile: ${err.message}`);
    }
  }

  const value = { user, isLoggedIn: user !== null, isRestoring, leavingOnPurpose, login, logout, updateProfile, deleteProfile };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}