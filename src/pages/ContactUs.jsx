import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { sendContactMessage } from "../api/contact";
import usePageTitle from "../hooks/usePageTitle";

const MAX_WORDS = 500;
const countWords = (text) => text.trim().split(/\s+/).filter(Boolean).length;

function validate(values) {
    const errors = {};
    if (!values.firstName.trim()) errors.firstName = "Enter your first name.";
    if (!values.lastName.trim()) errors.lastName = "Enter your last name.";
    if (!values.message.trim()) errors.message = "Write a message.";
    else if (countWords(values.message) > MAX_WORDS) errors.message = `Keep it to ${MAX_WORDS} words or fewer.`;
    return errors;
}

function ContactUs() {
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [values, setValues] = useState({ firstName: "", lastName: "", email: user?.email ?? "", message: ""});
    const [errors, setErrors] = useState({});
    const [isSending, setIsSending] = useState(false);
    const [submitError, setSubmitError] = useState("");
    const [isSent, setIsSent] = useState(false);
    const wordCount = countWords(values.message);
    usePageTitle("Contact us");

    function handleChange(event) {
        const { name, value } = event.target;
        setValues({ ...values, [name]: value });
        setErrors({ ...errors, [name]: undefined });
    }

    async function handleSubmit(event) {
        event.preventDefault();
        const newErrors = validate(values);
        setErrors(newErrors);
        if (Object.keys(newErrors).length > 0) return;

        setIsSending(true);
        setSubmitError("");
        try {
            await sendContactMessage({ firstName: values.firstName, lastName: values.lastName, message: values.message });
            setIsSent(true);
        } catch (err) {
            setSubmitError(err.message);
        } finally {
            setIsSending(false);
        }
    }

    if (isSent) {
        return (
            <main className="form-page">
                <div className="form-card">
                    <h1 className="form-title has-subtitle">Message sent</h1>
                    <p className="page-subtitle">Thanks for reaching out!</p>
                    <button type="button" className="btn-primary" onClick={() => navigate("/")}>Back to Home</button>
                </div>
            </main>
        );
    }

    const field = (name, label, type = "text", readOnly = false) => (
        <div className="form-field">
            <label className="form-label" htmlFor={name}>{label}</label>
            <input className="form-input form-input-wide" id={name} name={name} type={type} value={values[name]} onChange={handleChange} readOnly={readOnly} />
            {errors[name] && <p className="form-error">{errors[name]}</p>}
        </div>
    );

    return (
        <main className="form-page">
            <div className="form-card">
                <h1 className="form-title has-subtitle">Contact us</h1>
                <p className="page-subtitle">Got any questions or suggestions? Let us know!</p>

                <form onSubmit={handleSubmit} noValidate>
                    <div className="form-grid">
                        {field("firstName", "First name")}
                        {field("lastName", "Last name")}
                    </div>
                    {field("email", "Email", "email", true)}

                    <div className="form-field">
                        <label className="form-label" htmlFor="message">Message</label>
                        <textarea className="form-input form-input-wide" id="message" name="message" rows={6} value={values.message} onChange={handleChange} />
                        <p className={wordCount > MAX_WORDS ? "word-count over" : "word-count"}>{wordCount} / {MAX_WORDS} words</p>
                        {errors.message && <p className="form-error">{errors.message}</p>}
                    </div>

                    {submitError && <p className="form-error" role="alert">{submitError}</p>}

                    <div className="form-actions">
                        <button type="submit" className="btn-primary" disabled={isSending}>{isSending ? "Sending..." : "Submit"}</button>
                        <button type="button" className="btn-outline" onClick={() => navigate("/")}>Cancel</button>
                    </div>
                </form>
            </div>
        </main>
    );
}

export default ContactUs;