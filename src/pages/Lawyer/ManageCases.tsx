import {
  doc,
  updateDoc,
  addDoc,
  collection,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase"; // adjust path if needed

interface CaseData {
  id: string;
  amount: number;
  lawyerId: string;
  // add any other fields your case documents actually have
}

export const completeCase = async (caseData: CaseData) => {
  const commissionRate = 0.7; // 70% to lawyer

  const amountEarned = caseData.amount * commissionRate;

  const today = new Date();
  const month = today.toLocaleString("default", { month: "long" });
  const year = today.getFullYear();

  // 1. Mark case as completed
  await updateDoc(doc(db, "cases", caseData.id), {
    status: "completed",
    completedAt: serverTimestamp(),
  });

  // 2. Record lawyer's earnings
  await addDoc(collection(db, "earnings"), {
    lawyerId: caseData.lawyerId,
    caseId: caseData.id,
    amount: amountEarned,
    commissionRate,
    month,
    year,
    createdAt: serverTimestamp(),
    // Optional: description: `Commission from case ${caseData.id}`,
  });

  console.log(`Case ${caseData.id} completed - Lawyer earned KES ${amountEarned}`);
};