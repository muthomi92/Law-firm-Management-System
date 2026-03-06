// src/pages/lawyer/ChartPage.tsx   (or wherever you want to place it)
// You can also name it Analytics.tsx or Overview.tsx

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useAuth } from "@/context/AuthContext"; // adjust path
import { db } from "../../firebase";// adjust path
import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
  limit,
} from "firebase/firestore";
import {
  Briefcase,
  Calendar,
  DollarSign,
  MessageSquare,
  Users,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  ArrowRight,
} from "lucide-react";
import toast from "react-hot-toast";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
}

const StatCard = ({ title, value, icon, color }: StatCardProps) => (
  <div className="bg-white border rounded-xl p-6 shadow-sm hover:shadow-md transition-all">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <p className="text-2xl md:text-3xl font-bold mt-1">{value}</p>
      </div>
      <div className={`p-3 rounded-lg ${color}`}>{icon}</div>
    </div>
  </div>
);

export default function ChartPage() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalCases: 0,
    activeCases: 0,
    pendingCases: 0,
    completedCases: 0,
    deniedCases: 0,
    upcomingAppointments: 0,
    totalEarnings: 0,
    unreadMessages: 0,
  });

  const [caseStatusData, setCaseStatusData] = useState<any[]>([]);
  const [monthlyEarnings, setMonthlyEarnings] = useState<any[]>([]);

  useEffect(() => {
    if (!currentUser?.uid) return;

    const loadStats = async () => {
      try {
        // Cases
        const casesQuery = query(
          collection(db, "cases"),
          where("assignedLawyerId", "==", currentUser.uid)
        );
        const casesSnap = await getDocs(casesQuery);
        const cases = casesSnap.docs.map((d) => d.data());

        const total = cases.length;
        const active = cases.filter((c) => c.status === "accepted" || c.status === "ongoing").length;
        const pending = cases.filter((c) => !c.status || c.status === "pending").length;
        const completed = cases.filter((c) => c.status === "completed").length;
        const denied = cases.filter((c) => c.status === "denied").length;

        // Appointments (example)
        const apptQuery = query(
          collection(db, "appointments"),
          where("lawyerId", "==", currentUser.uid),
          where("date", ">=", new Date()),
          orderBy("date"),
          limit(10)
        );
        const apptSnap = await getDocs(apptQuery);
        const upcoming = apptSnap.size;

        // Messages count (example)
        const messagesQuery = query(
          collection(db, "cases"),
          where("assignedLawyerId", "==", currentUser.uid)
        );
        const msgSnap = await getDocs(messagesQuery);
        let unread = 0;
        // You would normally aggregate from subcollections or a messages collection

        setStats({
          totalCases: total,
          activeCases: active,
          pendingCases: pending,
          completedCases: completed,
          deniedCases: denied,
          upcomingAppointments: upcoming,
          totalEarnings: 0, // replace with real data later
          unreadMessages: unread,
        });

        // Chart data - case status distribution
        setCaseStatusData([
          { name: "Active", value: active, color: "#3b82f6" },
          { name: "Pending", value: pending, color: "#f59e0b" },
          { name: "Completed", value: completed, color: "#10b981" },
          { name: "Denied", value: denied, color: "#ef4444" },
        ]);

        // Monthly earnings placeholder (you can replace with real query)
        setMonthlyEarnings([
          { month: "Jan", earnings: 45000 },
          { month: "Feb", earnings: 62000 },
          { month: "Mar", earnings: 78000 },
          { month: "Apr", earnings: 53000 },
          { month: "May", earnings: 91000 },
          { month: "Jun", earnings: 68000 },
        ]);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load dashboard data");
      }
    };

    loadStats();
  }, [currentUser?.uid]);

  const navigationLinks = [
    { label: "My Cases", path: "/lawyer/cases", icon: <Briefcase size={20} />, color: "bg-blue-100 text-blue-700" },
    { label: "Appointments", path: "/lawyer/appointments", icon: <Calendar size={20} />, color: "bg-green-100 text-green-700" },
    { label: "Earnings & Payouts", path: "/lawyer/earnings", icon: <DollarSign size={20} />, color: "bg-yellow-100 text-yellow-700" },
    { label: "Messages / Chat", path: "/lawyer/messages", icon: <MessageSquare size={20} />, color: "bg-purple-100 text-purple-700" },
    { label: "Clients", path: "/lawyer/clients", icon: <Users size={20} />, color: "bg-indigo-100 text-indigo-700" },
    { label: "Documents", path: "/lawyer/documents", icon: <FileText size={20} />, color: "bg-gray-100 text-gray-700" },
    { label: "Availability", path: "/lawyer/availability", icon: <Clock size={20} />, color: "bg-teal-100 text-teal-700" },
  ];

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
          Dashboard Overview
        </h1>
        <p className="text-gray-600 mt-1">
          Welcome back, Advocate {currentUser?.displayName || "Lawyer"}
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        <StatCard
          title="Total Cases"
          value={stats.totalCases}
          icon={<Briefcase size={24} />}
          color="bg-blue-100 text-blue-700"
        />
        <StatCard
          title="Active Cases"
          value={stats.activeCases}
          icon={<CheckCircle size={24} />}
          color="bg-green-100 text-green-700"
        />
        <StatCard
          title="Upcoming Appointments"
          value={stats.upcomingAppointments}
          icon={<Calendar size={24} />}
          color="bg-purple-100 text-purple-700"
        />
        <StatCard
          title="Unread Messages"
          value={stats.unreadMessages}
          icon={<MessageSquare size={24} />}
          color="bg-amber-100 text-amber-700"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
        {/* Case Status Pie Chart */}
        <div className="bg-white border rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-4">Case Status Distribution</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={caseStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  label
                >
                  {caseStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Earnings Bar Chart */}
        <div className="bg-white border rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-4">Monthly Earnings (KES)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyEarnings}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => `KES ${value.toLocaleString()}`} />
                <Legend />
                <Bar dataKey="earnings" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Quick Navigation to All Features */}
      <div className="bg-white border rounded-xl p-6 shadow-sm">
        <h3 className="text-lg font-semibold mb-5">Quick Access</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {navigationLinks.map((link, index) => (
            <Link
              key={index}
              to={link.path}
              className={`flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors group ${link.color}`}
            >
              <div className="flex items-center gap-3">
                {link.icon}
                <span className="font-medium">{link.label}</span>
              </div>
              <ArrowRight size={18} className="opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}