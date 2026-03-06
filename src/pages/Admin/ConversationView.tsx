// src/pages/admin/ConversationView.tsx (updated)
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "@/Firebase/firebase";
import { CheckCheck, Check } from "lucide-react";

export default function ConversationView() {
  const { caseId } = useParams<{ caseId: string }>();
  const [messages, setMessages] = useState<any[]>([]);

 useEffect(() => {
  if (!caseId) return;

  // Correct path: cases/{caseId}/messages
  const messagesCollectionRef = collection(db, "cases", caseId, "messages");

  const q = query(
    messagesCollectionRef,
    orderBy("createdAt", "asc")   // ← only one orderBy call here
  );

  const unsubscribe = onSnapshot(q, (snap) => {
    const data = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
      readByClient: d.data().readBy?.includes("client") || false,
      readByLawyer: d.data().readBy?.includes("lawyer") || false,
    }));

    setMessages(data);
  }, (err) => {
    console.error("Messages listener error:", err);
    // Optionally show toast/notification to user
  });

  return unsubscribe;
}, [caseId]);
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Conversation – Case #{caseId?.slice(0,8)}</h1>

      <div className="bg-white rounded-xl shadow border p-6 space-y-4">
        {messages.length === 0 ? (
          <p className="text-center text-gray-500 py-12">No messages yet.</p>
        ) : (
          messages.map(msg => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === "lawyer" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[75%] px-5 py-3 rounded-2xl text-sm relative ${
                  msg.sender === "lawyer"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-900"
                }`}
              >
                {msg.text}

                <div className="text-xs opacity-70 mt-1 flex items-center justify-end gap-1">
                  {msg.createdAt?.toDate?.()?.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}

                  {msg.sender === "lawyer" && (
                    <span className="ml-2">
                      {msg.readByClient ? (
                        <CheckCheck className="h-3.5 w-3.5 text-blue-300" />
                      ) : msg.readByLawyer ? (
                        <Check className="h-3.5 w-3.5 text-blue-300" />
                      ) : null}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}