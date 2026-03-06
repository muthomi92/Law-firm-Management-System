// src/pages/client/ClientProfile.tsx

import { useEffect, useState } from "react";
import { db } from "../../firebase";
import { useAuth } from "../../context/AuthContext";
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

import type {
  Timestamp,
  QuerySnapshot,
  DocumentData,
} from "firebase/firestore";
import Button from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Star } from "lucide-react";
import toast from "react-hot-toast";
import { format } from "date-fns";

/* =========================
   TYPES
========================= */

interface Appointment {
  id: string;
  title?: string;
  date?: Timestamp;
  time?: string;
  status?: string;
  notes?: string;
}

/* =========================
   COMPONENT
========================= */

export default function ClientProfile() {
  const { user } = useAuth();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [rating, setRating] = useState<number>(0);
  const [comment, setComment] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);

  /* =========================
     FETCH APPOINTMENTS
  ========================= */

  useEffect(() => {
    if (!user?.uid) return;

    const q = query(
      collection(db, "appointments"),
      where("clientId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot: QuerySnapshot<DocumentData>) => {
        const data: Appointment[] = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<Appointment, "id">),
        }));

        // Safe date sorting
        data.sort((a, b) => {
          if (!a.date || !b.date) return 0;
          return (
            a.date.toDate().getTime() -
            b.date.toDate().getTime()
          );
        });

        setAppointments(data);
      }
    );

    return unsubscribe;
  }, [user?.uid]);

  /* =========================
     SUBMIT FEEDBACK
  ========================= */

  const handleSubmitFeedback = async () => {
    if (!user) return;

    if (rating === 0) {
      toast.error("Please select a rating (1–5 stars)");
      return;
    }

    if (!comment.trim()) {
      toast.error("Please write your feedback");
      return;
    }

    setSubmitting(true);

    try {
      await addDoc(collection(db, "feedback"), {
        clientId: user.uid,
        clientName:
          user.displayName ||
          user.email?.split("@")[0] ||
          "Anonymous Client",
        clientEmail: user.email || "N/A",
        rating,
        comment,
        createdAt: serverTimestamp(),
        read: false,
      });

      toast.success("Thank you! Your feedback has been submitted.");

      setRating(0);
      setComment("");
    } catch (error) {
      console.error(error);
      toast.error("Failed to submit feedback.");
    } finally {
      setSubmitting(false);
    }
  };

  /* =========================
     RENDER
  ========================= */

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">

        {/* HEADER */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-blue-900">
            Welcome,{" "}
            {user?.displayName ||
              user?.email?.split("@")[0] ||
              "Client"}
          </h1>
          <p className="text-gray-600 mt-2">
            Manage your appointments and share your feedback.
          </p>
        </div>

        {/* APPOINTMENTS */}
        <div className="bg-white rounded-xl shadow p-6 mb-10">
          <h2 className="text-2xl font-semibold text-blue-900 mb-6">
            Your Appointments
          </h2>

          {appointments.length === 0 ? (
            <p className="text-gray-500">
              No appointments scheduled yet.
            </p>
          ) : (
            <div className="space-y-6">
              {appointments.map((appt) => (
                <div
                  key={appt.id}
                  className="border rounded-lg p-5"
                >
                  <h3 className="font-semibold text-lg">
                    {appt.title || "Appointment"}
                  </h3>

                  <p className="text-sm text-gray-600">
                    Date:{" "}
                    {appt.date
                      ? format(
                          appt.date.toDate(),
                          "EEEE, MMM d, yyyy"
                        )
                      : "N/A"}
                  </p>

                  <p className="text-sm text-gray-600">
                    Time: {appt.time || "N/A"}
                  </p>

                  <p className="mt-2 text-sm">
                    Status:{" "}
                    <span className="font-medium">
                      {appt.status || "Pending"}
                    </span>
                  </p>

                  {appt.notes && (
                    <p className="mt-2 italic text-sm text-gray-700">
                      Notes: {appt.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* FEEDBACK */}
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-2xl font-semibold text-blue-900 mb-4">
            Share Your Feedback
          </h2>

          <div className="flex gap-2 mb-6">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
              >
                <Star
                  className={`h-8 w-8 ${
                    star <= rating
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-gray-300"
                  }`}
                />
              </button>
            ))}
          </div>

          <Textarea
            placeholder="Tell us about your experience..."
            value={comment}
            onChange={(e) =>
              setComment(e.target.value)
            }
            className="mb-6"
            disabled={submitting}
          />

          <Button
            onClick={handleSubmitFeedback}
            disabled={
              submitting || rating === 0 || !comment.trim()
            }
          >
            {submitting
              ? "Submitting..."
              : "Submit Feedback"}
          </Button>
        </div>
      </div>
    </div>
  );
}