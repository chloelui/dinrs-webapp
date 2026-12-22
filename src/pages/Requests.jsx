import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { getRequests, acceptRequest, declineRequest } from "../api/requests";
import usePageTitle from "../hooks/usePageTitle";

export default function Requests() {
  const { user } = useContext(AuthContext);
  const meId = user?.id;
  const [incoming, setIncoming] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  usePageTitle("Requests");

  useEffect(() => {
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

  return (
    <main className="page">
      <h1 className="page-title">Connection requests</h1>

      {loading && <div className="loading"><div className="spinner" /></div>}
      {error && <p className="error-message">{error}</p>}

      {!loading && !error && incoming.length === 0 && (
        <p className="empty-message">No pending requests.</p>
      )}

      {incoming.map(({ requestId, user: sender }) => (
        <div key={requestId} className="request-row">
          <Link to={`/students/${sender.id}`} className="request-avatar" aria-label={`View ${sender.name}'s profile`}>
            {sender.profilePicture ? (<img src={sender.profilePicture} alt="" />) : (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4.4 0-8 2.2-8 5v3h16v-3c0-2.8-3.6-5-8-5z" />
              </svg>
            )}
          </Link>
          <div className="request-text">
            <span className="request-name">{sender.name}</span>
            <span className="request-meta">{sender.major} · {sender.graduationYear}</span>
          </div>
          {/* accept/decline immediately removes that row */}
          <div className="inline-row request-actions">
            <button className="btn-primary" disabled={busyId === sender.id} onClick={() => respond(sender.id, "accept")}>
              Accept
            </button>
            <button className="btn-outline" disabled={busyId === sender.id} onClick={() => respond(sender.id, "decline")}>
              Decline
            </button>
          </div>
        </div>
      ))}
    </main>
  );
}