// src/pages/admin/ManageLawyers.tsx
import { useState, useEffect, useCallback } from "react";
import {
  collection,
  query,
  where,
  getDocs,

} from "firebase/firestore";
import type { DocumentData } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { db } from "@/lib/firebase/firestore";           // ← correct path
import { functions } from "@/lib/firebase/functions";
import Button  from "@/components/ui/button";
import { Input } from "@/components/ui/input 2";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

interface Lawyer {
  uid: string;
  email: string;
  displayName?: string;
  barNumber?: string;
  phone?: string;
  createdAt?: any; // → consider Timestamp from 'firebase/firestore'
}

const initialForm = {
  email: "",
  password: "",
  displayName: "",
  barNumber: "",
  phone: "",
} as const;

export default function ManageLawyers() {
  const { isSuperAdmin } = useAuth();

  const [lawyers, setLawyers] = useState<Lawyer[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(initialForm);

  // ── Early return for access guard ─────────────────────────────
  if (!isSuperAdmin) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-xl font-medium text-destructive">
        Access denied — Super Admin only
      </div>
    );
  }

  // ── Fetch lawyers ─────────────────────────────────────────────
  const loadLawyers = useCallback(async () => {
    setLoading(true);
    try {
      const q = query(collection(db, "users"), where("role", "==", "lawyer"));
      const snapshot = await getDocs(q);

      const data = snapshot.docs.map((doc) => {
        const docData = doc.data() as DocumentData;
        return {
          uid: doc.id,
          email: docData.email as string,
          displayName: docData.displayName as string | undefined,
          barNumber: docData.barNumber as string | undefined,
          phone: docData.phone as string | undefined,
          createdAt: docData.createdAt,
        } satisfies Lawyer;
      });

      setLawyers(data);
    } catch (err) {
      console.error("Failed to load lawyers:", err);
      toast.error("Could not load lawyers list");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLawyers();
  }, [loadLawyers]);

  // ── Form handlers ─────────────────────────────────────────────
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => setForm(initialForm);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.email.trim() || !form.password.trim()) {
      toast.warning("Email and password are required");
      return;
    }

    setSubmitting(true);

    try {
      const createLawyer = httpsCallable(functions, "createLawyerUser");

      const { data } = await createLawyer({
        email: form.email.trim(),
        password: form.password.trim(),
        displayName: form.displayName?.trim() || undefined,
        barNumber: form.barNumber?.trim() || undefined,
        phone: form.phone?.trim() || undefined,
      });

      toast.success("Lawyer created successfully");

      // Optimistic UI update
      if (data?.uid) {
        setLawyers((prev) => [
          ...prev,
          {
            uid: data.uid as string,
            email: form.email.trim(),
            displayName: form.displayName?.trim(),
            barNumber: form.barNumber?.trim(),
            phone: form.phone?.trim(),
          },
        ]);
      }

      resetForm();
    } catch (err: any) {
      console.error("Create failed:", err);
      toast.error(err.message || "Failed to create lawyer");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (uid: string) => {
    if (!confirm("Delete this lawyer permanently?")) return;

    try {
      const deleteUser = httpsCallable(functions, "deleteUserById");
      await deleteUser({ uid });

      setLawyers((prev) => prev.filter((l) => l.uid !== uid));
      toast.success("Lawyer deleted");
    } catch (err: any) {
      console.error("Delete failed:", err);
      toast.error(err.message || "Failed to delete lawyer");
    }
  };

  // ── Table columns ─────────────────────────────────────────────
  const columns = [
    {
      header: "Name",
      accessorKey: "displayName",
      cell: ({ row }: { row: { original: Lawyer } }) =>
        row.original.displayName || "—",
    },
    {
      header: "Email",
      accessorKey: "email",
    },
    {
      header: "Bar Number",
      accessorKey: "barNumber",
      cell: ({ row }: { row: { original: Lawyer } }) =>
        row.original.barNumber || "—",
    },
    {
      header: "Phone",
      accessorKey: "phone",
      cell: ({ row }: { row: { original: Lawyer } }) =>
        row.original.phone || "—",
    },
    {
      header: "Actions",
      cell: ({ row }: { row: { original: Lawyer } }) => (
        <Button
          variant="destructive"
          size="sm"
          onClick={() => handleDelete(row.original.uid)}
        >
          Delete
        </Button>
      ),
    },
  ];

  return (
    <div className="container max-w-screen-2xl space-y-10 py-8">
      {/* Create Form */}
      <Card className="border-border/40 shadow-sm">
        <CardHeader className="pb-6">
          <CardTitle className="text-2xl">Add New Lawyer</CardTitle>
          <CardDescription>
            Create a new lawyer account with authentication and profile details.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleCreate} className="space-y-6">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="lawyer@example.com"
                  required
                  autoComplete="off"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password *</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Minimum 6 characters"
                  required
                  autoComplete="new-password"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="displayName">Full Name</Label>
                <Input
                  id="displayName"
                  name="displayName"
                  value={form.displayName}
                  onChange={handleChange}
                  placeholder="John Doe"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="barNumber">Bar Number</Label>
                <Input
                  id="barNumber"
                  name="barNumber"
                  value={form.barNumber}
                  onChange={handleChange}
                  placeholder="LSK/1234/2020"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+254 7XX XXX XXX"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={submitting}
                className="min-w-40"
              >
                {submitting ? "Creating…" : "Create Lawyer"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Lawyers Table */}
      <Card className="border-border/40 shadow-sm">
        <CardHeader className="pb-6">
          <CardTitle className="text-2xl">
            Registered Lawyers {lawyers.length > 0 && `(${lawyers.length})`}
          </CardTitle>
          <CardDescription>Manage existing lawyer accounts</CardDescription>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="py-16 text-center text-muted-foreground">
              Loading lawyers…
            </div>
          ) : lawyers.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground italic">
              No lawyers found in the system yet.
            </div>
          ) : (
            <DataTable
              columns={columns}
              data={lawyers}
              searchPlaceholder="Search by name, email, bar number…"
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}