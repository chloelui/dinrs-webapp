import { useState, useEffect, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import Avatar from "./Avatar";
import { AuthContext } from "../context/AuthContext";
import { setLike, getComments, addComment, deleteComment, deletePost, timeAgo } from "../api/posts";
import { CommentIcon, HeartIcon } from "./Icons";

function PostCard({ post, onChange, badge, children, showAllComments = false, commentLimit = 3 }) {
    const { user } = useContext(AuthContext);
    const meId = user?.id;
    const navigate = useNavigate();
    const [comments, setComments] = useState(null); // only fetch comments once someone opens them
    const [isOpen, setIsOpen] = useState(showAllComments);
    const [draft, setDraft] = useState("");
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("");
    const linkOnly = !showAllComments && commentLimit === 0;

    async function run(action) {
        if (busy) return;
        setBusy(true);
        setMessage("");
        try {
            await action();
        } catch (err) {
            setMessage(err.message);
        } finally {
            setBusy(false);
        }
    }

    // send logged-out visitors to login page instead of letting them like/comment
    const needLogin = (action) => () => (meId ? run(action) : navigate("/login"));

    const toggleLike = needLogin(async () => {
        onChange(post.id, await setLike(post.id, !post.likedByMe));
    });

    function loadComments() {
        run(async () => {
            const list = await getComments(post.id);
            setComments(list);
            onChange(post.id, { commentCount: list.length });
        });
    }

    function toggleComments() {
        if (linkOnly) {
            navigate(`/posts/${post.id}`);
            return;
        }
        setIsOpen(!isOpen);
        if (!isOpen) loadComments();
    }

    // load comments immediately on single-post page
    useEffect(() => {
        if (showAllComments) loadComments();
    }, [post.id]);

    const submitComment = needLogin(async () => {
        if (!draft.trim()) return;
        const saved = await addComment(post.id, draft);
        const list = [...(comments ?? []), saved];
        setComments(list);
        setDraft("");
        onChange(post.id, { commentCount: list.length });
    });

    const removeComment = (id) =>
        run(async () => {
            await deleteComment(id);
            const list = comments.filter((c) => c.id !== id);
            setComments(list);
            onChange(post.id, { commentCount: list.length });
        });

    const removePost = () => {
        if (!window.confirm("Delete this post?")) return;
        run(async () => {
            await deletePost(post.id);
            onChange(post.id, null);
        });
    };

    async function share() {
        const url = `${window.location.origin}/posts/${post.id}`;
        try {
            if (navigator.share) await navigator.share({ title: `${post.author.name} on dinrs`, url });
            else {
                await navigator.clipboard.writeText(url);
                setMessage("Link copied");
            }
        } catch (err) {
            if (err.name !== "AbortError") setMessage(`Copy this link: ${url}`);
        }
    }

    const isClickable = !showAllComments;
    function openPost(event) {
        if (!isClickable) return;
        if (event.target.closest("a, button, input, textarea, select, label, .comments")) return;
        if (window.getSelection()?.toString()) return;
        navigate(`/posts/${post.id}`);
    }

    // decide which comments to show
    const visibleComments = showAllComments ? comments : comments?.slice(-commentLimit);
    const hasMoreComments = !showAllComments && (linkOnly ? post.commentCount > 0 : comments?.length > commentLimit);

    return (
        <article className={`feed-post${isClickable ? " clickable" : ""}`} onClick={openPost}>
            <header className="feed-post-header">
                <Avatar src={post.author.profilePicture} userId={post.authorId} name={post.author.name} />
                <div className="request-text">
                    <Link to={`/students/${post.authorId}`} className="request-name">{post.author.name}</Link>
                    <Link to={`/posts/${post.id}`} className="request-meta">
                        {post.diningHall && `${post.diningHall} · `}{timeAgo(post.createdAt)}
                    </Link>
                </div>
                {badge}
            </header>
            <p className="feed-text">{post.content}</p>
            {post.imageUrl && <img className="feed-image" src={post.imageUrl} alt={`Shared by ${post.author.name}`} />}
            {children}

            <footer className="feed-actions">
                <button type="button" aria-pressed={post.likedByMe} onClick={toggleLike}>
                    <HeartIcon filled={post.likedByMe} /> {post.likeCount} Likes
                </button>
                <button type="button" aria-expanded={isOpen} onClick={toggleComments}><CommentIcon /> {post.commentCount} Comments</button>
                <button type="button" onClick={share}>↗ Share</button>
                {meId === post.authorId && <button type="button" onClick={removePost}>Delete</button>}
            </footer>
            {message && <p className="request-meta" role="status">{message}</p>}
            {isOpen && (
                <div className="comments">
                    {visibleComments?.map((c) => (
                        <div key={c.id} className="comment">
                            <Avatar src={c.author.profilePicture} userId={c.author.id} name={c.author.name} />
                            <div className="request-text">
                                <Link to={`/students/${c.author.id}`} className="post-author">{c.author.name}</Link>
                                <span className="feed-comment-text">{c.content}</span>
                                <span className="post-time">{timeAgo(c.createdAt)}</span>
                            </div>
                            {meId === c.author.id && (
                                <button type="button" className="back-link" onClick={() => removeComment(c.id)}>Delete</button>
                            )}
                        </div>
                    ))}
                    <form className="comment-form" onSubmit={(e) => { e.preventDefault(); submitComment(); }}>
                        <input className="search-input composer-input" aria-label="Write a comment" placeholder="Write a comment..." maxLength={500} value={draft} onChange={(e) => setDraft(e.target.value)} />
                        <button className="btn-primary" disabled={busy || !draft.trim()}>Reply</button>
                    </form>
                </div>
            )}
            {hasMoreComments && (
                <div className="activity-more">
                    <Link to={`/posts/${post.id}`} className="activity-more-link" aria-label={`See all ${post.commentCount} comments on this post`}>
                        More
                    </Link>
                </div>
            )}
        </article>
    );
}

export default PostCard;