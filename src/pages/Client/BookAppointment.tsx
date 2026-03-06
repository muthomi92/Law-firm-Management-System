// src/pages/client/BookAppointment.tsx
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/firebase";
import { collection, query, where, onSnapshot, addDoc, serverTimestamp } from "firebase/firestore";
import  Button  from "@/components/ui/button";
import { Calendar } from "lucide-react";
import { format, addDays, isAfter } from "date-fns";
import toast from "react-hot-toast";

export default function BookAppointment() {
  const { user } = useAuth();
  const [lawyerAvailability, setLawyerAvailability] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [daysUntilNext, setDaysUntilNext] = useState<number | null>(null);

  // Fetch real-time lawyer availability (example: from a global or assigned lawyer doc)
  useEffect(() => {
    // For simplicity: fetch from a "lawyers" collection or specific lawyer doc
    // Replace "lawyerId" with actual logic (e.g. from assigned case)
    const lawyerId = "example-lawyer-id"; // ← replace with real assigned lawyer UID

    const q = query(collection(db, "lawyerAvailability"), where("lawyerId", "==", lawyerId));

    const unsubscribe = onSnapshot(q, (snap) => {
      if (snap.empty) {
        setLawyerAvailability([]);
        setLoading(false);
        return;
      }

      const avail = snap.docs[0].data().availableDates || [];
      const sortedDates = avail
        .map((d: string) => new Date(d))
        .filter((d: Date) => isAfter(d, new Date()))
        .sort((a: Date, b: Date) => a.getTime() - b.getTime());

      setLawyerAvailability(sortedDates.map((d: Date) => d.toISOString().split("T")[0]));

      // Calculate days until next available slot
      if (sortedDates.length > 0) {
        const next = sortedDates[0];
        const diffTime = next.getTime() - new Date().getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        setDaysUntilNext(diffDays);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const bookAppointment = async () => {
    if (!selectedDate) {
      toast.error("Please select a date");
      return;
    }

    try {
      await addDoc(collection(db, "appointments"), {
        clientId: user?.uid,
        clientName: user?.displayName || user?.email?.split("@")[0],
        date: selectedDate,
        status: "pending",
        createdAt: serverTimestamp(),
        lawyerId: "example-lawyer-id", // ← replace with real lawyer ID
      });

      toast.success(`Appointment requested for ${format(new Date(selectedDate), "PPP")}`);
      setSelectedDate("");
    } catch (err) {
      console.error(err);
      toast.error("Failed to book appointment");
    }
  };

  const nextAvailable = lawyerAvailability[0]
    ? format(new Date(lawyerAvailability[0]), "PPP")
    : "No dates available";

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto bg-white rounded-xl shadow-lg border border-blue-100">
      <h1 className="text-3xl font-bold text-blue-900 mb-2">Book an Appointment</h1>
      <p className="text-gray-600 mb-8">
        Choose an available date to meet with your assigned lawyer.
      </p>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading availability...</div>
      ) : lawyerAvailability.length === 0 ? (
        <div className="text-center py-12 text-amber-700 bg-amber-50 rounded-lg">
          No available dates at the moment. Please check back later.
        </div>
      ) : (
        <>
          {/* Countdown Notification */}
          {daysUntilNext !== null && (
            <div className="mb-8 p-5 bg-blue-50 border border-blue-200 rounded-lg text-center">
              <div className="text-lg font-medium text-blue-900 flex items-center justify-center gap-2">
                <Calendar className="h-5 w-5" />
                Next available slot: <strong>{daysUntilNext} day{daysUntilNext !== 1 ? "s" : ""}</strong>
              </div>
              <p className="text-sm text-blue-700 mt-1">
                Earliest date: {nextAvailable}
              </p>
            </div>
          )}

          {/* Date Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-10">
            {lawyerAvailability.slice(0, 12).map((dateStr) => {
              const date = new Date(dateStr);
              const isSelected = selectedDate === dateStr;
              return (
                <button
                  key={dateStr}
                  onClick={() => setSelectedDate(dateStr)}
                  className={`
                    p-4 border rounded-lg text-center transition-all
                    ${isSelected
                      ? "bg-blue-600 text-white border-blue-600 shadow-md"
                      : "hover:border-blue-400 hover:bg-blue-50"}
                  `}
                >
                  <div className="font-medium">{format(date, "EEE, MMM d")}</div>
                  <div className="text-sm">{format(date, "yyyy")}</div>
                </button>
              );
            })}
          </div>

          {selectedDate && (
            <div className="text-center">
              <p className="text-lg font-medium mb-4">
                Selected: <strong>{format(new Date(selectedDate), "EEEE, MMMM do, yyyy")}</strong>
              </p>
              <Button
                onClick={bookAppointment}
                className="bg-blue-900 hover:bg-blue-800 text-white px-10 py-6 text-lg"
              >
                Confirm Booking
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}