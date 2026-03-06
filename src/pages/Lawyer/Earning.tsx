import { useEffect, useMemo, useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/firebase";  // adjust to your actual path (e.g. '@/Firebase/firebase' once alias fixed)

import { useAuth } from "@/context/AuthContext"; // assuming this provides currentUser / lawyerId

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"; // Shadcn/UI or similar component lib

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

type RevenuePoint = {
  month: string;
  earned: number;
  pending: number;
};

const COMMISSION_RATE = 0.7; // 70% lawyer share

export default function Earnings() {
  const { currentUser } = useAuth();
  const [revenueData, setRevenueData] = useState<RevenuePoint[]>([]);
  const [totalEarned, setTotalEarned] = useState(0);
  const [pendingEarned, setPendingEarned] = useState(0);
  const [completedCases, setCompletedCases] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser?.uid) return;

    const fetchEarnings = async () => {
      setLoading(true);

      // 1️⃣ Completed cases
      const completedQuery = query(
        collection(db, "cases"),
        where("assignedLawyerId", "==", currentUser.uid),
        where("status", "==", "completed")
      );

      const completedSnap = await getDocs(completedQuery);

      // 2️⃣ Pending cases
      const pendingQuery = query(
        collection(db, "cases"),
        where("assignedLawyerId", "==", currentUser.uid),
        where("status", "==", "accepted")
      );

      const pendingSnap = await getDocs(pendingQuery);

      let total = 0;
      let pendingTotal = 0;
      const monthly: Record<string, RevenuePoint> = {};

      // Completed Earnings
      completedSnap.docs.forEach((doc) => {
        const data = doc.data();
        const amount = (data.amount || 0) * COMMISSION_RATE;
        total += amount;

        const date = data.completedAt?.toDate() || new Date();
        const month = date.toLocaleString("default", {
          month: "short",
          year: "numeric",
        });

        if (!monthly[month]) {
          monthly[month] = { month, earned: 0, pending: 0 };
        }

        monthly[month].earned += amount;
      });

      // Pending Earnings
      pendingSnap.docs.forEach((doc) => {
        const data = doc.data();
        const amount = (data.amount || 0) * COMMISSION_RATE;
        pendingTotal += amount;

        const date = data.createdAt?.toDate() || new Date();
        const month = date.toLocaleString("default", {
          month: "short",
          year: "numeric",
        });

        if (!monthly[month]) {
          monthly[month] = { month, earned: 0, pending: 0 };
        }

        monthly[month].pending += amount;
      });

      const sortedData = Object.values(monthly).sort(
        (a, b) => new Date(a.month).getTime() - new Date(b.month).getTime()
      );

      setRevenueData(sortedData);
      setTotalEarned(total);
      setPendingEarned(pendingTotal);
      setCompletedCases(completedSnap.size);
      setLoading(false);
    };

    fetchEarnings();
  }, [currentUser?.uid]);

  const thisMonthEarnings = useMemo(() => {
    const now = new Date().toLocaleString("default", {
      month: "short",
      year: "numeric",
    });

    const found = revenueData.find((r) => r.month === now);
    return found?.earned || 0;
  }, [revenueData]);

  if (loading)
    return <div className="p-10 text-center">Loading earnings...</div>;

  return (
    <div className="p-6 space-y-8">
      <h1 className="text-3xl font-bold tracking-tight">
        Earnings Overview
      </h1>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-4">
        <StatCard title="Total Earned" value={totalEarned} />
        <StatCard title="Pending Earnings" value={pendingEarned} />
        <StatCard title="This Month" value={thisMonthEarnings} />
        <StatCard title="Completed Cases" value={completedCases} />
      </div>

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue Trend</CardTitle>
          <CardDescription>
            Monthly Earnings (KES)
          </CardDescription>
        </CardHeader>

        <CardContent className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
<Tooltip 
  formatter={(value) => `KES ${Number(value).toLocaleString()}`}
/>
<Legend />
<Line
  type="monotone"
  dataKey="earned"
  stroke="#3b82f6"
  strokeWidth={3}
/>
<Line
  type="monotone"
  dataKey="pending"
  stroke="#f59e0b"
  strokeWidth={2}
/>
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ title, value }: { title: string; value: number }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          KES {value.toLocaleString()}
        </div>
      </CardContent>
    </Card>
  );
}