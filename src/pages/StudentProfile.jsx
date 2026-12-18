import { useState, useEffect, useContext } from "react";
import { useParams, useNavigate, Link, Navigate } from "react-router-dom";
import FoodChipList from "../components/FoodChipList";
import ActivityCard from "../components/ActivityCard";
import SideColumn from "../components/SideColumn";
import { AuthContext } from "../context/AuthContext";
import { getUserById, getAllUsers } from "../api/users";
import useConnections from "../hooks/useConnections";
import { toCardShape } from "../utils/students";
import { findSimilarStudents } from "../utils/similar";
import usePageTitle from "../hooks/usePageTitle";

// photo or gray avatar default
function Avatar({ student }) {
    if (student.profilePicture) {
        return <img className="avatar-fill" src={student.profilePicture} alt="" />;
    }
    return (
        <svg className="avatar-fill" viewBox="0 0 80 80" aria-hidden="true">
            <circle cx="40" cy="31" r="11" />
            <path d="M16 80 C16 58 28 48 40 48 C52 48 64 58 64 80 Z" />
        </svg>
    );
}

function StudentProfile() {
    const { user: myProfile } = useContext(AuthContext);
    const { id } = useParams();
    const navigate = useNavigate();
    const { connectedIds, pendingIds, toggleConnect } = useConnections();

    const [student, setStudent] = useState(null);
    const [allStudents, setAllStudents] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [error, setError] = useState("");
    usePageTitle(student ? student.name : "Student");

    // load this one student whenever id in URL changes
    useEffect(() => {
        let ignore = false;
        setIsLoading(true);
        setNotFound(false);
        setError("");

        getUserById(id).then((user) => {
                if (!ignore) setStudent(toCardShape(user));
            }).catch((err) => {
                console.error(err);
                if (ignore) return;
                if (err.status === 404) setNotFound(true);
                else setError("Couldn't load this profile. Please try again in a moment.");
            }).finally(() => {
                if (!ignore) setIsLoading(false);
            });

        return () => {
            ignore = true;
        };
    }, [id]);

    useEffect(() => {
        let ignore = false;
        getAllUsers().then((data) => {
            if (!ignore) setAllStudents(data.map(toCardShape));
        }).catch((err) => console.error(err));
        return () => {
            ignore = true;
        };
    }, []);

    // clicking sidebar suggestion swaps profile, start back at top
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [id]);

    // visiting own card takes to your editable profile
    if (myProfile && String(myProfile.id) === String(id)) {
        return <Navigate to="/profile" replace />;
    }

    if (isLoading) {
        return (
            <main className="page">
                <div className="loading">
                    <div className="spinner" aria-hidden="true"></div>
                    <p>Loading profile…</p>
                </div>
            </main>
        );
    }

    if (notFound || error || !student) {
        return (
            <main className="page">
                <h1 className="page-title">{notFound ? "Student not found" : "Something went wrong"}</h1>
                <p className="page-subtitle">
                    {notFound ? "That profile doesn't exist or was removed." : error}
                </p>
                <Link to="/discover" className="btn-primary">Back to Discover</Link>
            </main>
        );
    }

    const isConnected = connectedIds.includes(student.id);
    const isPending = pendingIds.includes(student.id);
    const halls = student.halls ?? [];
    const foods = student.foods ?? [];
    const similar = findSimilarStudents(student, allStudents, [myProfile?.id]);

    function handleConnect() {
        if (!myProfile) {
            navigate("/login");
            return;
        }
        toggleConnect(student.id);
    }

    // PLACEHOLDER: replace with real messaging once it exists
    function handleMessage() {
        if (!myProfile) {
            navigate("/login");
            return;
        }
        console.log("TODO: open a conversation with student", student.id);
    }

    return (
        <main className="page">
            <div className="profile-grid">
                <div className="profile-column">

                    {/* ---------- banner + photo ---------- */}
                    <div className="student-hero">
                        <div className="student-banner" aria-hidden="true"></div>
                        <div className="student-hero-avatar">
                            <Avatar student={student} />
                        </div>
                    </div>

                    {/* ---------- name / meta / buttons ---------- */}
                    <section className="student-info-card">
                        <div className="student-info-header">
                            <h1 className="student-info-name">{student.name}</h1>
                            <div className="student-profile-actions">
                                <button type="button" className="btn-outline" onClick={handleMessage} title="Messaging coming soon">
                                    Message
                                </button>
                                <button type="button" className={`btn-connect${isConnected ? " connected" : ""}${isPending ? " pending" : ""}`} onClick={handleConnect}>
                                    {isConnected ? "Connected" : isPending ? "Pending" : "Connect"}
                                </button>
                            </div>
                        </div>

                        <p className="student-info-meta">
                            {student.year} · {student.major}
                        </p>
                    </section>

                    {/* ---------- usually at / about / favorite foods ---------- */}
                    <section className="student-details-card">
                        <div className="details-section">
                            <h2 className="student-section-title">Usually at</h2>
                            <p className="student-info-block">
                                {halls.length > 0 ? halls.join(" ⋅ ") : "No dining halls listed yet."}
                            </p>
                        </div>

                        <div className="details-section">
                            <h2 className="student-section-title">About</h2>
                            <p className="student-info-block">{student.bio || "No bio yet."}</p>
                        </div>

                        <div className="details-section">
                            <h2 className="student-section-title">Favorite foods</h2>
                            {foods.length > 0 ? (
                                <FoodChipList foods={foods} />
                            ) : (
                                <p className="student-info-block">No favorite foods yet.</p>
                            )}
                        </div>
                    </section>

                    {/* ---------- activity ---------- */}
                    <ActivityCard key={student.id} student={student} />
                </div>

                <SideColumn students={allStudents} similar={similar} />
            </div>
        </main>
    );
}

export default StudentProfile;