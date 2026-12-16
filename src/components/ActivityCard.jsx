import { Link } from "react-router-dom";
import PostCard from "./PostCard";
import usePosts from "../hooks/usePosts";

function ActivityCard({ student, showAll = false, headerAction }) {
    const { posts, updatePost, isLoading, error } = usePosts({ authorId: student.id });

    // newest first, whatever order the server returns
    const sorted = [...posts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const shown = showAll ? sorted : sorted.slice(0, 3);
    const hasMore = !showAll && sorted.length > 3;

    return (
        <section className="activity-section">
            <div className={showAll ? undefined : "student-activity-card"}>
                {!showAll && (
                    <div className="activity-header">
                        <h2 className="student-section-title">Activity</h2>
                        {headerAction}
                    </div>
                )}

                {error && <p className="error-message">{error}</p>}
                {isLoading && <p className="post-time">Loading...</p>}
                {!isLoading && !error && posts.length === 0 && (
                    <p className="post-time">{student.name} hasn't posted anything yet.</p>
                )}
                <div className="post-list">
                    {!isLoading && shown.map((post) => (
                        <PostCard key={post.id} post={post} onChange={updatePost} commentLimit={0} />
                    ))}
                </div>

                {hasMore && (
                    <div className="activity-more">
                        <Link
                            to={`/students/${student.id}/posts`}
                            className="activity-more-link"
                            aria-label={`See all posts by ${student.name}`}
                        >
                            More
                        </Link>
                    </div>
                )}
            </div>
        </section>
    );
}

export default ActivityCard;