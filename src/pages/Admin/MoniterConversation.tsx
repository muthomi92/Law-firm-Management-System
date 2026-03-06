// src/pages/admin/MonitorConversations.tsx
import { useEffect, useState } from "react";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "@/Firebase/firebase";
import { Input } from "@/components/ui/input";
import  Button  from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatDistanceToNow } from "date-fns";
import { Search, Filter } from "lucide-react";

interface CaseWithLastMessage {
  id: string;
  title: string;
  clientName: string;
  lawyerName: string;
  status?: string;
  lastMessage?: string;
  lastMessageTime?: any;
  lastSender?: string;
}

export default function MonitorConversations() {
  const [cases, setCases] = useState<CaseWithLastMessage[]>([]);
  const [filteredCases, setFilteredCases] = useState<CaseWithLastMessage[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "cases"), orderBy("updatedAt", "desc"));

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const updatedCases: CaseWithLastMessage[] = [];

      for (const caseDoc of snapshot.docs) {
        const caseData = caseDoc.data();
        const caseId = caseDoc.id;

        const msgQuery = query(
          collection(db, "cases", caseId, "messages"),
          orderBy("createdAt", "desc"),
          limit(1)
        );

        const msgSnap = await new Promise<any>((resolve) => {
          onSnapshot(msgQuery, resolve, () => resolve({ docs: [] }));
        });

        const lastMsg = msgSnap.docs?.[0]?.data();

        updatedCases.push({
          id: caseId,
          title: caseData.title || `Case #${caseId.slice(0,8)}`,
          clientName: caseData.clientName || "Unknown",
          lawyerName: caseData.assignedLawyerName || "Unassigned",
          status: caseData.status || "pending",
          lastMessage: lastMsg?.text || "No messages",
          lastMessageTime: lastMsg?.createdAt,
          lastSender: lastMsg?.sender,
        });
      }

      setCases(updatedCases);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Apply search & filter
  useEffect(() => {
    let result = [...cases];

    // Search by client or lawyer name or case title
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(c =>
        c.clientName.toLowerCase().includes(term) ||
        c.lawyerName.toLowerCase().includes(term) ||
        c.title.toLowerCase().includes(term)
      );
    }

    // Filter by status
    if (statusFilter !== "all") {
      result = result.filter(c => c.status === statusFilter);
    }

    setFilteredCases(result);
  }, [cases, searchTerm, statusFilter]);

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading conversations...</div>;
  }

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h1 className="text-3xl font-bold text-blue-900">
          Monitor Client-Lawyer Conversations
        </h1>

        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search client, lawyer or case..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-full"
            />
          </div>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="assigned">Assigned</SelectItem>
              <SelectItem value="ongoing">Ongoing</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {filteredCases.length === 0 ? (
        <div className="bg-white p-12 rounded-xl shadow text-center text-gray-600">
          No conversations match your filters.
        </div>
      ) : (
        <div className="grid gap-6">
          {filteredCases.map((c) => (
            <div key={c.id} className="bg-white border border-blue-100 rounded-xl shadow hover:shadow-lg transition-all">
              <div className="p-6 flex flex-col sm:flex-row justify-between items-start gap-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg text-blue-900 mb-1">
                    {c.title}
                  </h3>
                  <p className="text-sm text-gray-600 mb-2">
                    Client: <strong>{c.clientName}</strong> • Lawyer: <strong>{c.lawyerName}</strong>
                  </p>
                  <div className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {c.status?.charAt(0).toUpperCase() + c.status?.slice(1) || "Unknown"}
                  </div>
                </div>

                {c.lastMessageTime && (
                  <span className="text-sm text-gray-500 whitespace-nowrap">
                    Last message {formatDistanceToNow(c.lastMessageTime.toDate(), { addSuffix: true })}
                  </span>
                )}
              </div>

              <div className="px-6 py-4 bg-gray-50 border-t border-blue-50">
                <p className="text-sm text-gray-700 line-clamp-2 italic">
                  {c.lastSender ? `${c.lastSender.charAt(0).toUpperCase() + c.lastSender.slice(1)}: ` : ""}
                  {c.lastMessage || "No messages yet"}
                </p>
              </div>

              <div className="p-5 border-t flex justify-end">
                <Button
                  className="bg-blue-900 hover:bg-blue-800 text-white"
                  onClick={() => navigate(`/admin/conversation/${c.id}`)}
                >
                  View Full Conversation
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}