import { useState, useEffect, useContext } from "react";
import { useParams, Link } from "react-router-dom";
import ActivityCard from "../components/ActivityCard";
import { AuthContext } from "../context/AuthContext";
import { getUserById } from "../api/users";
import { toCardShape } from "../utils/students";
import usePageTitle from "../hooks/usePageTitle";

function StudentPosts() {
    const { id } = useParams();
    const { user } = useContext(AuthContext);
    const [student, setStudent] = useState(null);
    const [status, setStatus] = useState("Loading posts...");
    usePageTitle(student ? student.name : "Student");

    useEffect(() => {
        let ignore = false;
        setStudent(null);
        setStatus("Loading posts...");

        getUserById(id)
            .then((data) => !ignore && setStudent(toCardShape(data)))
            .catch((err) => !ignore && setStatus(err.status === 404 ? "Student not found." : "Couldn't load posts."));

        return () => {
            ignore = true;
        };
    }, [id]);

    const isMe = String(user?.id) === String(id);

    return (
        <main className="page">
            <div className="student-profile">
                <Link to={isMe ? "/profile" : `/students/${id}`} className="back-link">
                    ← Back to {isMe ? "my profile" : "profile"}
                </Link>

                {student ? (
                    <>
                        <h1 className="posts-page-title">{isMe ? "My posts" : `${student.name}'s posts`}</h1>
                        <ActivityCard student={{ id: student.id, name: student.name }} showAll />
                    </>
                ) : (
                    <p className="empty-message">{status}</p>
                )}
            </div>
        </main>
    );
}

export default StudentPosts;