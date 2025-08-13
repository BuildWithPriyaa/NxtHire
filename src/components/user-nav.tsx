
"use client";

import { useState, useEffect } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut, User, Settings, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";


type UserData = {
    fullName: string;
    email: string;
}

const getInitials = (name: string) => {
    if (!name) return "";
    const names = name.split(' ');
    if (names.length > 1) {
        return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
}


export function UserNav() {
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  useEffect(() => {
    const fetchUserData = async () => {
      setIsLoading(true);
      const userPhone = localStorage.getItem("userPhone");
      if (userPhone) {
        try {
          const userDocRef = doc(db, "nxthire-users", userPhone);
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            setUser(userDoc.data() as UserData);
          } else {
             // Handle case where user is logged in but has no profile data yet
             // e.g. might be in the middle of application process
             setUser({fullName: "New Applicant", email: ""});
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
          setUser(null); // Set to null on error
        }
      } else {
         // If no phone in storage, no user is logged in.
         // Redirecting should happen on pages that require auth, not here.
         setUser(null);
      }
      setIsLoading(false);
    };

    if (isClient) {
        fetchUserData();
    }
  }, [isClient]);

  const handleLogout = () => {
    localStorage.removeItem("userPhone");
    router.push("/login");
  }

  // If not a client yet, or loading, show a loader
  if (!isClient || isLoading) {
    return (
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
            <Loader2 className="h-5 w-5 animate-spin" />
        </Button>
    )
  }

  // If not logged in, show a login button
  if (!user) {
      return (
          <Button variant="outline" onClick={() => router.push('/login')}>
              Login
          </Button>
      )
  }
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
            <Avatar className="h-9 w-9">
              <AvatarImage src="/avatars/01.png" alt={`@${user?.fullName}`} />
              <AvatarFallback>{getInitials(user.fullName)}</AvatarFallback>
            </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
        <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{user.fullName}</p>
            <p className="text-xs leading-none text-muted-foreground">
            {user.email}
            </p>
        </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
        <DropdownMenuItem asChild>
            <Link href="/profile">
                <User className="mr-2 h-4 w-4" />
                <span>Profile</span>
            </Link>
        </DropdownMenuItem>
        <DropdownMenuItem>
            <Settings className="mr-2 h-4 w-4" />
            <span>Settings</span>
        </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
