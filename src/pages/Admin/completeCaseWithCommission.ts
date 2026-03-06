import {
  doc,
  runTransaction,
  serverTimestamp,
  collection
} from "firebase/firestore"
import { db } from "../../firebase"

export const completeCaseWithCommission = async (
  caseId: string,
  adminId: string
) => {
  try {
    await runTransaction(db, async (transaction) => {
      const caseRef = doc(db, "cases", caseId)
      const caseSnap = await transaction.get(caseRef)

      if (!caseSnap.exists()) {
        throw new Error("Case does not exist")
      }

      const caseData = caseSnap.data()

      if (caseData.status === "completed") {
        throw new Error("Case already completed")
      }

      const totalAmount = caseData.agreedFee
      const lawyerShare = totalAmount * 0.7
      const adminShare = totalAmount * 0.3

      const lawyerRef = doc(db, "lawyers", caseData.lawyerId)
      const adminRef = doc(db, "admins", adminId)

      const lawyerSnap = await transaction.get(lawyerRef)
      const adminSnap = await transaction.get(adminRef)

      if (!lawyerSnap.exists()) throw new Error("Lawyer not found")
      if (!adminSnap.exists()) throw new Error("Admin not found")

      // Update case
      transaction.update(caseRef, {
        status: "completed",
        completedAt: serverTimestamp()
      })

      // Update lawyer earnings
      transaction.update(lawyerRef, {
        totalEarnings:
          (lawyerSnap.data().totalEarnings || 0) + lawyerShare
      })

      // Update admin commission
      transaction.update(adminRef, {
        totalCommission:
          (adminSnap.data().totalCommission || 0) + adminShare
      })

      // Create invoice
      const invoiceRef = doc(collection(db, "invoices"))
      transaction.set(invoiceRef, {
        caseId,
        lawyerId: caseData.lawyerId,
        clientId: caseData.clientId,
        totalAmount,
        lawyerShare,
        adminShare,
        createdAt: serverTimestamp()
      })

      // Create audit log
      const auditRef = doc(collection(db, "auditLogs"))
      transaction.set(auditRef, {
        action: "Case completed & commission distributed",
        performedBy: adminId,
        caseId,
        timestamp: serverTimestamp()
      })
    })

    return { success: true }
   }
    catch (err: unknown) {
  const message = err instanceof Error ? err.message : "An unexpected error occurred";
  console.error("Error completing case:", message);
  
  // Optional: send to error monitoring (Sentry, LogRocket, Firebase Crashlytics…)
  // await logErrorToExternalService(err);

  return { success: false, error: message };
   } }