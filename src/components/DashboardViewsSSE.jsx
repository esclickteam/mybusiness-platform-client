import React, { useEffect, useState, useRef } from "react";
import { SESSION_END_EVENT, isCredentialSessionOpen, trackEventSource } from "../utils/sessionGate";

export default function DashboardViewsSSE({ businessId }) {
  const [viewsCount, setViewsCount] = useState(0);
  const [error, setError] = useState(null);
  const evtSourceRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);

  useEffect(() => {
    if (!businessId) return;

    const connect = () => {
      if (!isCredentialSessionOpen()) return;
      const token = localStorage.getItem("token");
      if (!token) {
        setError("No authentication token found");
        return;
      }

      const url = `${import.meta.env.VITE_API_URL}/sse/dashboard-stats/${businessId}?token=${encodeURIComponent(token)}`;

      const evtSource = new EventSource(url);
      evtSourceRef.current = evtSource;
      trackEventSource(evtSource);
      setError(null);

      evtSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.views_count !== undefined) {
            setViewsCount(data.views_count);
          }
        } catch (err) {
          console.error("Error parsing SSE data:", err);
        }
      };

      evtSource.onerror = (err) => {
        if (!isCredentialSessionOpen()) {
          evtSource.close();
          return;
        }
        console.error("SSE connection error:", err);
        evtSource.close();
        setError("Connection issue — attempting to reconnect...");
        // Retry after 5 seconds
        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, 5000);
      };
    };

    const onSessionEnd = () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      evtSourceRef.current?.close();
    };
    window.addEventListener(SESSION_END_EVENT, onSessionEnd);
    connect();

    return () => {
      window.removeEventListener(SESSION_END_EVENT, onSessionEnd);
      if (evtSourceRef.current) {
        evtSourceRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [businessId]);

  if (!businessId) return <div>Waiting for businessId…</div>;

  return (
    <div>
      <h3>Real-Time Profile Views (SSE)</h3>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <p>Number of views: {viewsCount}</p>
    </div>
  );
}
