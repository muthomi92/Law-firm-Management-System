// src/pages/Admin/AdminAuditLogs.tsx
import { useCollectionSnapshot } from "@/hooks/useCollectionSnapshot"; // adjust path

import { Timestamp } from "firebase/firestore";

interface AuditLog {
  id: string;
  action: string;
  caseId?: string;
  userId?: string;
  timestamp?: Timestamp;                    // ← correct Firestore type
  details?: Record<string, unknown>;        // ← safe replacement for any
  // Optional: add more specific fields you actually use
  // ip?: string;
  // before?: Record<string, unknown>;
  // after?: Record<string, unknown>;
}
export default function AdminAuditLogs() {
  const { data: logs, loading, error } = useCollectionSnapshot<AuditLog>(
    "auditLogs",
    // Add queries if needed, e.g.:
    // orderBy("timestamp", "desc"),
    // limit(100),
  );

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-500">
        Loading audit logs...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center text-red-600">
        Failed to load audit logs: {error.message}
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Audit Logs</h1>

      {logs.length === 0 ? (
        <p className="text-gray-500 italic">No audit logs found.</p>
      ) : (
        <div className="space-y-3">
          {logs.map((log) => (
            <div
              key={log.id}
              className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm hover:shadow transition-shadow"
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-medium text-gray-900">{log.action}</h3>
                {log.timestamp && (
                  <span className="text-sm text-gray-500">
                    {log.timestamp?.toDate?.()
                      ? log.timestamp.toDate().toLocaleString("en-KE")
                      : "—"}
                  </span>
                )}
              </div>

              {log.caseId && (
                <p className="text-sm text-gray-600">
                  Case ID: <span className="font-mono">{log.caseId}</span>
                </p>
              )}

              {log.userId && (
                <p className="text-sm text-gray-600">
                  Performed by: <span className="font-mono">{log.userId}</span>
                </p>
              )}

              {log.details && (
                <pre className="mt-3 text-xs bg-gray-50 p-3 rounded overflow-auto">
                  {JSON.stringify(log.details, null, 2)}
                </pre>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}