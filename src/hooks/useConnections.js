import { useState, useEffect, useCallback, useRef, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { getConnections, disconnectUser } from "../api/users";
import { getRequests, sendRequest, cancelRequest } from "../api/requests";

export default function useConnections() {
  const { user } = useContext(AuthContext);
  const meId = user?.id;
  const [connectedIds, setConnectedIds] = useState([]); 
  const [pendingIds, setPendingIds] = useState([]);     
  const busy = useRef(new Set());                       // ids with request in flight

  // reload connections when log in/log out
  useEffect(() => {
    if (!meId) {
      setConnectedIds([]);
      setPendingIds([]);
      return;
    }

    let ignore = false;
    Promise.all([getConnections(meId), getRequests(meId)]).then(([users, requests]) => {
        if (ignore) return;
        setConnectedIds(users.map((u) => u.id));
        setPendingIds(requests.outgoing.map((r) => r.userId));
      }).catch((err) => console.error(err));

    return () => {
      ignore = true;
    };
  }, [meId]);

  // one button w/ three behaviors
  const toggleConnect = useCallback(
    async (otherId) => {
      if (!meId) {
        alert("Log in first so you can connect with other students.");
        return;
      }
      if (busy.current.has(otherId)) return;

      const isConnected = connectedIds.includes(otherId);
      const isPending = pendingIds.includes(otherId);

      if (isConnected && !window.confirm("Remove this connection?")) return;

      busy.current.add(otherId);
      try {
        if (isConnected) {
          await disconnectUser(meId, otherId);
          setConnectedIds((ids) => ids.filter((id) => id !== otherId));
        } else if (isPending) {
          await cancelRequest(meId, otherId);
          setPendingIds((ids) => ids.filter((id) => id !== otherId));
        } else {
          const result = await sendRequest(meId, otherId);
          if (result.status === "connected") {
            setConnectedIds((ids) => [...ids, otherId]); // they had already asked me
          } else {
            setPendingIds((ids) => [...ids, otherId]);
          }
        }
      } catch (err) {
        console.error(err);
        alert(`Couldn't update your connection: ${err.message}`);
      } finally {
        busy.current.delete(otherId);
      }
    },
    [meId, connectedIds, pendingIds]
  );

  return { connectedIds, pendingIds, toggleConnect };
}