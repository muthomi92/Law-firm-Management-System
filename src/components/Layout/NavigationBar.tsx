// src/components/layout/Navbar.tsx
// ... existing imports

import { NotificationPanel } from "@/components/ui/NotificationPanel";

export default function Navbar({ role }: { role: "admin" | "lawyer" | "client" }) {
  // ... your existing navbar code

  return (
    <header className="bg-white border-b shadow-sm sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo / title */}
          <div className="flex items-center">
            <h1 className="text-xl font-bold">Law Firm {role.charAt(0).toUpperCase() + role.slice(1)}</h1>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3 sm:gap-6">
            <NotificationPanel role={role} />

            {/* Avatar / user menu */}
            {/* ... your existing user dropdown */}
          </div>
        </div>
      </div>
    </header>
  );
}