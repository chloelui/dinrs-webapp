import { useContext, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { signUp } from "../api/users";
import { AuthContext } from "../context/AuthContext";
import usePageTitle from "../hooks/usePageTitle";

function Login({ onLogin }) {
    const { login } = useContext(AuthContext);
    const location = useLocation();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isFirstTime, setIsFirstTime] = useState(false);  {/* for existing users w/o passwords */}
    const [message, setMessage] = useState(location.state?.message ?? "");
    const [isBusy, setIsBusy] = useState(false);
    usePageTitle("Log In");

    async function handleSubmit(event) {
        event.preventDefault();
        setIsBusy(true);
        setMessage("");
        try {
        if (isFirstTime) {
            const result = await signUp(email, password);
            setMessage(result.message);
            setIsFirstTime(false);
        } else {
            await login(email, password);
        }
        } catch (err) {
        setMessage(err.message);
        } finally {
        setIsBusy(false);
        }
    }

    return (
        <main className="form-page">
        <div className="form-card form-card-narrow">
            <h1 className="form-title">{isFirstTime ? "Set a password" : "Log in"}</h1>
            <form onSubmit={handleSubmit}>
            <div className="form-field">
                <label className="form-label" htmlFor="login-email">Email</label>
                <input className="form-input form-input-wide" id="login-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="form-field">
                <label className="form-label" htmlFor="login-password">Password</label>
                <input className="form-input form-input-wide" id="login-password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            {message && <p className="form-error" role="status">{message}</p>}
            <div className="form-actions">
                <button type="submit" className="btn-primary" disabled={isBusy}>
                {isBusy ? "Please wait..." : isFirstTime ? "Set password" : "Log in"}
                </button>
            </div>
            </form>
            <p className="form-footnote">New to dinrs? <Link to="/create-profile">Sign up</Link></p>
        </div>
        </main>
    );
}

export default Login;