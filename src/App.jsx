import { useContext } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import "./App.css";
import { AuthContext } from "./context/AuthContext";
import { AuthProvider } from "./context/AuthProvider";
import ProtectedRoute from "./components/ProtectedRoute";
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
import Posts from "./pages/Posts";
import PostPage from "./pages/PostPage";
import StudentPosts from "./pages/StudentPosts";
import About from "./pages/About";
import ContactUs from "./pages/ContactUs";
import Safety from "./pages/Safety";
import Messages from "./pages/Messages";

function AppRoutes() {
  const { isLoggedIn } = useContext(AuthContext);

  return (
    <div className="app">
      < NavBar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/discover" element={<Discover />} />
        <Route path="/posts" element={<ProtectedRoute><Posts /></ProtectedRoute>} />
        <Route path="/posts/:id" element={<PostPage />} />
        <Route path="/login" element={isLoggedIn ? <Navigate to="/profile" replace /> : <Login />} />
        <Route path="/create-profile" element={<CreateProfile />} />
        <Route path="/profile" element={<ProtectedRoute><MyProfile /></ProtectedRoute>} />
        <Route path="/requests" element={<ProtectedRoute><Requests /></ProtectedRoute>} />
        <Route path="/students/:id" element={<StudentProfile />} />
        <Route path="/students/:id/posts" element={<StudentPosts />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/safety" element={<Safety />} />
        <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
        <Route path="/messages/:userId" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;