import Link from "next/link";
import { Building2 } from "lucide-react";
import { UserNav } from "./user-nav";
import { Toaster } from "./ui/toaster";

export function Header() {
  return (
    <>
    <header className="sticky top-0 z-50 w-full border-b bg-card shadow-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/dashboard" className="flex items-center gap-2">
          <Building2 className="h-6 w-6 text-primary" />
          <span className="text-xl font-bold">SRO Portal</span>
        </Link>
        <UserNav />
      </div>
    </header>
    <Toaster />
    </>
  );
}
