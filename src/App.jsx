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
import {
  getUserById,
  updateUser,
  deleteUser,
  buildUpdateFormData,
  userToProfile,
} from "./api/users";

const MY_ID_KEY = "dinrs-my-user-id";

function App() {
  const navigate = useNavigate();
  const [myProfile, setMyProfile] = useState(null);
  const [isRestoring, setIsRestoring] = useState(() => localStorage.getItem(MY_ID_KEY) !== null);
  const location = useLocation();
  const leavingOnPurpose = useRef(false);

  useEffect(() => {
    if (location.pathname !== "/profile") leavingOnPurpose.current = false;
  }, [location.pathname]);

  const isLoggedIn = myProfile !== null;

  // if this browser remembers a profile id, fetch that profile
  useEffect(() => {
    const savedId = localStorage.getItem(MY_ID_KEY);
    if (!savedId) return;

    let ignore = false;
    getUserById(savedId)
      .then((user) => {
        if (!ignore) setMyProfile(userToProfile(user));
      })
      .catch((err) => {
        console.error(err);
        if (err.status === 404) localStorage.removeItem(MY_ID_KEY); // that user was deleted
      })
      .finally(() => {
        if (!ignore) setIsRestoring(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  function handleLogin(user) {
    setMyProfile(userToProfile(user));
    localStorage.setItem(MY_ID_KEY, String(user.id));
    navigate("/profile");
  }

  function handleLogout() {
    leavingOnPurpose.current = true;
    localStorage.removeItem(MY_ID_KEY);
    setMyProfile(null);
    navigate("/");
  }

  // called by CreateProfile with user object API created
  function handleSaveProfile(user) {
    setMyProfile(userToProfile(user));
    localStorage.setItem(MY_ID_KEY, String(user.id));
  }

  async function handleUpdateProfile(changes) {
    try {
      const updated = await updateUser(myProfile.id, buildUpdateFormData(changes));
      setMyProfile(userToProfile(updated));
    } catch (err) {
      console.error(err);
      alert(`Couldn't save your change: ${err.message}`);
    }
  }

  async function handleDeleteProfile() {
    try {
      await deleteUser(myProfile.id);
      localStorage.removeItem(MY_ID_KEY);
      leavingOnPurpose.current = true;
      setMyProfile(null);
      navigate("/");
    } catch (err) {
      console.error(err);
      alert(`Couldn't delete your profile: ${err.message}`);
    }
  }

  return (
    <div className="app">
      <NavBar profile={myProfile} isRestoring={isRestoring} />

      <Routes>
        <Route path="/" element={<Home myProfile={myProfile} />} />
        <Route path="/discover" element={<Discover isLoggedIn={isLoggedIn} myProfile={myProfile} />} />
        <Route path="/login" element={isLoggedIn ? < Navigate to="/profile" replace /> : <Login onLogin={handleLogin} />} />
        <Route path="/create-profile" element={<CreateProfile onSaveProfile={handleSaveProfile} />} />
        <Route
          path="/profile"
          element={
            isLoggedIn || isRestoring ? (
              <MyProfile
                profile={myProfile}
                isLoading={isRestoring}
                onUpdateProfile={handleUpdateProfile}
                onDeleteProfile={handleDeleteProfile}
                onLogout={handleLogout}
              />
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