import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import StudentCard from "../components/StudentCard";
import { AuthContext } from "../context/AuthContext";
import { getAllUsers } from "../api/users";
import useConnections from "../hooks/useConnections";
import { toCardShape } from "../utils/students";
import usePageTitle from "../hooks/usePageTitle";

const steps = [
  { number: 1, title: "Create a profile", text: "Add your name, year, and major." },
  { number: 2, title: "Pick your dining halls and foods", text: "Choose where and what you love to eat." },
  { number: 3, title: "Connect with people who match", text: "Send a request to someone who shares your tastes." },
];

function Home() {
    const user = useContext(AuthContext);
    const meId = user?.id;
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const { connectedIds, pendingIds, toggleConnect } = useConnections();
    usePageTitle("Home");

    useEffect(() => {
        let ignore = false;
        async function loadUsers() {
            try {
                const data = await getAllUsers();
                if (!ignore) setUsers(data);
            } catch (err) {
                console.error(err);
                if (!ignore) setError("Couldn't load students. Please try again in a moment.");
            } finally {
                if (!ignore) setIsLoading(false);
            }
        }
        loadUsers();
        return () => {
            ignore = true;
        };
    }, []);

    const featuredUsers = users.filter((u) => u.id !== meId).slice(0, 4);

    return (
        <main>
            {/* hero */}
            <section className="section hero">
                <div className="hero-text">
                    <h1 className="hero-title">Everyone is a diner</h1>
                    <p className="hero-subtitle">Meet students who eat where you eat.</p>
                    <div className="hero-buttons">
                        <Link to="/discover" className="btn-primary">Get Started</Link>
                        <Link to="/discover" className="btn-outline">Browse Students</Link>
                    </div>
                </div>
                <img className="hero-image" src="/hero.jpg" alt="Friends sharing a meal around a table" />
            </section>

            {/* how it works */}
            <section className="how-it-works">
                <div className="section">
                    <h2 className="section-title">How it works.</h2>
                    <div className="steps-grid">
                        {steps.map((step) => (
                            <div key={step.number} className="step-card">
                                <div className="step-number">{step.number}</div>
                                <h3 className="step-title">{step.title}</h3>
                                <p className="step-text">{step.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* featured students */}
            <section className="section">
                <h2 className="section-title">Featured students</h2>

                {isLoading && (
                    <div className="loading">
                        <div className="spinner" aria-hidden="true"></div>
                        <p>Loading students…</p>
                    </div>
                )}

                {error && <p className="error-message">{error}</p>}

                {!isLoading && !error && (
                    <div className="featured-grid">
                        {featuredUsers.map((student) => (
                            <StudentCard
                                key={student.id}
                                student={toCardShape(student)}
                                isConnected={connectedIds.includes(student.id)}
                                isPending={pendingIds.includes(student.id)}
                                onToggleConnect={toggleConnect}
                            />
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}

export default Home;