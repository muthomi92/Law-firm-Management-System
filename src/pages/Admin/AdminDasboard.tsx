import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db, auth } from "../../firebase"; // make sure this file exports both
import { useAuth } from "../../context/AuthContext";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import Button  from "@/components/ui/button";
import { LogOut, Users, Briefcase, MessageSquare } from "lucide-react";

// If you want to keep using displayName → extend the type or use a type guard
// Option 1: Use optional chaining + fallback (safest without changing context)
type SafeUser = {
  email?: string | null;
  displayName?: string | null;
  // add other fields you actually use
};

function AdminDashboard() {
  const { user } = useAuth() as { user: SafeUser | null };
  const navigate = useNavigate();

  const [lawyers, setLawyers] = useState<number>(0);
  const [clients, setClients] = useState<number>(0);
  const [casesCount, setCasesCount] = useState<number>(0);
  const [earnings, setEarnings] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [showMenu, setShowMenu] = useState<boolean>(false);

  useEffect(() => {
    if (!db) {
      setLoading(false);
      return;
    }

    // We do NOT call setLoading(true) here → initial state is already true

    const unsubLawyers = onSnapshot(
      collection(db, "lawyers"),
      (snap) => {
        setLawyers(snap.size);
        setLoading(false);
      },
      (err) => {
        console.error("Lawyers snapshot error:", err);
        setLoading(false);
      }
    );

    const unsubClients = onSnapshot(
      collection(db, "clients"),
      (snap) => setClients(snap.size),
      (err) => console.error("Clients snapshot error:", err)
    );

    const unsubCases = onSnapshot(
      collection(db, "cases"),
      (snap) => setCasesCount(snap.size),
      (err) => console.error("Cases snapshot error:", err)
    );

    const unsubInvoices = onSnapshot(
      collection(db, "invoices"),
      (snap) => {
        let total = 0;
        snap.forEach((doc) => {
          total += Number(doc.data()?.amount || 0);
        });
        setEarnings(total);
      },
      (err) => console.error("Invoices snapshot error:", err)
    );

    return () => {
      unsubLawyers();
      unsubClients();
      unsubCases();
      unsubInvoices();
    };
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // Safe fallback for name
  const getDisplayName = () => {
    const name = (user as any)?.displayName || user?.email || "Admin";
    return name.split("@")[0] || name.split(" ")[0] || "Admin";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center">
        <div className="text-blue-900 text-xl animate-pulse">
          Loading dashboard...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-50">
      {/* Navbar */}
      <nav className="bg-blue-900 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate("/admin/profile")}
                className="flex items-center gap-3 hover:opacity-90 transition"
              >
                <Avatar className="h-10 w-10 ring-2 ring-blue-300">
                  <AvatarFallback className="bg-blue-700 text-white font-semibold text-lg">
                    {(user?.email?.[0] || "A").toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="font-semibold text-lg hidden sm:block">
                  Muthomi & Co. Admin
                </span>
              </button>
            </div>

            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="flex items-center gap-3 bg-blue-800 hover:bg-blue-700 px-4 py-2 rounded-full transition"
              >
                <span className="hidden sm:inline font-medium">
                  {user?.email || "Admin"}
                </span>
                <div className="w-9 h-9 bg-white text-blue-900 rounded-full flex items-center justify-center font-bold">
                  {(user?.email?.[0] || "A").toUpperCase()}
                </div>
              </button>

              {showMenu && (
                <div className="absolute right-0 mt-3 w-56 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 overflow-hidden">
                  <button
                    onClick={() => navigate("/admin/profile")}
                    className="w-full text-left px-5 py-3.5 hover:bg-blue-50 text-gray-800 transition flex items-center gap-3"
                  >
                    <Users size={18} />
                    Profile & Settings
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-5 py-3.5 hover:bg-red-50 text-red-700 transition flex items-center gap-3 border-t border-gray-100"
                  >
                    <LogOut size={18} />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-blue-900">
            Welcome back, {getDisplayName()}
          </h1>
          <p className="text-gray-600 mt-1">
            Here's an overview of your law firm's activity
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <StatCard
            title="Total Lawyers"
            value={lawyers}
            icon={<Users className="h-6 w-6 text-blue-600" />}
          />
          <StatCard
            title="Total Clients"
            value={clients}
            icon={<Users className="h-6 w-6 text-indigo-600" />}
          />
          <StatCard
            title="Active Cases"
            value={casesCount}
            icon={<Briefcase className="h-6 w-6 text-purple-600" />}
          />
          <StatCard
            title="Total Earnings"
            value={`KES ${earnings.toLocaleString()}`}
            icon={<span className="text-2xl">💰</span>}
            highlight
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ActionCard
            title="Manage Users"
            description="Add, edit, or review lawyers and clients"
            buttonText="Go to Users"
            onClick={() => navigate("/admin/manage-users")}
            icon={Users}
          />
          <ActionCard
            title="Case Management"
            description="Assign cases, update status, view details"
            buttonText="Manage Cases"
            onClick={() => navigate("/admin/assign-cases")}
            icon={Briefcase}
          />
          <ActionCard
            title="Communications"
            description="View conversations between lawyers and clients"
            buttonText="View Messages"
            onClick={() => navigate("/admin/conversations")}
            icon={MessageSquare}
          />
        </div>
      </main>
    </div>
  );
}

// ────────────────────────────────────────────────
// Reusable components – fixed icon typing
// ────────────────────────────────────────────────

type StatCardProps = {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  highlight?: boolean;
};

function StatCard({ title, value, icon, highlight = false }: StatCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-all">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-700">{title}</h3>
        <div className="text-blue-500">{icon}</div>
      </div>
      <p
        className={`text-3xl font-bold ${
          highlight ? "text-green-600" : "text-blue-900"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

type ActionCardProps = {
  title: string;
  description: string;
  buttonText: string;
  onClick: () => void;
  icon: React.ComponentType<{ size?: number; className?: string }>;
};

function ActionCard({
  title,
  description,
  buttonText,
  onClick,
  icon: Icon,
}: ActionCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-all flex flex-col">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-3 bg-blue-100 rounded-lg text-blue-700">
          <Icon size={24} />
        </div>
        <h3 className="text-xl font-semibold text-gray-800">{title}</h3>
      </div>
      <p className="text-gray-600 mb-6 flex-grow">{description}</p>
      <Button
        onClick={onClick}
        className="bg-blue-700 hover:bg-blue-800 text-white w-full"
      >
        {buttonText}
      </Button>
    </div>
  );
}

export default AdminDashboard;