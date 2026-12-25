import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import Avatar from "./Avatar";
import { ImageIcon, SendIcon } from "./Icons";
import usePolling from "../hooks/usePolling";
import { getThread, sendMessage, editMessage, deleteMessage } from "../api/messages";
import { bubbleTime } from "../utils/chatTime";

function ChatThread({ userId, onActivity }) {
  const [thread, setThread] = useState(null);      // { user, canMessage, messages }
  const [loadError, setLoadError] = useState("");
  const [draft, setDraft] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);         // prevent double sends
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState("");
  const alive = useRef(true);
  const listRef = useRef(null);
  const fileRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const data = await getThread(userId);
      if (!alive.current) return;
      setThread(data);
      setLoadError("");
    } catch (err) {
      if (alive.current) setLoadError(err.message);
    }
  }, [userId]);

  useEffect(() => {
    alive.current = true;
    load().then(() => onActivity()); // opening marks chat read, so refresh list too
    return () => {
      alive.current = false;
    };
  }, [load]);

  usePolling(() => {    // reload every 4 secs to show replies w/o page refresh
    if (!busy) load();
  }, 4000);

  const count = thread?.messages.length;
  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [count]);

  function clearImage() {
    if (preview) URL.revokeObjectURL(preview);  // release image when removed to free memory
    setImage(null);
    setPreview(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  function pickImage(file) {
    clearImage();
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));  // make temp local address for pic preview before upload
  }

  async function handleSend(event) {
    event.preventDefault();
    if (busy || (!draft.trim() && !image)) return;
    setBusy(true);
    setError("");
    try {
      const saved = await sendMessage(userId, draft, image);
      setThread((t) => ({ ...t, messages: [...t.messages, saved] }));
      setDraft("");
      clearImage();
      onActivity();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function saveEdit(message) {
    if (!editDraft.trim() && !message.imageUrl) {
      setError("A message needs text or an image.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const saved = await editMessage(message.id, editDraft);
      setThread((t) => ({ ...t, messages: t.messages.map((m) => (m.id === message.id ? saved : m)) }));
      setEditingId(null);
      onActivity();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(message) {
    if (!window.confirm("Delete this message?")) return;
    setBusy(true);
    setError("");
    try {
      await deleteMessage(message.id);
      setThread((t) => ({ ...t, messages: t.messages.filter((m) => m.id !== message.id) }));
      onActivity();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!thread) {
    return <p className="dm-empty">{loadError || "Loading…"}</p>;
  }

  const { user: other, messages } = thread;

  return (
    <div className="dm-thread">
      <header className="dm-thread-header">
        <Link to="/messages" className="dm-back" aria-label="Back to conversations">←</Link>
        <Avatar src={other.profilePicture} userId={other.id} name={other.name} />
        <Link to={`/students/${other.id}`} className="request-name">{other.name}</Link>
      </header>

      <div className="dm-messages" ref={listRef}>
        {messages.length === 0 && thread.canMessage && (
          <p className="dm-empty">No messages yet. Say hi to {other.name.split(" ")[0]}!</p>
        )}
        {messages.map((m, i) => {
          const mine = m.senderId !== other.id;
          const lastOfRun = messages[i + 1]?.senderId !== m.senderId;
          const editing = editingId === m.id;
          return (
            <div key={m.id} className={`dm-row ${mine ? "mine" : "theirs"}`}>
              {!mine && (
                <div className="dm-row-avatar">
                  {lastOfRun && <Avatar src={other.profilePicture} userId={other.id} name={other.name} />}
                </div>
              )}

              <div className="dm-bubble-wrap">
                {editing ? (
                  <form className="dm-edit" onSubmit={(e) => { e.preventDefault(); saveEdit(m); }}>
                    <input className="search-input" value={editDraft} maxLength={2000} autoFocus aria-label="Edit message" onChange={(e) => setEditDraft(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setEditingId(null)} />
                    <button className="btn-primary btn-small" disabled={busy}>Save</button>
                    <button type="button" className="btn-outline btn-small" onClick={() => setEditingId(null)}>Cancel</button>
                  </form>
                ) : (
                  <div className="dm-bubble-line">
                    {mine && (
                      <span className="dm-actions">
                        <button type="button" onClick={() => { setEditingId(m.id); setEditDraft(m.content); }}>Edit</button>
                        <button type="button" onClick={() => remove(m)}>Delete</button>
                      </span>
                    )}
                    <div className={`dm-bubble${m.content ? "" : " image-only"}`}>
                      {m.imageUrl && (
                        <a href={m.imageUrl} target="_blank" rel="noreferrer">
                          <img className="dm-image" src={m.imageUrl} alt="Shared in chat" />
                        </a>
                      )}
                      {m.content && <p>{m.content}</p>}
                    </div>
                  </div>
                )}
                {(lastOfRun || m.editedAt) && !editing && (
                  <span className={`dm-time${lastOfRun ? "" : " tight"}`}>
                    {m.editedAt && "Edited"}
                    {m.editedAt && lastOfRun && " · "}
                    {lastOfRun && bubbleTime(m.createdAt)}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {error && <p className="error-message" role="alert">{error}</p>}

      {thread.canMessage ? (
        <form className="dm-composer" onSubmit={handleSend}>
          {preview && (
            <div className="dm-preview">
              <img src={preview} alt="Attachment preview" />
              <button type="button" onClick={clearImage} aria-label="Remove image">×</button>
            </div>
          )}
          <div className="dm-composer-row">
            <button type="button" className="dm-icon-btn" onClick={() => fileRef.current.click()} aria-label="Attach an image">
              <ImageIcon />
            </button>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/gif,image/webp" className="visually-hidden" onChange={(e) => pickImage(e.target.files[0])} />
            <input className="search-input dm-input" placeholder="Message..." aria-label="Message" maxLength={2000} value={draft} onChange={(e) => setDraft(e.target.value)} />
            <button className="dm-icon-btn" disabled={busy || (!draft.trim() && !image)} aria-label="Send">
              <SendIcon />
            </button>
          </div>
        </form>
      ) : (
        <p className="dm-locked">You can only message students you're connected with.</p>
      )}
    </div>
  );
}

export default ChatThread;