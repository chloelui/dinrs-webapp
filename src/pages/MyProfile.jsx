import { useState, useEffect, useMemo, useContext } from "react";
import ProfilePhotoEditor from "../components/ProfilePhotoEditor";
import EditableText from "../components/EditableText";
import EditActions from "../components/EditActions";
import DiningHallCheckboxes from "../components/DiningHallCheckboxes";
import FoodChipList from "../components/FoodChipList";
import FoodAddInput from "../components/FoodAddInput";
import ActivityCard from "../components/ActivityCard";
import MakePostModal from "../components/MakePostModal";
import SideColumn from "../components/SideColumn";
import usePageTitle from "../hooks/usePageTitle";
import { PlusIcon } from "../components/Icons";
import { AuthContext } from "../context/AuthContext";
import { getAllUsers } from "../api/users";
import { toCardShape } from "../utils/students";
import { findSimilarStudents } from "../utils/similar";

const validators = {
  name: (v) => (v.split(/\s+/).filter(Boolean).length < 2 ? "Enter your first and last name." : ""),
  graduationYear: (v) => (/^\d{4}$/.test(v) ? "" : "Enter a 4-digit year, like 2028."),
  major: (v) => (v === "" ? "Enter your major." : ""),
  bio: (v) => (v === "" ? "Write a short bio." : ""),
};

function MyProfile() {
    const { user: profile, isRestoring: isLoading, updateProfile: onUpdateProfile, deleteProfile: onDeleteProfile, logout: onLogout} = useContext(AuthContext);
    const [allStudents, setAllStudents] = useState([]);
    const [isEditingHalls, setIsEditingHalls] = useState(false);
    const [draftHalls, setDraftHalls] = useState([]);
    const [isEditingFoods, setIsEditingFoods] = useState(false);
    const [draftFoods, setDraftFoods] = useState([]);
    const [activityVersion, setActivityVersion] = useState(0);
    const [isPostOpen, setIsPostOpen] = useState(false);

    // load all students once
    useEffect(() => {
        let ignore = false;
        getAllUsers().then((data) => {
            if (!ignore) setAllStudents(data.map(toCardShape));
        }).catch((err) => console.error(err));
        return () => {
            ignore = true;
        };
    }, []);

    const foodSuggestions = useMemo(() => [...new Set(allStudents.flatMap((s) => s.foods))].sort(), [allStudents]);

    const hallOptions = useMemo(() => [...new Set([...allStudents.flatMap((s) => s.halls ?? []), ...(profile?.halls ?? [])])].sort(), [allStudents, profile]);

    usePageTitle(`${profile.name}`);

    if (isLoading) {
        return (
            <main className="page">
                <div className="loading">
                    <div className="spinner" aria-hidden="true"></div>
                    <p>Loading your profile…</p>
                </div>
            </main>
        );
    }

    if (!profile) return null;

    /* ----- photo ----- */
    function handleChangePhoto(file) {
        onUpdateProfile({ photoFile: file });
    }

    function handleRemovePhoto() {
        onUpdateProfile({ photoFile: null });
    }

    /* ----- dining halls ----- */
    function startEditingHalls() {
        setDraftHalls(profile.halls);
        setIsEditingHalls(true);
    }
    function saveHalls() {
        onUpdateProfile({ halls: draftHalls });
        setIsEditingHalls(false);
    }
    function cancelHalls() {
        setIsEditingHalls(false);
    }

    /* ----- favorite foods ----- */
    function startEditingFoods() {
        setDraftFoods(profile.foods);
        setIsEditingFoods(true);
    }
    function saveFoods() {
        onUpdateProfile({ foods: draftFoods });
        setIsEditingFoods(false);
    }
    function cancelFoods() {
        setIsEditingFoods(false);
    }

    /* ----- similar students ----- */
    const similar = findSimilarStudents(profile, allStudents);

    return (
        <main className="page">
            <div className="profile-grid">
                <div className="profile-column">

                    {/* ---------- banner + editable photo ---------- */}
                    <div className="student-hero">
                        <div className="student-banner" aria-hidden="true"></div>
                        <div className="student-hero-editor">
                            <ProfilePhotoEditor photoUrl={profile.photoUrl} name={profile.name} onChangePhoto={handleChangePhoto} onRemovePhoto={handleRemovePhoto} />
                        </div>
                    </div>

                    {/* ---------- name / meta / account buttons ---------- */}
                    <section className="student-info-card">
                        <div className="student-info-header">
                            <EditableText label="name" value={profile.name} validate={validators.name} onSave={(name) => onUpdateProfile({ name })}>
                                <h1 className="student-info-name">{profile.name}</h1>
                            </EditableText>

                            <div className="own-actions">
                                <button type="button" className="btn-outline" onClick={onLogout}>
                                    Log out
                                </button>
                                <button
                                    type="button"
                                    className="btn-danger"
                                    onClick={() => {
                                        if (window.confirm("Delete your profile? This can't be undone.")) {
                                            onDeleteProfile();
                                        }
                                    }}
                                >
                                    Delete profile
                                </button>
                            </div>
                        </div>

                        <div className="student-info-meta-row">
                            <EditableText label="graduation year" value={profile.graduationYear} validate={validators.graduationYear} inputMode="numeric" maxLength={4} onSave={(graduationYear) => onUpdateProfile({ graduationYear })}>
                                <span className="profile-meta">Class of {profile.graduationYear}</span>
                            </EditableText>

                            <span className="meta-sep" aria-hidden="true">·</span>

                            <EditableText label="major" value={profile.major} validate={validators.major} onSave={(major) => onUpdateProfile({ major })}>
                                <span className="profile-meta">{profile.major}</span>
                            </EditableText>
                        </div>
                    </section>

                    {/* ---------- usually at / about / favorite foods ---------- */}
                    <section className="student-details-card">
                        <div className="details-section">
                            <h2 className="student-section-title">Usually at</h2>
                            <div className="inline-row">
                                <p className="student-info-block">
                                    {profile.halls.length > 0 ? profile.halls.join(" ⋅ ") : "No dining halls selected yet."}
                                </p>
                                {!isEditingHalls && (
                                    <button type="button" className="btn-plus" onClick={startEditingHalls} aria-label="Edit dining halls">
                                        <PlusIcon />
                                    </button>
                                )}
                            </div>

                            {isEditingHalls && (
                                <div className="edit-panel">
                                    <DiningHallCheckboxes selected={draftHalls} onChange={setDraftHalls} max={5} />
                                    <EditActions onSave={saveHalls} onCancel={cancelHalls} />
                                </div>
                            )}
                        </div>

                        <div className="details-section">
                            <h2 className="student-section-title">About</h2>
                            <EditableText label="about me" value={profile.bio} validate={validators.bio} multiline alignTop onSave={(bio) => onUpdateProfile({ bio })}>
                                <p className="student-info-block">{profile.bio}</p>
                            </EditableText>
                        </div>

                        <div className="details-section">
                            <h2 className="student-section-title">Favorite foods</h2>
                            <FoodChipList
                                foods={isEditingFoods ? draftFoods : profile.foods}
                                onRemove={
                                    isEditingFoods
                                    ? (food) => setDraftFoods(draftFoods.filter((f) => f !== food))
                                    : undefined
                                }
                            >
                                {!isEditingFoods && (
                                    <button type="button" className="btn-plus" onClick={startEditingFoods} aria-label="Add favorite foods">
                                        <PlusIcon />
                                    </button>
                                )}
                            </FoodChipList>

                            {isEditingFoods && (
                                <div className="edit-panel">
                                    <FoodAddInput existingFoods={draftFoods} onAddFood={(food) => setDraftFoods([...draftFoods, food])} suggestions={foodSuggestions} autoFocus max={10} />
                                    <EditActions onSave={saveFoods} onCancel={cancelFoods} />
                                </div>
                            )}
                        </div>
                    </section>

                    {/* ---------- activity ---------- */}
                    <ActivityCard key={activityVersion} student={{ id: profile.id, name: profile.name }} headerAction={
                            <button type="button" className="btn-plus" onClick={() => setIsPostOpen(true)} aria-label="Make a post">
                                <PlusIcon />
                            </button>
                        } 
                    />
                </div>

                <SideColumn students={allStudents} similar={similar} />
            </div>

            {isPostOpen && (
                <MakePostModal hallOptions={hallOptions} onClose={() => setIsPostOpen(false)} onPosted={() => setActivityVersion((v) => v + 1)} />
            )}
        </main>
    );
}

export default MyProfile;