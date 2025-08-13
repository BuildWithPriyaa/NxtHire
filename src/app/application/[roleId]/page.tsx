
"use client";

import { ApplicationForm } from "@/components/application/application-form";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

// Mock Data for the job - in a real app, this would be fetched
const jobDetails = {
    id: "sro-1",
    title: "Student Relationship Officer (SRO)",
    questions: [
        { id: "nativeLanguage", text: "Native Language", type: "select", options: ["Telugu", "Tamil", "Hindi", "Malayalam", "Gujarati", "Bengali", "Kannada", "Marathi", "Odia", "Punjabi", "Other"], required: true },
        { id: "languageProficiency", text: "Rate Your Language Proficiency", type: "select", options: ["Excellent", "Good", "Average", "Poor"], required: true },
        { id: "maritalStatus", text: "Marital Status", type: "select", options: ["Married", "Single"], required: true },
        { id: "hasLaptop", text: "Do You Have Laptop", type: "select", options: ["Yes", "No"], required: true },
        { id: "hasTwoWheeler", text: "Do you have a two wheeler?", type: "select", options: ["Yes", "No"], required: true },
        { id: "isTravelOk", text: "You’ll travel to 12th-grade schools, meet principals, and take sessions for students. Are you okay with that?", type: "select", options: ["Yes", "No"], required: true },
        { id: "joiningTime", text: "How Soon Can You Join Us", type: "select", options: ["Immediate", "15 Days", "30 Days", "More Than a Month"], required: true },
        { id: "fresherOrExperienced", text: "Are you a fresher or experienced?", type: "radio", options: ["Fresher", "Experienced"], required: false },
        { id: "yearsOfExperience", text: "How many years of experience do you have?", type: "select", options: ["0", "1", "1-2", "2-3", "3-4", "4-5", "5+"], required: true },
        { id: "edTechExperience", text: "Years of Experience in Ed-tech Industry", type: "select", options: ["0", "1", "1-2", "2-3", "3-4", "4-5", "5+"], required: true },
        { id: "currentCTC", text: "Current CTC", type: "select", options: ["1-3 LPA", "3-5 LPA", "6-7 LPA", "7+ LPA"], required: true },
        { id: "previousResponsibility", text: "Main Responsibility in Previous Organization", type: "select", options: ["Sales", "Marketing", "Teaching", "Counselling", "Operations"], required: true },
    ]
};

export default function ApplicationProcessPage({ params }: { params: { roleId: string } }) {
  // Fetch job details based on params.roleId
  const job = jobDetails;
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
          <Header />
           <main className="flex-1">
            <div className="flex flex-1 items-center justify-center p-24">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          </main>
        </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto max-w-4xl py-8">
            <Button asChild variant="outline" className="mb-4">
                <Link href="/dashboard"><ArrowLeft className="mr-2 h-4 w-4"/>Back to Dashboard</Link>
            </Button>
            <h1 className="text-2xl font-bold">Student Relationship Officer</h1>
            <p className="text-muted-foreground">Application Process</p>
            <ApplicationForm job={job} />
        </div>
      </main>
    </div>
  );
}
