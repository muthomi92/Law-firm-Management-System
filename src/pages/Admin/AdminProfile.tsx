import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase";
import { useAuth } from "../../context/AuthContext";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line
} from "recharts";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export default function AdminProfile() {
  const { user } = useAuth();

  const [invoices, setInvoices] = useState<any[]>([]);
  const [yearFilter, setYearFilter] = useState(new Date().getFullYear());
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "invoices"), snap => {
      setInvoices(snap.docs.map(doc => doc.data()));
    });

    return () => unsub();
  }, []);

  // 🔥 FILTER LOGIC
  const filtered = invoices.filter(inv => {
    if (yearFilter && inv.year !== yearFilter) return false;

    if (fromDate && new Date(inv.createdAt.seconds * 1000) < new Date(fromDate)) return false;
    if (toDate && new Date(inv.createdAt.seconds * 1000) > new Date(toDate)) return false;

    return true;
  });

  // TOTALS
  const totalAdmin = filtered.reduce((a, b) => a + b.adminCommission, 0);
  const totalLawyer = filtered.reduce((a, b) => a + b.lawyerShare, 0);

  // MONTHLY DATA
  const monthly: any = {};
  filtered.forEach(inv => {
    const month = inv.month;
    if (!monthly[month]) monthly[month] = 0;
    monthly[month] += inv.adminCommission;
  });

  const monthlyData = Object.keys(monthly).map(m => ({
    month: m,
    earnings: monthly[m]
  }));

  // PDF EXPORT
  const exportPDF = async () => {
    const input = document.getElementById("report");
    if (!input) return;

    const canvas = await html2canvas(input);
    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF();
    pdf.addImage(imgData, "PNG", 10, 10, 190, 0);
    pdf.save("Admin_Earnings_Report.pdf");
  };

  return (
    <div className="p-8 bg-gray-100 min-h-screen">

      <h1 className="text-2xl font-bold mb-6">Enterprise Earnings Dashboard</h1>

      {/* 🔥 Filters */}
      <div className="flex gap-4 mb-6">
        <select
          value={yearFilter}
          onChange={(e) => setYearFilter(Number(e.target.value))}
          className="border p-2 rounded"
        >
          {[2023, 2024, 2025, 2026].map(y => (
            <option key={y}>{y}</option>
          ))}
        </select>

        <input type="date" onChange={(e) => setFromDate(e.target.value)} className="border p-2 rounded"/>
        <input type="date" onChange={(e) => setToDate(e.target.value)} className="border p-2 rounded"/>

        <button
          onClick={exportPDF}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Export PDF
        </button>
      </div>

      <div id="report">

        {/* Totals */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div className="bg-white p-6 rounded shadow">
            <h2>Admin Earnings (30%)</h2>
            <p className="text-2xl font-bold text-green-600">
              KES {totalAdmin.toLocaleString()}
            </p>
          </div>

          <div className="bg-white p-6 rounded shadow">
            <h2>Lawyer Share (70%)</h2>
            <p className="text-2xl font-bold text-blue-600">
              KES {totalLawyer.toLocaleString()}
            </p>
          </div>
        </div>

        {/* 📊 Bar Chart */}
        <div className="bg-white p-6 rounded shadow mb-6">
          <h2 className="mb-4 font-bold">Monthly Earnings</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <XAxis dataKey="month"/>
              <YAxis/>
              <Tooltip/>
              <Bar dataKey="earnings"/>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* 📈 Growth Chart */}
        <div className="bg-white p-6 rounded shadow mb-6">
          <h2 className="mb-4 font-bold">Monthly Growth Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <XAxis dataKey="month"/>
              <YAxis/>
              <Tooltip/>
              <Line type="monotone" dataKey="earnings"/>
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* 🥧 Pie Chart */}
        <div className="bg-white p-6 rounded shadow">
          <h2 className="mb-4 font-bold">Revenue Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={[
                  { name: "Admin (30%)", value: totalAdmin },
                  { name: "Lawyer (70%)", value: totalLawyer }
                ]}
                dataKey="value"
                outerRadius={120}
                label
              >
                <Cell fill="#16a34a" />
                <Cell fill="#2563eb" />
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

      </div>
    </div>
  );
}