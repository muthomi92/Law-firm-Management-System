// src/components/layout/Navbar.tsx
import { NotificationBell } from "./NotificationBell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { LogOut } from "lucide-react";

interface NavbarProps {
  role: "admin" | "lawyer" | "client";


export default function Navbar({ role }: NavbarProps) {
  const { currentUser, logout } = useAuth();

  const initials = currentUser?.displayName
    ? currentUser.displayName.substring(0, 2).toUpperCase()
    : "U";

  return (
    <header className="bg-white border-b shadow-sm sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left side - Title / Logo */}
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded bg-primary flex items-center justify-center text-white font-bold">
              L
            </div>
            <h1 className="text-xl font-semibold">
              Law Firm {role.charAt(0).toUpperCase() + role.slice(1)} Portal
            </h1>
          </div>

          {/* Right side - Profile + Notification Bell */}
          <div className="flex items-center gap-4 sm:gap-6">
            {/* Profile / Avatar (left of bell) */}
            <div className="flex items-center gap-3">
              <Avatar className="h-9 w-9">
                <AvatarImage src={currentUser?.photoURL || undefined} alt={currentUser?.displayName} />
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>

              <div className="hidden sm:block">
                <p className="text-sm font-medium">
                  {currentUser?.displayName || "User"}
                </p>
                <p className="text-xs text-muted-foreground capitalize">{role}</p>
              </div>
            </div>

            {/* Notification Bell (far right) */}
            <NotificationBell />// In Navbar.tsx (right side)
<div className="flex items-center gap-4">
  {/* Profile on left of bell */}
  <div className="flex items-center gap-3">
    <Avatar className="h-9 w-9">
      <AvatarImage src={currentUser?.photoURL} />
      <AvatarFallback>{initials}</AvatarFallback>
    </Avatar>
    <div className="hidden md:block">
      <p className="text-sm font-medium">{currentUser?.displayName}</p>
      <p className="text-xs text-muted-foreground capitalize">{role}</p>
    </div>
  </div>

  {/* Bell on far right */}
  <div className="flex items-center gap-4 sm:gap-6">
  {/* Avatar + name */}
  <div className="flex items-center gap-3"> {/* ... your avatar code */} </div>

  <NotificationBell /> {/* ← this should show bell + badge if it has logic */}

  {/* Logout */}
  <Button variant="ghost" size="icon" onClick={() => logout()} title="Sign out">
    <LogOut className="h-5 w-5 text-muted-foreground" />
  </Button>
</div>
  </div>
</div>

            {/* Logout button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={logout}
              title="Sign out"
            >
              <LogOut className="h-5 w-5 text-muted-foreground" />
            </Button>
          </div>
        </div>
    </header>
  );
}