import { request } from "./users";

export const getConversations = () => request("/messages/conversations");
export const getUnreadCount = () => request("/messages/unread-count");
export const getThread = (userId) => request(`/messages/with/${userId}`);

export function sendMessage(userId, content, image) {
  const form = new FormData();
  form.append("content", content);
  if (image) form.append("image", image);
  return request(`/messages/with/${userId}`, { method: "POST", body: form });
}

export const editMessage = (id, content) =>
  request(`/messages/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content }) });

export const deleteMessage = (id) => request(`/messages/${id}`, { method: "DELETE" });