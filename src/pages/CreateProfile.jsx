import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PhotoUpload from "../components/PhotoUpload";
import FoodChipInput from "../components/FoodChipInput";
import { buildUserFormData, createUser, signUp } from "../api/users";
import DiningHallCheckboxes from "../components/DiningHallCheckboxes";

const FIELDS = [
  { name: "name", label: "Name", placeholder: "Your full name" },
  { name: "email", label: "Email", type: "email", placeholder: "you@u.northwestern.edu" },
  { name: "password", label: "Password", type: "password", placeholder: "At least 6 characters" },
  { name: "graduationYear", label: "Graduation year", placeholder: "e.g., 2028" },
  { name: "major", label: "Major", placeholder: "e.g., Biology" },
];

// empty object means sign-up form is valid
function validate(values, image) {
  const errors = {};
  if (values.name.trim().split(/\s+/).length < 2) errors.name = "Enter your first and last name.";
  if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) errors.email = "Enter a valid email address.";
  if (values.password.length < 6) errors.password = "Use at least 6 characters.";
  if (!/^\d{4}$/.test(values.graduationYear.trim())) errors.graduationYear = "Enter a 4-digit year, like 2028.";
  if (!values.major.trim()) errors.major = "Enter your major.";
  if (!values.bio.trim()) errors.bio = "Write a short bio.";
  if (!image) errors.image = "Please upload a profile photo.";
  return errors;
}

function CreateProfile({ onSaveProfile }) {
    const navigate = useNavigate();
    const [values, setValues] = useState({ name: "", email: "", password: "", graduationYear: "", major: "", bio: "" });
    const [image, setImage] = useState(null);
    const [halls, setHalls] = useState([]);
    const [foods, setFoods] = useState([]);
    const [errors, setErrors] = useState({});
    const [isSaving, setIsSaving] = useState(false);
    const [submitError, setSubmitError] = useState("");

    function handleChange(event) {
        const { name, value } = event.target;
        setValues({ ...values, [name]: value });
        setErrors({ ...errors, [name]: undefined }); // clear this field's error as they type
    }

    async function handleSubmit(event) {
        event.preventDefault();
        const newErrors = validate(values, image);
        setErrors(newErrors);
        if (Object.keys(newErrors).length > 0) return;

        setIsSaving(true);
        setSubmitError("");
        try {
            await signUp(values.email, values.password);
            await createUser(buildUserFormData({ ...values, image, halls, foods }));
            navigate("/login", { state: { message: "Check your email to confirm, then log in." } });
        } catch (err) {
            setSubmitError(err.message);
        } finally {
            setIsSaving(false);
        }
    }

    return (
        <main className="form-page">
        <div className="form-card">
            <h1 className="form-title">Create your profile</h1>
            <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
                {FIELDS.map(({ name, label, type = "text", placeholder }) => (
                <div className="form-field" key={name}>
                    <label className="form-label" htmlFor={name}>{label}</label>
                    <input className="form-input" id={name} name={name} type={type} placeholder={placeholder} value={values[name]} onChange={handleChange} />
                    {errors[name] && <p className="form-error">{errors[name]}</p>}
                </div>
                ))}
            </div>
            <div className="form-field">
                <label className="form-label" htmlFor="bio">Bio</label>
                <textarea className="form-input form-input-wide" id="bio" name="bio" placeholder="Tell people a little about yourself and what you like to eat." value={values.bio} onChange={handleChange} />
                {errors.bio && <p className="form-error">{errors.bio}</p>}
            </div>
            <div className="form-field">
                <PhotoUpload file={image} error={errors.image} onFileChange={(file) => { setImage(file); setErrors({ ...errors, image: undefined }); }} />
            </div>
            <fieldset className="form-field">
                <legend className="form-label">Dining halls you visit</legend>
                <DiningHallCheckboxes selected={halls} onChange={setHalls} />
            </fieldset>
            <div className="form-field">
                <span className="form-label">Favorite foods</span>
                <FoodChipInput foods={foods} onFoodsChange={setFoods} />
            </div>
            {submitError && <p className="form-error">{submitError}</p>}
            <div className="form-actions">
                <button type="submit" className="btn-primary" disabled={isSaving}>{isSaving ? "Saving..." : "Save Profile"}</button>
                <button type="button" className="btn-outline" onClick={() => navigate("/")}>Cancel</button>
            </div>
            </form>
        </div>
        </main>
    );
}

export default CreateProfile;