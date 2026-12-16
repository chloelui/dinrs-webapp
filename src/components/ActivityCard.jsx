import PostCard from "./PostCard";
import usePosts from "../hooks/usePosts";

function ActivityCard({ student }) {
    const { posts, updatePost, isLoading, error } = usePosts({ authorId: student.id });

    return (
        <section className="student-activity-card">
            <h2 className="student-section-title">Activity</h2>
            {error && <p className="error-message">{error}</p>}
            {isLoading && <p className="post-time">Loading...</p>}
            {!isLoading && !error && posts.length === 0 && (
                <p className="post-time">{student.name} hasn't posted anything yet.</p>
            )}
            <div className="post-list">
                {!isLoading && posts.map((post) => (
                    <PostCard key={post.id} post={post} onChange={updatePost} />
                ))}
            </div>
        </section>
    );
}

export default ActivityCard;