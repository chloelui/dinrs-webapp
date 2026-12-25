import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import ConversationList from "../components/ConversationList";
import ChatThread from "../components/ChatThread";
import usePolling from "../hooks/usePolling";
import usePageTitle from "../hooks/usePageTitle";
import { getConversations } from "../api/messages";

function Messages() {
  const { userId } = useParams();
  const selectedId = userId ? Number(userId) : null;
  const [conversations, setConversations] = useState(null);
  usePageTitle("Messages");

  const refreshList = useCallback(() => {
    getConversations().then(setConversations).catch((err) => console.error(err));
  }, []);

  // called by chat whenever it opens, sends, edits or deletes
  const handleActivity = useCallback(() => {
    refreshList();
    window.dispatchEvent(new Event("dinrs-messages-changed")); // update navbar badge
  }, [refreshList]);

  useEffect(() => {
    refreshList();
  }, [refreshList]);

  usePolling(refreshList, 5000);

  return (
    <main className={`dm-layout${selectedId ? " has-selection" : ""}`}>
      <section className="dm-list-col">
        <h1 className="dm-title">Messages</h1>
        <ConversationList conversations={conversations} selectedId={selectedId} />
      </section>

      <section className="dm-thread-col">
        {selectedId ? (
          <ChatThread key={selectedId} userId={selectedId} onActivity={handleActivity} />
        ) : (
          <div className="dm-placeholder">Select a conversation to start chatting.</div>
        )}
      </section>
    </main>
  );
}

export default Messages;