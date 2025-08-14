
"use client";

import { useState, useEffect, useCallback } from "react";
import { Bell, Loader2, MessageSquareText } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import { Badge } from "./ui/badge";

type Application = {
    id: string;
    roleId: string;
    role: string;
    applicationStep: number;
};

const getStepReminder = (step: number, role: string) => {
    switch (step) {
        case 1:
            return `Continue to SRO Webinar for ${role}`;
        case 2:
            return `Continue to Alignment & Consent for ${role}`;
        case 3:
            return `Continue to Video Assignment for ${role}`;
        default:
            return `Continue your application for ${role}`;
    }
}

export function Notifications() {
  const [reminders, setReminders] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const fetchReminders = useCallback(async () => {
    const userPhone = localStorage.getItem("userPhone");
    if (!userPhone) {
        setIsLoading(false);
        return;
    };

    setIsLoading(true);
    try {
      const q = query(
        collection(db, "nxthire-applications"),
        where("userId", "==", userPhone),
        where("status", "==", "On Process")
      );
      const querySnapshot = await getDocs(q);
      const fetchedReminders = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      } as Application));
      setReminders(fetchedReminders);
    } catch (error) {
      console.error("Error fetching reminders:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if(isClient) {
        fetchReminders();
    }
  }, [isClient, fetchReminders]);

  if (!isClient) {
    return null; // Or a skeleton loader
  }
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative h-8 w-8 rounded-full">
            <Bell className="h-5 w-5" />
            {reminders.length > 0 && (
                <Badge variant="destructive" className="absolute -top-1 -right-1 h-5 w-5 justify-center p-0">{reminders.length}</Badge>
            )}
            <span className="sr-only">Toggle notifications</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80" align="end">
        <DropdownMenuLabel>Reminders</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {isLoading ? (
            <div className="flex justify-center items-center p-4">
                <Loader2 className="h-5 w-5 animate-spin" />
            </div>
        ) : reminders.length > 0 ? (
          reminders.map((reminder) => (
            <DropdownMenuItem key={reminder.id} asChild>
                <Link href={`/application/${reminder.roleId}`} className="cursor-pointer">
                   <MessageSquareText className="mr-2 h-4 w-4" />
                   <span>{getStepReminder(reminder.applicationStep, reminder.role)}</span>
                </Link>
            </DropdownMenuItem>
          ))
        ) : (
          <p className="p-4 text-sm text-center text-muted-foreground">
            No new notifications
          </p>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
