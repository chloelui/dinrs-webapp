import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { getPosts } from "../api/posts";

export default function usePosts({ authorId } = {}) {
    const { user } = useContext(AuthContext);   // gets logged-in user from context
    const viewerId = user?.id;
    const [posts, setPosts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let ignore = false;
        setIsLoading(true);
        setError("");
        getPosts({ authorId, viewerId }).then((data) => !ignore && setPosts(data)).catch(
            () => !ignore && setError("Couldn't load posts. Please refresh to try again.")
        ).finally(() => !ignore && setIsLoading(false));
        return () => {
            ignore = true;
        };
    }, [authorId, viewerId]);

    const updatePost = (id, changes) =>
        setPosts((list) =>
        changes ? list.map((p) => (p.id === id ? { ...p, ...changes } : p)) : list.filter((p) => p.id !== id)
        );

    return { posts, setPosts, updatePost, isLoading, error };
}