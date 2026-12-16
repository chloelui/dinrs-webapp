import { useState, useEffect, useContext } from "react";
import { useParams, Link } from "react-router-dom";
import PostCard from "../components/PostCard";
import { AuthContext } from "../context/AuthContext";
import { getPost } from "../api/posts";

function PostPage() {
    const { id } = useParams();
    const { user } = useContext(AuthContext);
    const meId = user?.id;
    const [post, setPost] = useState(null);
    const [status, setStatus] = useState("Loading post...");

    useEffect(() => {
        let ignore = false;
        setPost(null);
        setStatus("Loading post...");
        getPost(id, meId).then((data) => !ignore && setPost(data)).catch((err) => !ignore && setStatus(err.message));
        return () => {
            ignore = true;
        };
    }, [id, meId]);

    const update = (_, changes) => {
        if (!changes) setStatus("Post deleted.");
        setPost((p) => (changes ? { ...p, ...changes } : null));
    };

    return (
        <main className="page">
            <div className="student-profile">
                <Link to="/posts" className="back-link">← Back to posts</Link>
                {post ? <PostCard post={post} onChange={update} showAllComments /> : <p className="empty-message">{status}</p>}
            </div>
        </main>
    );
}

export default PostPage;