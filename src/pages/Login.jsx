import { useState } from "react";
import { Link } from "react-router-dom";
import { getAllUsers } from "../api/users";

function Login({ onLogin }) {
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [isChecking, setIsChecking] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();

        const cleaned = email.trim().toLowerCase();
        if (!/^\S+@\S+\.\S+$/.test(cleaned)) {
            setError("Enter a valid email address.");
            return;
        }

        setIsChecking(true);
        setError("");

        try {
            const users = await getAllUsers();
            const match = users.find((u) => (u.email || "").toLowerCase() === cleaned);

            if (!match) {
                setError("We couldn't find an account with that email. Try signing up instead.");
                return;
            }
            onLogin(match);
        } catch (err) {
            console.error(err);
            setError("Something went wrong. Please try again.");
        } finally {
            setIsChecking(false);
        }
    }

    return (
        <main className="form-page">
            <div className="form-card form-card-narrow">
                <h1 className="form-title">Log in</h1>
                <form onSubmit={handleSubmit} noValidate>
                    <div className="form-field">
                        <label className="form-label" htmlFor="login-email">Email</label>
                        <input
                            className="form-input form-input-wide"
                            id="login-email"
                            type="email"
                            placeholder="you@u.northwestern.edu"
                            value={email}
                            onChange={(event) => {
                                setEmail(event.target.value);
                                setError("");
                            }}
                        />
                        {error && <p className="form-error">{error}</p>}
                    </div>

                    <div className="form-actions">
                        <button type="submit" className="btn-primary" disabled={isChecking}>
                            {isChecking ? "Checking..." : "Log in"}
                        </button>
                    </div>
                </form>

                <p className="form-footnote">
                    New to dinrs? <Link to="/create-profile">Sign up</Link>
                </p>
            </div>
        </main>
    );
}

export default Login;