
"use client";

import Link from "next/link";
import { Header } from "@/components/header";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Briefcase, FileText, CheckCircle, XCircle, Clock, Pencil, ChevronsRight, Loader2, RefreshCw, Lightbulb } from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, doc, getDoc, Timestamp } from "firebase/firestore";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


// Mock data for active roles
const activeRoles = [
  {
    id: "sro-1",
    title: "Student Relationship Officer (SRO)",
    location: "Anytown School District",
    requirements: ["POST Certified", "3+ years experience", "Experience with youth"],
  },
];

type Application = {
    id: string;
    roleId: string;
    role: string;
    date: string;
    status: string;
    applicationStep?: number;
}

type UserProfile = {
    gender?: string;
    dob?: Timestamp;
    // other fields can be added here if needed
}

const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
        case 'applied':
             return <Badge variant="default" className="bg-blue-500 text-white hover:bg-blue-500/80"><Pencil className="mr-1.5 h-3.5 w-3.5" />Applied</Badge>;
        case 'on process':
             return <Badge variant="secondary"><ChevronsRight className="mr-1.5 h-3.5 w-3.5" />On Process</Badge>;
        case 'eligible':
            return <Badge variant="default" className="bg-accent text-accent-foreground hover:bg-accent/80"><CheckCircle className="mr-1.5 h-3.5 w-3.5" />Eligible</Badge>;
        case 'ineligible':
            return <Badge variant="destructive"><XCircle className="mr-1.5 h-3.5 w-3.5" />Ineligible</Badge>;
        case 'in-review':
            return <Badge variant="secondary" className="bg-yellow-400 text-yellow-900 hover:bg-yellow-400/80"><Clock className="mr-1.5 h-3.5 w-3.5" />In Review</Badge>;
        default:
            return <Badge variant="outline">{status}</Badge>;
    }
}

const getAge = (birthDate: Date) => {
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
}

const ApplicationReminder = ({ application }: { application: Application | undefined }) => {
    if (!application || application.status.toLowerCase() !== 'on process') {
        return null;
    }

    const step = application.applicationStep;
    let title = "";
    let description = "";
    const href = `/application/${application.roleId}`;

    switch (step) {
        case 1:
            title = "Next Step: SRO Webinar & Quiz";
            description = "Thank you for submitting your details. Your next step is to watch our webinar to understand the role better, followed by a short quiz.";
            break;
        case 2:
            title = "Next Step: Alignment & Consent";
            description = "Great job on the quiz! Please review and complete the Alignment & Consent section to proceed.";
            break;
        case 3:
            title = "Next Step: Video Assignment";
            description = "You're almost there! Your next task is to prepare and upload your video assignment.";
            break;
        default:
            return null;
    }

    return (
        <Alert className="mb-6 bg-primary/5 border-primary/20">
            <Lightbulb className="h-4 w-4" />
            <AlertTitle className="font-semibold">{title}</AlertTitle>
            <AlertDescription>
                {description}
                <Button asChild className="mt-3">
                    <Link href={href}>Continue Application</Link>
                </Button>
            </AlertDescription>
        </Alert>
    );
};


export default function DashboardPage() {
  const [myApplications, setMyApplications] = useState<Application[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  const fetchDashboardData = useCallback(async () => {
    setIsLoading(true);
    const userPhone = localStorage.getItem("userPhone");
    if (!userPhone) {
        router.push("/login");
        return;
    }

    try {
        // Fetch user profile
        const userDocRef = doc(db, "nxthire-users", userPhone);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
            setUserProfile(userDoc.data() as UserProfile);
        }

        // Fetch applications
        const q = query(collection(db, "nxthire-applications"), where("userId", "==", userPhone));
        const querySnapshot = await getDocs(q);
        const apps: Application[] = [];
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            apps.push({
                id: doc.id,
                roleId: data.roleId,
                role: data.role,
                date: data.date,
                status: data.status,
                applicationStep: data.applicationStep,
            });
        });
        setMyApplications(apps);
    } catch (error) {
        console.error("Error fetching dashboard data: ", error);
    } finally {
        setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (isClient) {
      fetchDashboardData();
    }
  }, [fetchDashboardData, isClient]);

  const handleApplicationClick = (roleId: string) => {
    router.push(`/application/${roleId}`);
  }
  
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

  const onProcessApplication = myApplications.find(app => app.status.toLowerCase() === 'on process');


  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-background">
        <div className="container mx-auto p-4 md:p-8">
          <h1 className="mb-8 text-3xl font-bold tracking-tight">Your Dashboard</h1>
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-2xl">
                    <Briefcase className="h-6 w-6" />
                    My Applications
                  </CardTitle>
                  <CardDescription>Track the status of your job applications.</CardDescription>
                </CardHeader>
                <CardContent>
                  <ApplicationReminder application={onProcessApplication} />
                  <Table>
                    {isLoading && <TableCaption>Loading your applications...</TableCaption>}
                    {!isLoading && myApplications.length === 0 && <TableCaption>You haven't applied to any jobs yet.</TableCaption>}
                    <TableHeader>
                      <TableRow>
                        <TableHead>Role</TableHead>
                        <TableHead>Date Applied</TableHead>
                        <TableHead className="text-right">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={3} className="text-center">
                                    <div className="flex justify-center items-center p-8">
                                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            myApplications.map(app => (
                                <TableRow key={app.id} onClick={() => handleApplicationClick(app.roleId)} className="cursor-pointer">
                                    <TableCell className="font-medium">{app.role}</TableCell>
                                    <TableCell>{app.date}</TableCell>
                                    <TableCell className="text-right">{getStatusBadge(app.status)}</TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
            
            <div className="lg:col-span-1">
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-2xl">
                    <FileText className="h-6 w-6" />
                    Active Roles
                  </CardTitle>
                  <CardDescription>Explore open positions and apply.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {activeRoles.map(role => {
                    const application = myApplications.find(app => app.roleId === role.id);
                    const hasApplied = !!application;
                    const onProcess = application?.status === 'On Process';
                    const isRejected = application?.status === 'Ineligible';
                    
                    // SRO specific eligibility checks (pre-application gate)
                    let isEligibleForRole = true;
                    if (role.id === 'sro-1' && userProfile) {
                        const userAge = userProfile.dob ? getAge(userProfile.dob.toDate()) : null;
                        const isGenderEligible = userProfile.gender === 'male';
                        const isAgeEligible = userAge !== null && userAge < 30;
                        isEligibleForRole = isGenderEligible && isAgeEligible;
                    }

                    let buttonText = "View & Apply";
                    let buttonDisabled = false;
                    let buttonVariant: "default" | "secondary" = "default";
                    let href = `/application/${role.id}`;

                    if (isRejected) {
                        buttonText = "Re-apply";
                        href = `/application/${role.id}`;
                    } else if (onProcess) {
                        buttonText = "Continue Application";
                        href = `/application/${role.id}`;
                    } else if (hasApplied) {
                        buttonText = "Applied";
                        buttonDisabled = true;
                        buttonVariant = "secondary";
                    }

                    return (
                        <div key={role.id} className="rounded-lg border p-4">
                            <h3 className="font-semibold">{role.title}</h3>
                            <p className="text-sm text-muted-foreground">{role.location}</p>
                            <ul className="my-2 list-disc list-inside text-sm text-muted-foreground">
                                {role.requirements.map((req, i) => <li key={i}>{req}</li>)}
                            </ul>
                             {!isEligibleForRole && !hasApplied ? (
                                <Button className="mt-2 w-full" variant="secondary" disabled>
                                    Not Eligible for this role
                                </Button>
                            ) : (
                                <Button asChild className="mt-2 w-full" variant={buttonVariant} disabled={buttonDisabled}>
                                    <Link href={href} className="flex items-center gap-2">
                                        {isRejected && <RefreshCw className="h-4 w-4" />}
                                        {buttonText}
                                    </Link>
                                </Button>
                            )}
                        </div>
                    );
                  })}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

    