// src/components/ui/NotificationPanel.tsx
import { useState, useEffect, useRef } from "react";
import {
  Bell,
  Check,
  X,
  MessageSquare,
  AlertCircle,
  Calendar,
  FileText,
  Info,
  ChevronRight,
  Reply,
  Send,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import  Button  from "@/components/ui/button";
import { Input } from "@/components/ui/input 2";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  collection,
  query,
  where,
  onSnapshot,
  orderBy,
  limit,
  updateDoc,
  doc,
  writeBatch,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/firebase";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow, isToday, isYesterday } from "date-fns";
import toast from "react-hot-toast";

interface Notification {
  id: string;
  type: "message" | "case_update" | "appointment" | "document" | "system";
  title: string;
  message: string;
  senderName?: string;
  senderId?: string;
  senderPhotoURL?: string;
  relatedId?: string;
  read: boolean;
  createdAt: any;
}

interface NotificationPanelProps {
  role: "admin" | "lawyer" | "client";
}

export function NotificationPanel({ role }: NotificationPanelProps) {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showOnlyUnread, setShowOnlyUnread] = useState(false);
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);

  // Close panel on outside click or ESC
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setReplyToId(null);
      }
    };

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        setReplyToId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  // Real-time listener
  useEffect(() => {
    if (!currentUser?.uid) return;

    setIsLoading(true);

    const q = query(
      collection(db, "notifications"),
      where("recipientId", "==", currentUser.uid),
      orderBy("createdAt", "desc"),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Notification[];

      setNotifications(items);
      setUnreadCount(items.filter((n) => !n.read).length);
      setIsLoading(false);
    }, (err) => {
      console.error("Notifications listener error:", err);
      toast.error("Failed to load notifications");
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser?.uid]);

  const markAsRead = async (id: string) => {
    try {
      await updateDoc(doc(db, "notifications", id), { read: true });
    } catch (err) {
      console.error("Mark read failed:", err);
    }
  };

  const markAllAsRead = async () => {
    const batch = writeBatch(db);
    notifications.forEach((notif) => {
      if (!notif.read) {
        batch.update(doc(db, "notifications", notif.id), { read: true });
      }
    });

    try {
      await batch.commit();
      toast.success("All notifications marked as read");
    } catch (err) {
      console.error("Batch update failed:", err);
      toast.error("Failed to mark all as read");
    }
  };

  const sendQuickReply = async (notif: Notification) => {
    if (!replyText.trim() || !notif.senderId || !currentUser?.uid) return;

    try {
      await addDoc(collection(db, "messages"), {
        text: replyText.trim(),
        senderId: currentUser.uid,
        receiverId: notif.senderId,
        createdAt: serverTimestamp(),
        caseId: notif.relatedId || null,
        read: false,
      });

      await markAsRead(notif.id);
      toast.success("Reply sent");
      setReplyText("");
      setReplyToId(null);
    } catch (err) {
      console.error("Reply failed:", err);
      toast.error("Failed to send reply");
    }
  };

  // Filtered & grouped notifications
  const filteredNotifications = notifications.filter((n) => {
    if (showOnlyUnread && n.read) return false;
    if (typeFilter !== "all" && n.type !== typeFilter) return false;
    return true;
  });

  const groupedNotifications = filteredNotifications.reduce((acc, notif) => {
    const date = notif.createdAt?.toDate?.();
    let group = "Earlier";
    if (date) {
      if (isToday(date)) group = "Today";
      else if (isYesterday(date)) group = "Yesterday";
    }
    acc[group] = acc[group] || [];
    acc[group].push(notif);
    return acc;
  }, {} as Record<string, Notification[]>);

  const getIconAndColor = (type: string) => {
    switch (type) {
      case "message":
        return { icon: <MessageSquare className="h-5 w-5" />, bg: "bg-blue-100", text: "text-blue-700" };
      case "case_update":
        return { icon: <AlertCircle className="h-5 w-5" />, bg: "bg-amber-100", text: "text-amber-700" };
      case "appointment":
        return { icon: <Calendar className="h-5 w-5" />, bg: "bg-green-100", text: "text-green-700" };
      case "document":
        return { icon: <FileText className="h-5 w-5" />, bg: "bg-purple-100", text: "text-purple-700" };
      default:
        return { icon: <Info className="h-5 w-5" />, bg: "bg-gray-100", text: "text-gray-700" };
    }
  };

  return (
    <div className="relative" ref={panelRef}>
      {/* Bell trigger */}
      <Button
        variant="ghost"
        size="icon"
        className="relative h-10 w-10 rounded-full hover:bg-accent/80 transition-colors"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5 text-muted-foreground" />
        {unreadCount > 0 && (
          <Badge
            variant="destructive"
            className="absolute -top-1 -right-1 min-w-[1.25rem] h-5 px-1.5 text-xs font-bold rounded-full animate-pulse flex items-center justify-center"
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </Badge>
        )}
      </Button>

      {/* Panel */}
      {isOpen && (
        <>
          {/* Mobile overlay */}
          <div
            className="fixed inset-0 bg-black/40 z-40 md:hidden"
            onClick={() => setIsOpen(false)}
          />

          <div
            className={`
              absolute md:right-0 md:top-12 z-50
              bg-white border rounded-xl shadow-2xl overflow-hidden
              w-full md:w-[420px] max-h-[85vh] md:max-h-[80vh]
              ${window.innerWidth < 768 ? "fixed inset-x-4 bottom-4" : ""}
            `}
          >
            {/* Header */}
            <div className="px-5 py-4 border-b bg-muted/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <Bell className="h-4 w-4" /> Notifications
              </h3>

              <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={() => setShowOnlyUnread(!showOnlyUnread)}
                >
                  {showOnlyUnread ? "Show All" : "Unread Only"}
                </Button>

                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-32 h-8 text-xs">
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="message">Messages</SelectItem>
                    <SelectItem value="case_update">Case Updates</SelectItem>
                    <SelectItem value="appointment">Appointments</SelectItem>
                    <SelectItem value="document">Documents</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>

                {unreadCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs text-primary hover:bg-primary/10"
                    onClick={markAllAsRead}
                  >
                    Mark all read
                  </Button>
                )}
              </div>
            </div>

            {/* Content */}
            <div className="overflow-y-auto max-h-[60vh] md:max-h-[65vh]">
              {isLoading ? (
                <div className="p-6 space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex gap-3 animate-pulse">
                      <div className="w-10 h-10 bg-gray-200 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-3/4" />
                        <div className="h-3 bg-gray-200 rounded w-full" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredNotifications.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">
                  No notifications match your filter
                </div>
              ) : (
                Object.entries(groupedNotifications).map(([group, items]) => (
                  <div key={group}>
                    <div className="px-5 py-2 bg-muted/20 text-xs font-medium text-muted-foreground sticky top-0 z-10">
                      {group}
                    </div>

                    {items.map((notif) => {
                      const { icon, bg, text } = getIconAndColor(notif.type);
                      const isReplyOpen = replyToId === notif.id;

                      return (
                        <div key={notif.id}>
                          <div
                            onClick={() => {
                              if (!notif.read) markAsRead(notif.id);
                              if (notif.type === "message" && notif.relatedId) {
                                navigate(`/chat/${notif.relatedId}`);
                              }
                              setIsOpen(false);
                            }}
                            className={cn(
                              "px-5 py-4 hover:bg-accent/50 cursor-pointer transition-colors border-b last:border-b-0",
                              !notif.read && "bg-accent/30"
                            )}
                          >
                            <div className="flex gap-4">
                              {notif.type === "message" && notif.senderId ? (
                                <Avatar className="h-10 w-10">
                                  <AvatarImage src={notif.senderPhotoURL} alt={notif.senderName} />
                                  <AvatarFallback className="bg-primary text-primary-foreground">
                                    {notif.senderName?.charAt(0) || "?"}
                                  </AvatarFallback>
                                </Avatar>
                              ) : (
                                <div className={`p-3 rounded-full ${bg}`}>{icon}</div>
                              )}

                              <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start gap-2">
                                  <p className={cn(
                                    "font-medium text-sm",
                                    !notif.read && "text-foreground"
                                  )}>
                                    {notif.title}
                                  </p>
                                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                                    {notif.createdAt?.toDate &&
                                      formatDistanceToNow(notif.createdAt.toDate(), { addSuffix: true })}
                                  </span>
                                </div>

                                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                                  {notif.message}
                                </p>

                                {notif.senderName && (
                                  <p className="text-xs text-muted-foreground/80 mt-1.5">
                                    From <span className="font-medium">{notif.senderName}</span>
                                  </p>
                                )}
                              </div>
                            </div>

                            {notif.type === "message" && notif.senderId && (
                              <div className="mt-3 flex justify-end">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-xs gap-1.5"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setReplyToId(notif.id);
                                  }}
                                >
                                  <Reply className="h-3.5 w-3.5" />
                                  Quick Reply
                                </Button>
                              </div>
                            )}
                          </div>

                          {isReplyOpen && (
                            <div className="px-5 pb-4 pt-2 bg-gray-50 border-t">
                              <div className="flex gap-2">
                                <Input
                                  placeholder="Type your reply..."
                                  value={replyText}
                                  onChange={(e) => setReplyText(e.target.value)}
                                  className="flex-1"
                                  autoFocus
                                />
                                <Button
                                  size="sm"
                                  disabled={!replyText.trim()}
                                  onClick={() => sendQuickReply(notif)}
                                >
                                  <Send className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t bg-muted/20 flex flex-col sm:flex-row justify-between items-center gap-3">
              <Button
                variant="link"
                size="sm"
                className="text-muted-foreground text-sm"
                onClick={() => navigate(`/${role}/notifications`)}
              >
                View all notifications
              </Button>

              {role === "admin" && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate("/admin/conversations")}
                >
                  View Firm Conversations
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}