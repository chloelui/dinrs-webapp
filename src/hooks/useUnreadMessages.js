import { useState, useEffect, useCallback, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { getUnreadCount } from "../api/messages";
import usePolling from "./usePolling";

export default function useUnreadMessages() {
  const { isLoggedIn } = useContext(AuthContext);
  const [count, setCount] = useState(0);

  const refresh = useCallback(() => {
    if (!isLoggedIn) {
      setCount(0);
      return;
    }
    getUnreadCount().then((data) => setCount(data.count)).catch(() => {});
  }, [isLoggedIn]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  usePolling(refresh, 10000);

  // messages page announces change so badge updates immediately
  useEffect(() => {
    window.addEventListener("dinrs-messages-changed", refresh);
    return () => window.removeEventListener("dinrs-messages-changed", refresh);
  }, [refresh]);

  return count;
}