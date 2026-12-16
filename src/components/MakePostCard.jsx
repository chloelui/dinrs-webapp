import { useState } from "react";
import { createPost } from "../api/posts";
import { ImageIcon } from "./Icons";

function MakePostCard({ hallOptions, onPosted }) {
    const [isOpen, setIsOpen] = useState(false);
    const [draft, setDraft] = useState("");
    const [hall, setHall] = useState("");
    const [image, setImage] = useState(null);
    const [fileKey, setFileKey] = useState(0); 
    const [isPosting, setIsPosting] = useState(false);
    const [error, setError] = useState("");

    function close() {
        setDraft("");
        setHall("");
        setImage(null);
        setFileKey((k) => k + 1);
        setError("");
        setIsOpen(false);
    }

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
            close();
            onPosted();
        } catch (err) {
            setError(err.message);
        } finally {
            setIsPosting(false);
        }
    }

    return (
        <section className="make-post">
            <h2 className="make-post-title">Make a post</h2>

            {!isOpen ? (
                <button type="button" className="make-post-open" aria-label="Create a post" onClick={() => setIsOpen(true)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                        <path d="M12 5v14M5 12h14" />
                    </svg>
                </button>
            ) : (
                <form onSubmit={handleSubmit} onKeyDown={(e) => e.key === "Escape" && close()}>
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
                            {hallOptions.map((h) => (<option key={h} value={h}>{h}</option>))}
                        </select>

                        <label className="photo-pick">
                            <ImageIcon />
                            <span>{image ? image.name : "Photo"}</span>
                            <input key={fileKey} type="file" accept="image/*" className="visually-hidden" onChange={(e) => setImage(e.target.files[0] ?? null)}/>
                        </label>
                    </div>

                    {error && <p className="form-error" role="alert">{error}</p>}

                    <div className="make-post-actions">
                        <button type="submit" className="btn-primary btn-small" disabled={!draft.trim() || isPosting}>
                            {isPosting ? "Posting…" : "Post"}
                        </button>
                        <button type="button" className="btn-outline btn-small" onClick={close}>
                            Cancel
                        </button>
                    </div>
                </form>
            )}
        </section>
    );
}

export default MakePostCard;