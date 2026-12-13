import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getRequests, acceptRequest, declineRequest } from "../api/requests";

export default function Requests({ myProfile, isRestoring }) {
  const meId = myProfile?.id;
  const [incoming, setIncoming] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    if (!meId) return;
    let ignore = false;
    getRequests(meId).then((data) => {
        if (!ignore) setIncoming(data.incoming);
      }).catch((err) => {
        if (!ignore) setError(err.message);
      }).finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [meId]);

  async function respond(userId, action) {
    setBusyId(userId);
    try {
      if (action === "accept") await acceptRequest(meId, userId);
      else await declineRequest(meId, userId);
      setIncoming((list) => list.filter((r) => r.user.id !== userId));
    } catch (err) {
      alert(`Couldn't update that request: ${err.message}`);
    } finally {
      setBusyId(null);
    }
  }

  if (isRestoring) {
    return (
      <main className="page">
        <div className="loading"><div className="spinner" /><p>Loading…</p></div>
      </main>
    );
  }

  if (!myProfile) {
    return (
      <main className="page">
        <h1 className="page-title">Connection requests</h1>
        <p className="page-subtitle">Create a profile to send and receive requests.</p>
        <Link to="/create-profile" className="btn-primary">Create profile</Link>
      </main>
    );
  }

  return (
    <main className="page">
      <h1 className="page-title">Connection requests</h1>

      {loading && <div className="loading"><div className="spinner" /></div>}
      {error && <p className="error-message">{error}</p>}

      {!loading && !error && incoming.length === 0 && (
        <p className="empty-message">No pending requests.</p>
      )}

      {incoming.map(({ requestId, user }) => (
        <div key={requestId} className="request-row">
          <div className="request-avatar">
            {user.profilePicture ? (<img src={user.profilePicture} alt="" />) : (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4.4 0-8 2.2-8 5v3h16v-3c0-2.8-3.6-5-8-5z" />
              </svg>
            )}
          </div>
          <div className="request-text">
            <span className="request-name">{user.name}</span>
            <span className="request-meta">{user.major} · {user.graduationYear}</span>
          </div>
          {/* accept/decline immediately removes that row */}
          <div className="inline-row">
            <button className="btn-primary btn-small" disabled={busyId === user.id} onClick={() => respond(user.id, "accept")}>
              Accept
            </button>
            <button className="btn-outline btn-small" disabled={busyId === user.id} onClick={() => respond(user.id, "decline")}>
              Decline
            </button>
          </div>
        </div>
      ))}
    </main>
  );
}