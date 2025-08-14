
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

const getStepReminder = (step: number) => {
    switch (step) {
        case 1:
            return {
                title: "Next Step: SRO Webinar",
                description: "Your application is in progress! Watch the webinar to continue."
            };
        case 2:
            return {
                title: "Next Step: Alignment & Consent",
                description: "Great job on the quiz! Please review and complete the consent section."
            };
        case 3:
            return {
                title: "Next Step: Video Assignment",
                description: "You're almost there! Your next task is the video assignment."
            };
        default:
             return {
                title: "Continue Application",
                description: "Please continue working on your application."
            };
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

  const handleReminderClick = (reminderId: string) => {
    setReminders(prev => prev.filter(r => r.id !== reminderId));
  }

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
          reminders.map((reminder) => {
            const { title, description } = getStepReminder(reminder.applicationStep);
            return (
                 <DropdownMenuItem key={reminder.id} asChild onClick={() => handleReminderClick(reminder.id)}>
                    <Link href={`/application/${reminder.roleId}`} className="cursor-pointer flex items-start gap-3">
                       <MessageSquareText className="h-4 w-4 mt-1 flex-shrink-0" />
                       <div className="flex flex-col">
                           <span className="font-semibold">{title}</span>
                           <p className="text-xs text-muted-foreground">{description}</p>
                           <p className="text-xs font-bold mt-1">{reminder.role}</p>
                       </div>
                    </Link>
                </DropdownMenuItem>
            )
          })
        ) : (
          <p className="p-4 text-sm text-center text-muted-foreground">
            No new notifications
          </p>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
