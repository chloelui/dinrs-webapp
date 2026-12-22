import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import PostCard from "../components/PostCard";
import Avatar from "../components/Avatar";
import FoodChipList from "../components/FoodChipList";
import usePosts from "../hooks/usePosts";
import useConnections from "../hooks/useConnections";
import { getAllUsers } from "../api/users";
import { createPost } from "../api/posts";
import { toCardShape } from "../utils/students";
import { ImageIcon } from "../components/Icons";
import usePageTitle from "../hooks/usePageTitle";

const TABS = ["All posts", "Connections", "Recommended"];

function Posts() {
    const { user } = useContext(AuthContext);
    const meId = user.id;
    const { connectedIds, pendingIds, toggleConnect } = useConnections();
    const { posts, setPosts, updatePost, isLoading, error } = usePosts();
    const [students, setStudents] = useState([]);
    const [tab, setTab] = useState(TABS[0]);
    const [hall, setHall] = useState("");
    const [draft, setDraft] = useState("");
    const [draftHall, setDraftHall] = useState("");
    const [image, setImage] = useState(null);
    const [fileKey, setFileKey] = useState(0);
    const [isPosting, setIsPosting] = useState(false);
    const [postError, setPostError] = useState("");
    const [loadError, setLoadError] = useState("");
    usePageTitle("Posts");

    useEffect(() => {
        let ignore = false;
        getAllUsers().then((data) => !ignore && setStudents(data.map(toCardShape))).catch(() => !ignore && setLoadError("Couldn't load students. Please refresh."));
        return () => {
            ignore = true;
        };
    }, []);

    const byId = new Map(students.map((s) => [s.id, s]));
    const me = byId.get(meId);

    const shared = (s) => [
        ...(s.foods ?? []).filter((f) => me?.foods?.includes(f)),
        ...(s.halls ?? []).filter((h) => me?.halls?.includes(h)),
    ];
    const isRecommended = (s) => s.id !== meId && !connectedIds.includes(s.id) && shared(s).length > 0;

    const suggestions = students.filter(isRecommended).sort((a, b) => shared(b).length - shared(a).length).slice(0, 3);

    const mentioned = (post) => 
        (byId.get(post.authorId)?.foods ?? []).filter((f) =>
            post.content.toLowerCase().includes(f.toLowerCase())
        );

    const allHalls = [...new Set([...students.flatMap((s) => s.halls ?? []), ...posts.map((p) => p.diningHall)])].filter(Boolean).sort();
    
    const weekAgo = Date.now() - 7 * 86400000;
    const recent = posts.filter((p) => p.diningHall && new Date(p.createdAt) > weekAgo);
    const trending = [...new Set(recent.map((p) => p.diningHall))]
        .map((name) => {
            const inHall = recent.filter((p) => p.diningHall === name);
            const foods = inHall.flatMap(mentioned);
            const count = (f) => foods.filter((x) => x === f).length;
            const top = [...foods].sort((a, b) => count(b) - count(a))[0];
            return { name, total: inHall.length, label: top ?? `${inHall.length} ${inHall.length === 1 ? "post" : "posts"}` };
        }).sort((a, b) => b.total - a.total).slice(0, 3);

    const visible = posts.filter((p) => {
        const author = byId.get(p.authorId);
        if (!author || (hall && p.diningHall !== hall)) return false;
        if (tab === "Connections") return connectedIds.includes(p.authorId);
        if (tab === "Recommended") return isRecommended(author);
        return true;
    });

    // creating a post
    async function handleSubmit(e) {
        e.preventDefault();
        if (!draft.trim() || isPosting) return;
        setIsPosting(true);
        setPostError("");
        try {
            const form = new FormData();
            form.append("content", draft);
            form.append("diningHall", draftHall);
            if (image) form.append("image", image);
            const saved = await createPost(form);
            setPosts((current) => [saved, ...current]);
            setDraft("");
            setImage(null);
            setFileKey((k) => k + 1);
            setTab(TABS[0]);
            setHall("");
        } catch (err) {
            setPostError(err.message);
        } finally {
            setIsPosting(false);
        }
    }

    const connectButton = (id) => (
        <button type="button" className={`btn-connect feed-connect${pendingIds.includes(id) ? " pending" : ""}${connectedIds.includes(id) ? " connected" : ""}`} onClick={() => toggleConnect(id)}>
            {connectedIds.includes(id) ? "Connected" : pendingIds.includes(id) ? "Pending" : "Connect"}
        </button>
    );

    const hallOptions = allHalls.map((h) => <option key={h}>{h}</option>);

    return (
        <main className="feed-page">
            <div className="feed-column">
                <div className="feed-filters">
                    {TABS.map((t) => (
                        <button key={t} type="button" aria-pressed={tab === t} className="feed-tab" onClick={() => setTab(t)}>
                            {t}
                        </button>
                    ))}
                    <select className="filter-pill feed-hall" aria-label="Filter by dining hall" value={hall} onChange={(e) => setHall(e.target.value)}>
                        <option value="">Dining hall</option>
                        {hallOptions}
                    </select>
                </div>

                <form className="composer" onSubmit={handleSubmit}>
                    <Avatar src={me?.profilePicture ?? user.photoUrl} />
                    <input className="search-input composer-input" aria-label="New post" placeholder="Share what you ate today..." maxLength={1000} value={draft} onChange={(e) => setDraft(e.target.value)} />
                    <select className="filter-pill" aria-label="Where did you eat?" value={draftHall} onChange={(e) => setDraftHall(e.target.value)}>
                        <option value="">Where?</option>
                        {hallOptions}
                    </select>
                    <label className="photo-pick">
                        <ImageIcon />
                        <span>{image ? image.name : "Photo"}</span>
                        <input key={fileKey} type="file" accept="image/*" className="visually-hidden" onChange={(e) => setImage(e.target.files[0] ?? null)} />
                    </label>
                    <button className="btn-primary" disabled={!draft.trim() || isPosting}>
                        {isPosting ? "Posting…" : "Post"}
                    </button>
                </form>
                {postError && <p className="error-message" role="alert">{postError}</p>}

                {isLoading && <p className="loading">Loading posts…</p>}
                {(loadError || error) && <p className="error-message">{loadError || error}</p>}
                {!isLoading && !error && visible.length === 0 && <p className="empty-message">No posts here yet.</p>}
                {visible.map((post) => {
                    const author = byId.get(post.authorId);
                    const tags = mentioned(post);
                    const recommended = isRecommended(author);
                    return (
                        <PostCard key={post.id} post={post} onChange={updatePost} badge={
                                connectedIds.includes(author.id) ? (
                                <span className="feed-badge">✓ Connected</span>
                                ) : (
                                recommended && <span className="feed-badge recommended">✦ Recommended</span>
                                )
                            }
                        >
                        {tags.length > 0 && <FoodChipList foods={tags} />}
                        {recommended && (
                            <div className="feed-common">
                                <span>You both like {shared(author).slice(0, 3).join(", ")}</span>
                                {connectButton(author.id)}
                            </div>
                        )}
                        </PostCard>
                    );
                })}
            </div>

            {/* pinned right-hand column */}
            <aside className="feed-sidebar">
                <section className="feed-panel">
                    <h2>People you may like</h2>
                    {suggestions.length === 0 && <p className="request-meta">No suggestions yet.</p>}
                    {suggestions.map((s) => (
                        <div key={s.id} className="suggestion">
                            <Avatar src={s.profilePicture} userId={s.id} name={s.name} />
                            <Link to={`/students/${s.id}`} className="request-text">{s.name}</Link>
                            {connectButton(s.id)}
                        </div>
                    ))}
                </section>
                <section className="feed-panel">
                    <h2>Trending in dining halls</h2>
                    {trending.length === 0 && <p className="request-meta">Nothing trending this week.</p>}
                    {trending.map((t) => (
                        <p key={t.name} className="request-meta">{t.name} · {t.label}</p>
                    ))}
                </section>
            </aside>
        </main>
    );
}

export default Posts;