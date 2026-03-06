import { useEffect, useState } from "react";
import { collection, query, where, getDocs, updateDoc, doc } from "firebase/firestore";
import { db } from "../../Firebase/firebase";
import { useAuth } from "../../context/useAuth";

export default function LawyerDashboard() {
  const { currentUser } = useAuth();
  const [cases, setCases] = useState<any[]>([]);
  const [replyText, setReplyText] = useState("");

  useEffect(() => {
    fetchCases();
  }, []);

  const fetchCases = async () => {
    const q = query(
      collection(db, "cases"),
      where("assignedLawyerId", "==", currentUser?.uid)
    );

    const snapshot = await getDocs(q);
    setCases(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  const handleStatus = async (id: string, status: string) => {
    await updateDoc(doc(db, "cases", id), { status });
    fetchCases();
  };

  const replyFeedback = async (id: string) => {
    await updateDoc(doc(db, "cases", id), {
      lawyerReply: replyText
    });
    setReplyText("");
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">
        Welcome Advocate {currentUser?.displayName}
      </h1>

      <h2 className="mt-4 text-xl font-semibold">Assigned Cases</h2>

      {cases.map((c) => (
        <div key={c.id} className="border p-4 mt-4 rounded shadow">
          <h3 className="font-bold">{c.title}</h3>
          <p>Client: {c.clientName}</p>
          <p>Schedule: {c.handlingDate}</p>
          <p>Status: {c.status}</p>

          <div className="mt-2">
            <button
              onClick={() => handleStatus(c.id, "accepted")}
              className="bg-green-600 text-white px-3 py-1 mr-2"
            >
              Accept
            </button>

            <button
              onClick={() => handleStatus(c.id, "denied")}
              className="bg-red-600 text-white px-3 py-1"
            >
              Deny
            </button>
          </div>

          <div className="mt-3">
            <textarea
              placeholder="Reply to feedback..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              className="border w-full p-2"
            />
            <button
              onClick={() => replyFeedback(c.id)}
              className="bg-blue-600 text-white px-3 py-1 mt-2"
            >
              Send Reply
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}