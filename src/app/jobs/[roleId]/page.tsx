
"use client";

import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";

type Application = {
    id: string;
    roleId: string;
    role: string;
    date: string;
    status: string;
}

// Mock Data for the job
const jobDetails = {
    id: "sro-1",
    title: "Student Relationship Officer (SRO)",
    location: "Anytown School District",
    department: "Police Department Partnership",
    type: "Full-time",
    description: "Seeking a dedicated and experienced law enforcement officer to serve as a Student Relationship Officer. The SRO will be responsible for ensuring the safety and security of students, staff, and school property, as well as fostering positive relationships within the school community. This role involves law enforcement, mentoring, and education to create a safe learning environment.",
    responsibilities: [
        "Provide a visible law enforcement presence on campus.",
        "Respond to incidents and emergencies.",
        "Conduct safety assessments and develop security plans.",
        "Mentor students and build positive relationships.",
        "Guest teach in classes on topics like law, safety, and drug prevention.",
        "Collaborate with school administration and local law enforcement."
    ],
    requirements: [
        "Valid POST (Peace Officer Standards and Training) certification.",
        "Minimum of 3 years of experience as a sworn law enforcement officer.",
        "Demonstrated experience and desire to work with youth.",
        "Excellent communication and interpersonal skills.",
        "No sustained disciplinary actions in the past 5 years.",
        "Must pass a comprehensive background check."
    ],
};

export default function JobDetailsPage({ params: { roleId } }: { params: { roleId: string } }) {
  const [hasApplied, setHasApplied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  const checkApplicationStatus = useCallback(async () => {
    setIsLoading(true);
    const userPhone = localStorage.getItem("userPhone");
    if (userPhone) {
      const q = query(
        collection(db, "nxthire-applications"),
        where("userId", "==", userPhone),
        where("roleId", "==", roleId)
      );
      const querySnapshot = await getDocs(q);
      setHasApplied(!querySnapshot.empty);
    }
    setIsLoading(false);
  }, [roleId]);

  useEffect(() => {
    if(isClient) {
      checkApplicationStatus();
    }
  }, [checkApplicationStatus, isClient]);

  if (!isClient) {
    return (
        <div className="flex min-h-screen flex-col">
            <Header />
            <div className="flex flex-1 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-background">
        <div className="container mx-auto p-4 md:p-8">
            <Button asChild variant="outline" className="mb-4">
                <Link href="/dashboard"><ArrowLeft className="mr-2 h-4 w-4"/>Back to Dashboard</Link>
            </Button>
            <Card className="shadow-lg">
                <CardHeader>
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between">
                        <div>
                            <CardTitle className="text-3xl font-bold">{jobDetails.title}</CardTitle>
                            <CardDescription className="mt-1">{jobDetails.location} - {jobDetails.department}</CardDescription>
                        </div>
                        <div className="mt-4 flex gap-2 md:mt-0">
                           <Button asChild size="lg" variant={hasApplied ? "secondary" : "default"} disabled={isLoading || hasApplied}>
                             <Link href={`/application/${jobDetails.id}`}>{hasApplied ? "Show Application" : "Proceed & Apply"}</Link>
                           </Button>
                        </div>
                    </div>
                    <div className="mt-4 flex gap-2">
                        <Badge variant="secondary">{jobDetails.type}</Badge>
                        <Badge variant="secondary">Requires POST Certification</Badge>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div>
                        <h2 className="text-xl font-semibold">Job Description</h2>
                        <p className="mt-2 text-muted-foreground">{jobDetails.description}</p>
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold">Key Responsibilities</h2>
                        <ul className="mt-2 list-disc list-inside space-y-1 text-muted-foreground">
                            {jobDetails.responsibilities.map((item, i) => <li key={i}>{item}</li>)}
                        </ul>
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold">Qualifications</h2>
                        <ul className="mt-2 list-disc list-inside space-y-1 text-muted-foreground">
                            {jobDetails.requirements.map((item, i) => <li key={i}>{item}</li>)}
                        </ul>
                    </div>
                </CardContent>
            </Card>
        </div>
      </main>
    </div>
  )
}
