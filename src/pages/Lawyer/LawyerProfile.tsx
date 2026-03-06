import {
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { db } from "../../firebase";
import { useAuth } from "../../context/AuthContext";
import { useEffect, useState } from "react";

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

interface Earning {
  id: string;
  amountEarned: number;
  month: string;
  status: "paid" | "unpaid";
  createdAt: any;
}

export default function LawyerFinancialDashboard() {
  const { currentUser } = useAuth();

  const [earnings, setEarnings] = useState<Earning[]>([]);
  const [filteredEarnings, setFilteredEarnings] = useState<Earning[]>([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    if (currentUser?.uid) {
      fetchEarnings();
    }
  }, [currentUser]);

  useEffect(() => {
    filterByDate();
  }, [startDate, endDate, earnings]);

  const fetchEarnings = async () => {
    const q = query(
      collection(db, "earnings"),
      where("lawyerId", "==", currentUser?.uid)
    );

    const snapshot = await getDocs(q);

    const data: Earning[] = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Earning[];

    setEarnings(data);
    setFilteredEarnings(data);
  };

  const filterByDate = () => {
    if (!startDate || !endDate) {
      setFilteredEarnings(earnings);
      return;
    }

    const filtered = earnings.filter((e) => {
      const date = e.createdAt?.toDate?.();
      if (!date) return false;
      return date >= new Date(startDate) && date <= new Date(endDate);
    });

    setFilteredEarnings(filtered);
  };

  // ===== TOTALS =====
  const totalEarned = filteredEarnings.reduce(
    (sum, e) => sum + e.amountEarned,
    0
  );

  const paidTotal = filteredEarnings
    .filter((e) => e.status === "paid")
    .reduce((sum, e) => sum + e.amountEarned, 0);

  const unpaidTotal = filteredEarnings
    .filter((e) => e.status === "unpaid")
    .reduce((sum, e) => sum + e.amountEarned, 0);

  // ===== MONTHLY AGGREGATION =====
  const monthlyData = filteredEarnings.reduce<
    { month: string; earnings: number }[]
  >((acc, curr) => {
    const found = acc.find((m) => m.month === curr.month);
    if (found) {
      found.earnings += curr.amountEarned;
    } else {
      acc.push({
        month: curr.month,
        earnings: curr.amountEarned,
      });
    }
    return acc;
  }, []);

  const pieData = [
    { name: "Paid", value: paidTotal },
    { name: "Unpaid", value: unpaidTotal },
  ];

  const COLORS = ["#22c55e", "#ef4444"];

  return (
    <div className="p-6 space-y-8">
      <h1 className="text-3xl font-bold">Financial Dashboard</h1>

      {/* Date Filter */}
      <div className="flex gap-4">
        <input
          type="date"
          className="border p-2 rounded"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />
        <input
          type="date"
          className="border p-2 rounded"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-6">
        <div className="bg-white shadow rounded p-4">
          <p>Total Earned</p>
          <h2 className="text-xl font-bold text-green-600">
            KES {totalEarned.toLocaleString()}
          </h2>
        </div>

        <div className="bg-white shadow rounded p-4">
          <p>Paid</p>
          <h2 className="text-xl font-bold text-green-500">
            KES {paidTotal.toLocaleString()}
          </h2>
        </div>

        <div className="bg-white shadow rounded p-4">
          <p>Unpaid</p>
          <h2 className="text-xl font-bold text-red-500">
            KES {unpaidTotal.toLocaleString()}
          </h2>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="bg-white p-6 rounded shadow">
        <h2 className="font-semibold mb-4">Monthly Earnings (Bar Chart)</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="earnings" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Line Chart */}
      <div className="bg-white p-6 rounded shadow">
        <h2 className="font-semibold mb-4">Earnings Trend (Line Graph)</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="earnings" stroke="#10b981" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Pie Chart */}
      <div className="bg-white p-6 rounded shadow">
        <h2 className="font-semibold mb-4">Paid vs Unpaid</h2>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={pieData}
              dataKey="value"
              outerRadius={100}
              label
            >
              {pieData.map((entry, index) => (
                <Cell key={index} fill={COLORS[index]} />
              ))}
            </Pie>
            <Legend />
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Transaction Table */}
      <div className="bg-white p-6 rounded shadow">
        <h2 className="font-semibold mb-4">Transaction History</h2>
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b">
              <th className="text-left p-2">Month</th>
              <th className="text-left p-2">Amount</th>
              <th className="text-left p-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredEarnings.map((e) => (
              <tr key={e.id} className="border-b">
                <td className="p-2">{e.month}</td>
                <td className="p-2">
                  KES {e.amountEarned.toLocaleString()}
                </td>
                <td
                  className={`p-2 font-semibold ${
                    e.status === "paid"
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {e.status}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}