import Link from "next/link";
import { UserNav } from "./user-nav";
import { Toaster } from "./ui/toaster";
import { Logo } from "./logo";
import { Notifications } from "./notifications";

export function Header() {
  return (
    <>
    <header className="sticky top-0 z-50 w-full border-b bg-card shadow-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/dashboard" className="flex items-center gap-2">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          <Notifications />
          <UserNav />
        </div>
      </div>
    </header>
    <Toaster />
    </>
  );
}
