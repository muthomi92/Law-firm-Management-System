import { NavLink } from "react-router-dom";

const Sidebar = () => {
  return (
    <div className="w-64 bg-[#0F172A] text-white hidden md:flex flex-col">
      <div className="p-6 border-b border-gray-700">
        <h2 className="text-lg font-semibold">
          Muthomi Law Firm
        </h2>
        <p className="text-xs text-gray-400">
          Enterprise Legal Portal
        </p>
      </div>

      <nav className="flex-1 p-4 space-y-2 text-sm">
        <NavLink to="/client" className="block hover:bg-gray-800 p-2 rounded">
          Dashboard
        </NavLink>
        <NavLink to="/chat" className="block hover:bg-gray-800 p-2 rounded">
          Secure Messages
        </NavLink>
        <NavLink to="/billing" className="block hover:bg-gray-800 p-2 rounded">
          Billing
        </NavLink>
        <NavLink to="/profile" className="block hover:bg-gray-800 p-2 rounded">
          Profile
        </NavLink>
      </nav>
    </div>
  );
};

export default Sidebar;