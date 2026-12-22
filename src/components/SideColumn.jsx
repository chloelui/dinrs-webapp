import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import Avatar from "./Avatar";
import { AuthContext } from "../context/AuthContext";
import usePosts from "../hooks/usePosts";
import useConnections from "../hooks/useConnections";

function SideColumn({ students, similar, similarTitle = "Similar students" }) {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const { connectedIds, pendingIds, toggleConnect } = useConnections();
    const { posts } = usePosts();

    const byId = new Map(students.map((s) => [s.id, s]));

    // foods from the author's profile that the post text mentions
    const mentioned = (post) =>
        (byId.get(post.authorId)?.foods ?? []).filter((f) =>
            post.content.toLowerCase().includes(f.toLowerCase())
        );

    const weekAgo = Date.now() - 7 * 86400000;
    const recent = posts.filter((p) => p.diningHall && new Date(p.createdAt) > weekAgo);
    const trending = [...new Set(recent.map((p) => p.diningHall))]
        .map((name) => {
            const inHall = recent.filter((p) => p.diningHall === name);
            const foods = inHall.flatMap(mentioned);
            const count = (f) => foods.filter((x) => x === f).length;
            const top = [...foods].sort((a, b) => count(b) - count(a))[0];
            return { name, total: inHall.length, label: top ?? `${inHall.length} ${inHall.length === 1 ? "post" : "posts"}` };
        })
        .sort((a, b) => b.total - a.total)
        .slice(0, 3);

    function handleConnect(id) {
        if (!user) {
            navigate("/login");
            return;
        }
        toggleConnect(id);
    }

    const connectButton = (id) => (
        <button
            type="button"
            className={`btn-connect feed-connect${pendingIds.includes(id) ? " pending" : ""}${connectedIds.includes(id) ? " connected" : ""}`}
            onClick={() => handleConnect(id)}
        >
            {connectedIds.includes(id) ? "Connected" : pendingIds.includes(id) ? "Pending" : "Connect"}
        </button>
    );

    return (
        <aside className="feed-sidebar">
            <section className="feed-panel">
                <h2>{similarTitle}</h2>
                {similar.length === 0 && <p className="request-meta">No similar students yet.</p>}
                {similar.map((s) => (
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
    );
}

export default SideColumn;