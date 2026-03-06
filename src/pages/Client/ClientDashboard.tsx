// src/pages/client/ClientDashboard.tsx
"use client";

import { useEffect, useState, useCallback } from "react";
import { db, auth, storage } from "../../firebase"; // add storage import
import { useAuth } from "../../context/AuthContext";
import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  orderBy,
  limit,
  DocumentData,
  Timestamp,
} from "firebase/firestore";
import {
  ref,
  uploadBytes,
  getDownloadURL,
  uploadBytesResumable,
} from "firebase/storage";
import { signOut } from "firebase/auth";
import { useLocation, Link } from "wouter";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import {
  Briefcase,
  Calendar,
  DollarSign,
  LogOut,
  MessageSquare,
  Upload,
  FileText,
  ExternalLink,
} from "lucide-react";
import toast from "react-hot-toast";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { useDropzone } from "react-dropzone";

interface Case {
  id: string;
  caseNumber: string;
  title: string;
  type: string;
  status: string;
  lastUpdated?: Timestamp;
  lawyerName?: string;
}

interface Appointment {
  id: string;
  title: string;
  date: Timestamp;
  time?: string;
  status: string;
  lawyerName?: string;
}

interface Document {
  id: string;
  fileName: string;
  url: string;
  uploadedAt: Timestamp;
  type?: string;
  caseId?: string;
}

export default function ClientDashboard() {
  const { currentUser, userData } = useAuth();
  const [location, setLocation] = useLocation();

  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const [cases, setCases] = useState<Case[]>([]);
  const [loadingCases, setLoadingCases] = useState(true);

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loadingAppointments, setLoadingAppointments] = useState(true);

  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingUnread, setLoadingUnread] = useState(true);

  const [documents, setDocuments] = useState<Document[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [stats, setStats] = useState({
    activeCases: 0,
    upcomingAppointments: 0,
    unreadMessages: 0,
  });

  // ── Real-time Cases ───────────────────────────────────────
  useEffect(() => {
    if (!currentUser?.uid) return;
    const q = query(
      collection(db, "cases"),
      where("clientId", "==", currentUser.uid),
      orderBy("lastUpdated", "desc"),
      limit(10)
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      const list = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Case[];
      setCases(list);
      setStats((prev) => ({
        ...prev,
        activeCases: list.filter((c) => c.status !== "Closed").length,
      }));
      setLoadingCases(false);
    }, (err) => {
      console.error(err);
      toast.error("Failed to load cases");
      setLoadingCases(false);
    });

    return () => unsubscribe();
  }, [currentUser?.uid]);

  // ── Real-time Upcoming Appointments ───────────────────────
  useEffect(() => {
    if (!currentUser?.uid) return;
    const now = new Date();
    const q = query(
      collection(db, "appointments"),
      where("clientId", "==", currentUser.uid),
      where("date", ">=", Timestamp.fromDate(now)),
      orderBy("date", "asc"),
      limit(5)
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      const list = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Appointment[];
      setAppointments(list);
      setStats((prev) => ({ ...prev, upcomingAppointments: list.length }));
      setLoadingAppointments(false);
    }, (err) => {
      console.error(err);
      toast.error("Failed to load appointments");
      setLoadingAppointments(false);
    });

    return () => unsubscribe();
  }, [currentUser?.uid]);

  // ── Real-time Unread Messages Count ───────────────────────
  useEffect(() => {
    if (!currentUser?.uid) return;
    const q = query(
      collection(db, "messages"),
      where("recipient", "==", currentUser.uid), // or "client" if using role string
      where("read", "==", false),
      where("sender", "!=", currentUser.uid) // optional: exclude own messages
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      setUnreadCount(snap.size);
      setStats((prev) => ({ ...prev, unreadMessages: snap.size }));
      setLoadingUnread(false);
    }, (err) => {
      console.error(err);
      setLoadingUnread(false);
    });

    return () => unsubscribe();
  }, [currentUser?.uid]);

  // ── Real-time Documents ───────────────────────────────────
  useEffect(() => {
    if (!currentUser?.uid) return;
    const q = query(
      collection(db, "documents"),
      where("clientId", "==", currentUser.uid),
      orderBy("uploadedAt", "desc"),
      limit(8)
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      const list = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Document[];
      setDocuments(list);
      setLoadingDocs(false);
    }, (err) => {
      console.error(err);
      toast.error("Failed to load documents");
      setLoadingDocs(false);
    });

    return () => unsubscribe();
  }, [currentUser?.uid]);

  // ── Send Message ──────────────────────────────────────────
  const handleSendMessage = async () => {
    if (!message.trim() || !currentUser?.uid) return;
    setSending(true);
    try {
      await addDoc(collection(db, "messages"), {
        clientId: currentUser.uid,
        content: message.trim(),
        sender: currentUser.uid,
        recipient: "lawyer-or-firm-id", // ← adjust to actual recipient
        createdAt: serverTimestamp(),
        read: false,
      });
      toast.success("Message sent");
      setMessage("");
    } catch (err) {
      toast.error("Failed to send");
    } finally {
      setSending(false);
    }
  };

  // ── File Upload with Dropzone ─────────────────────────────
  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0 || !currentUser?.uid) return;
      const file = acceptedFiles[0];
      setUploading(true);
      setUploadProgress(0);

      try {
        const storageRef = ref(
          storage,
          `clients/${currentUser.uid}/${Date.now()}-${file.name}`
        );

        const uploadTask = uploadBytesResumable(storageRef, file);

        uploadTask.on(
          "state_changed",
          (snapshot) => {
            const progress =
              (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setUploadProgress(progress);
          },
          (error) => {
            console.error(error);
            toast.error("Upload failed");
            setUploading(false);
          },
          async () => {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);

            await addDoc(collection(db, "documents"), {
              clientId: currentUser.uid,
              fileName: file.name,
              url: downloadURL,
              uploadedAt: serverTimestamp(),
              type: file.type,
              size: file.size,
            });

            toast.success("File uploaded successfully");
            setUploading(false);
            setUploadProgress(0);
          }
        );
      } catch (err) {
        toast.error("Upload error");
        setUploading(false);
      }
    },
    [currentUser?.uid]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB limit - adjust as needed
  });

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success("Logged out");
      setLocation("/login");
    } catch (err) {
      toast.error("Logout failed");
    }
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      Active: "bg-green-100 text-green-800",
      Upcoming: "bg-blue-100 text-blue-800",
      Completed: "bg-gray-100 text-gray-800",
      Pending: "bg-yellow-100 text-yellow-800",
    };
    return (
      <Badge className={colors[status] || "bg-gray-200 text-gray-800"}>
        {status}
      </Badge>
    );
  };

  if (!currentUser) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Briefcase className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold">Client Dashboard</h1>
          </div>
          <div className="flex items-center gap-4">
            <NotificationBell />
            <Avatar>
              <AvatarImage src={userData?.photoURL} />
              <AvatarFallback>{userData?.displayName?.[0] || "C"}</AvatarFallback>
            </Avatar>
            <span className="font-medium hidden md:inline">
              {userData?.displayName || "Client"}
            </span>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <h2 className="text-3xl font-bold mb-2">
          Welcome back, {userData?.displayName?.split(" ")[0] || "Client"}
        </h2>

        {/* Stats Cards */}
        <div className="grid gap-6 md:grid-cols-3 mb-10">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active Cases</CardTitle>
              <Briefcase className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.activeCases}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Upcoming Appointments</CardTitle>
              <Calendar className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.upcomingAppointments}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Unread Messages</CardTitle>
              <MessageSquare className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.unreadMessages}</div>
            </CardContent>
          </Card>
        </div>

        {/* Cases */}
        <Card className="mb-10">
          <CardHeader>
            <CardTitle>Your Cases</CardTitle>
            <CardDescription>Recent and active matters</CardDescription>
          </CardHeader>
          <CardContent>
            {loadingCases ? (
              <div className="space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : cases.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                No cases found.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Case #</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Updated</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cases.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-medium">{c.caseNumber}</TableCell>
                      <TableCell>{c.title}</TableCell>
                      <TableCell>{getStatusBadge(c.status)}</TableCell>
                      <TableCell>
                        {c.lastUpdated
                          ? c.lastUpdated.toDate().toLocaleDateString()
                          : "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm" asChild>
                          <Link to={`/client/cases/${c.id}`}>
                            View Details <ExternalLink className="ml-2 h-4 w-4" />
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Appointments */}
        <Card className="mb-10">
          <CardHeader>
            <CardTitle>Upcoming Appointments</CardTitle>
            <CardDescription>Scheduled meetings</CardDescription>
          </CardHeader>
          <CardContent>
            {loadingAppointments ? (
              <div className="space-y-3">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : appointments.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No upcoming appointments.
              </div>
            ) : (
              <div className="space-y-4">
                {appointments.map((appt) => (
                  <div
                    key={appt.id}
                    className="flex justify-between items-center border-b pb-3 last:border-0"
                  >
                    <div>
                      <p className="font-medium">{appt.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {appt.date.toDate().toLocaleDateString()} • {appt.time || "Time TBD"}
                      </p>
                    </div>
                    <Badge>{appt.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Documents - Upload + View */}
        <Card className="mb-10">
          <CardHeader>
            <CardTitle>Documents</CardTitle>
            <CardDescription>Upload & view secure documents</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Upload Area */}
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                isDragActive
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-300 hover:border-blue-400"
              }`}
            >
              <input {...getInputProps()} />
              <Upload className="mx-auto h-10 w-10 text-muted-foreground mb-4" />
              <p className="text-lg font-medium">
                {isDragActive ? "Drop files here" : "Drag & drop or click to upload"}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Max 10MB per file • PDF, DOCX, JPG, PNG supported
              </p>
              {uploading && (
                <div className="mt-6">
                  <Progress value={uploadProgress} className="h-2" />
                  <p className="text-sm mt-2">{Math.round(uploadProgress)}%</p>
                </div>
              )}
            </div>

            {/* Document List */}
            {loadingDocs ? (
              <div className="space-y-4">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : documents.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                No documents uploaded yet.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {documents.map((doc) => (
                  <Card key={doc.id} className="overflow-hidden">
                    <CardContent className="p-4 flex items-center gap-4">
                      <FileText className="h-10 w-10 text-blue-600 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="font-medium truncate">{doc.fileName}</p>
                        <p className="text-xs text-muted-foreground">
                          {doc.uploadedAt?.toDate().toLocaleDateString()}
                        </p>
                      </div>
                      <Button variant="ghost" size="icon" asChild>
                        <a href={doc.url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-5 w-5" />
                        </a>
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Message */}
        <Card>
          <CardHeader>
            <CardTitle>Send Message to Lawyer</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Textarea
                placeholder="Type your message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
              />
              <div className="flex justify-end">
                <Button
                  onClick={handleSendMessage}
                  disabled={sending || !message.trim()}
                >
                  {sending ? "Sending..." : "Send"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}