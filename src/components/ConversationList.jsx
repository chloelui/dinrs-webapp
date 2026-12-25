import { Link } from "react-router-dom";
import Avatar from "./Avatar";
import { listTime } from "../utils/chatTime";

function preview({ content, hasImage, fromMe }) {
  const text = content || (hasImage ? "Sent a photo" : "");
  return fromMe ? `You: ${text}` : text;
}

function ConversationList({ conversations, selectedId }) {
  if (conversations === null) return <p className="dm-empty">Loading…</p>;

  if (conversations.length === 0) {
    return (
      <p className="dm-empty">
        No conversations yet. Open a connected student's profile and press Message to start one.
      </p>
    );
  }

  return (
    <ul className="dm-list">
      {conversations.map((c) => {
        const isSelected = c.user.id === selectedId;
        const isUnread = c.unread && !isSelected;
        return (
          <li key={c.user.id}>
            <Link to={`/messages/${c.user.id}`} className={`dm-item${isSelected ? " selected" : ""}${isUnread ? " unread" : ""}`}>
              <Avatar src={c.user.profilePicture} />
              <div className="dm-item-text">
                <span className="dm-item-top">
                  <span className="dm-item-name">{c.user.name}</span>
                  <span className="dm-item-time">{listTime(c.lastMessage.createdAt)}</span>
                </span>
                <span className="dm-item-preview">{preview(c.lastMessage)}</span>
              </div>
              {isUnread && <span className="dm-dot" aria-label="Unread" />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default ConversationList;