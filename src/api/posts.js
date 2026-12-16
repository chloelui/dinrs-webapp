import { request } from "./users";

const jsonBody = (method, body) => ({method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)});

export function getPosts({ authorId, viewerId } = {}) {
    const params = new URLSearchParams();
    if (authorId) params.set("authorId", authorId);
    if (viewerId) params.set("viewerId", viewerId);
    return request(`/posts?${params}`);
}

export const getPost = (id, viewerId) => request(`/posts/${id}?viewerId=${viewerId ?? ""}`);
export const createPost = (formData) => request("/posts", { method: "POST", body: formData });
export const deletePost = (id) => request(`/posts/${id}`, { method: "DELETE" });

export const setLike = (id, liked) => request(`/posts/${id}/likes`, { method: liked ? "PUT" : "DELETE" });

export const getComments = (id) => request(`/posts/${id}/comments`);
export const addComment = (id, content) => request(`/posts/${id}/comments`, jsonBody("POST", { content }));
export const deleteComment = (id) => request(`/posts/comments/${id}`, { method: "DELETE" });

// how long ago post was made
export function timeAgo(date) {
  const mins = Math.floor((Date.now() - new Date(date)) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
  return `${Math.floor(mins / 1440)}d ago`;
}