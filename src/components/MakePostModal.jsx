import { useState, useEffect } from "react";
import { createPost } from "../api/posts";
import { ImageIcon } from "./Icons";

function MakePostModal({ hallOptions, onClose, onPosted }) {
    const [draft, setDraft] = useState("");
    const [hall, setHall] = useState("");
    const [image, setImage] = useState(null);
    const [isPosting, setIsPosting] = useState(false);
    const [error, setError] = useState("");

    // escape to close pop-up
    useEffect(() => {
        function handleKeyDown(event) {
            if (event.key === "Escape") onClose();
        }
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);

    // stop page behind pop-up from scrolling while it's open
    useEffect(() => {
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previous;
        };
    }, []);

    async function handleSubmit(event) {
        event.preventDefault();
        if (!draft.trim() || isPosting) return;

        setIsPosting(true);
        setError("");
        try {
            const form = new FormData();
            form.append("content", draft);
            form.append("diningHall", hall);
            if (image) form.append("image", image);
            await createPost(form);
            onPosted();
            onClose();
        } catch (err) {
            setError(err.message);
            setIsPosting(false);
        }
    }

    return (
        <div className="post-modal-overlay" onClick={onClose}>
            <div className="post-modal" role="dialog" aria-modal="true" aria-labelledby="post-modal-title" onClick={(event) => event.stopPropagation()}>
                <h2 id="post-modal-title" className="post-modal-title">Make a post</h2>

                <form onSubmit={handleSubmit}>
                    <textarea
                        className="form-input form-input-wide make-post-text"
                        aria-label="New post"
                        placeholder="Share what you ate today..."
                        rows={4}
                        maxLength={1000}
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        autoFocus
                    />

                    <div className="make-post-options">
                        <select className="filter-pill" aria-label="Where did you eat?" value={hall} onChange={(e) => setHall(e.target.value)}>
                            <option value="">Where?</option>
                            {hallOptions.map((h) => (
                                <option key={h} value={h}>{h}</option>
                            ))}
                        </select>

                        <label className="photo-pick">
                            <ImageIcon />
                            <span>{image ? image.name : "Photo"}</span>
                            <input type="file" accept="image/*" className="visually-hidden" onChange={(e) => setImage(e.target.files[0] ?? null)} />
                        </label>
                    </div>

                    {error && <p className="form-error" role="alert">{error}</p>}

                    <div className="make-post-actions">
                        <button type="submit" className="btn-primary btn-small" disabled={!draft.trim() || isPosting}>
                            {isPosting ? "Posting…" : "Post"}
                        </button>
                        <button type="button" className="btn-outline btn-small" onClick={onClose}>
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default MakePostModal;