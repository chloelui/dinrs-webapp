import { useState, useEffect, useRef } from "react";
import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import "./App.css";
import NavBar from "./components/NavBar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Discover from "./pages/Discover";
import Login from "./pages/Login";
import CreateProfile from "./pages/CreateProfile";
import MyProfile from "./pages/MyProfile";
import NotFound from "./pages/NotFound";
import Requests from "./pages/Requests";
import StudentProfile from "./pages/StudentProfile";
import { getMe, getUserById, updateUser, deleteUser, buildUpdateFormData, userToProfile } from "./api/users";
import { hasSession, clearSession } from "./api/session";

function App() {
  const navigate = useNavigate();
  const [myProfile, setMyProfile] = useState(null);
  const [isRestoring, setIsRestoring] = useState(hasSession);
  const location = useLocation();
  const leavingOnPurpose = useRef(false);
  const isLoggedIn = myProfile !== null;

  useEffect(() => {
    if (location.pathname !== "/profile") leavingOnPurpose.current = false;
  }, [location.pathname]);

  useEffect(() => {
    const onExpired = () => setMyProfile(null);
    window.addEventListener("dinrs-logout", onExpired);
    return () => window.removeEventListener("dinrs-logout", onExpired);
  }, []);

  useEffect(() => {
    if (!hasSession()) return;
    let ignore = false;
    getMe()
      .then(({ profile }) => (profile ? getUserById(profile.id) : null))
      .then((user) => !ignore && user && setMyProfile(userToProfile(user)))
      .catch((err) => console.error(err))
      .finally(() => !ignore && setIsRestoring(false));
    return () => {
      ignore = true;
    };
  }, []);

  function handleLogin(user) {
    setMyProfile(userToProfile(user));
    navigate("/profile");
  }

  function handleLogout() {
    leavingOnPurpose.current = true;
    clearSession();
    setMyProfile(null);
    navigate("/");
  }

  async function handleUpdateProfile(changes) {
    try {
      const updated = await updateUser(myProfile.id, buildUpdateFormData(changes));
      setMyProfile(userToProfile(updated));
    } catch (err) {
      alert(`Couldn't save your change: ${err.message}`);
    }
  }

  async function handleDeleteProfile() {
    try {
      await deleteUser(myProfile.id);
      handleLogout();
    } catch (err) {
      alert(`Couldn't delete your profile: ${err.message}`);
    }
  }

  return (
    <div className="app">
      <NavBar profile={myProfile} isRestoring={isRestoring} />
      <Routes>
        <Route path="/" element={<Home myProfile={myProfile} />} />
        <Route path="/discover" element={<Discover isLoggedIn={isLoggedIn} myProfile={myProfile} />} />
        <Route path="/login" element={isLoggedIn ? <Navigate to="/profile" replace /> : <Login onLogin={handleLogin} />} />
        <Route path="/create-profile" element={<CreateProfile />} />
        <Route
          path="/profile"
          element={
            isLoggedIn || isRestoring ? (
              <MyProfile profile={myProfile} isLoading={isRestoring} onUpdateProfile={handleUpdateProfile} onDeleteProfile={handleDeleteProfile} onLogout={handleLogout} />
            ) : (
              <Navigate to={leavingOnPurpose.current ? "/" : "/login"} replace />
            )
          }
        />
        <Route path="/requests" element={<Requests myProfile={myProfile} isRestoring={isRestoring} />} />
        <Route path="/students/:id" element={<StudentProfile myProfile={myProfile} />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </div>
  );
}

export default App;