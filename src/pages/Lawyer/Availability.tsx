import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../..//firebase";
import { useAuth } from "../../context/AuthContext";

export default function Availability() {
  const { currentUser } = useAuth();
  const [date, setDate] = useState("");

  const saveAvailability = async () => {
    await updateDoc(doc(db, "users", currentUser!.uid), {
      availability: date
    });

    alert("Availability Updated");
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold">Set Availability</h1>

      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className="border p-2 mt-3"
      />

      <button
        onClick={saveAvailability}
        className="bg-blue-600 text-white px-4 py-2 ml-3"
      >
        Save
      </button>
    </div>
  );
}