
import { Header } from "@/components/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, User, FileText, Video, Check, CircleHelp, Briefcase, XCircle, Cake, Mail, Phone, Home, VenetianMask, Footprints, MessageSquareWarning } from "lucide-react";
import Link from "next/link";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { format } from 'date-fns';
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

type ApplicationData = {
    [key: string]: any;
};

type UserData = {
    [key:string]: any;
};

type CombinedData = {
    application: ApplicationData;
    user: UserData;
} | null;

// This function maps ugly IDs to human-readable labels
const getQuestionLabel = (id: string) => {
    const labels: Record<string, string> = {
        nativeLanguage: "Native Language",
        languageProficiency: "Language Proficiency",
        maritalStatus: "Marital Status",
        hasLaptop: "Has Laptop",
        hasTwoWheeler: "Has Two-Wheeler",
        isTravelOk: "Comfortable with Travel",
        joiningTime: "Availability to Join",
        fresherOrExperienced: "Experience Level",
        yearsOfExperience: "Years of Experience",
        edTechExperience: "Years in Ed-Tech",
        currentCTC: "Current CTC",
        previousResponsibility: "Previous Main Responsibility"
    };
    return labels[id] || id;
}

const getInitials = (name: string) => {
    if (!name) return "";
    const names = name.split(' ');
    if (names.length > 1) {
        return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
}

const getApplicationDetails = async (applicationId: string): Promise<CombinedData> => {
    try {
        const appDocRef = doc(db, "nxthire-applications", applicationId);
        const appDoc = await getDoc(appDocRef);

        if (!appDoc.exists()) {
            return null;
        }

        const applicationData = appDoc.data();
        const userId = applicationData.userId;

        if (!userId) {
            return { application: applicationData, user: {} };
        }

        const userDocRef = doc(db, "nxthire-users", userId);
        const userDoc = await getDoc(userDocRef);

        const userData = userDoc.exists() ? userDoc.data() : {};

        return {
            application: applicationData,
            user: userData
        };
    } catch (error) {
        console.error("Error fetching application details:", error);
        return null;
    }
}

const steps = [
  { id: 1, name: "Basic Details" },
  { id: 2, name: "SRO Webinar" },
  { id: 3, name: "Alignment & Consent" },
  { id: 4, name: "Video Assignment", subSteps: { '4.1': "Reviewing Pitch", '4.2': "Awaiting Video Upload" } },
  { id: 5, name: "Schedule Round 1" },
];

export default async function AdminApplicationDetailsPage({ params }: { params: { applicationId: string } }) {
    const data = await getApplicationDetails(params.applicationId);

    if (!data) {
        notFound();
    }

    const { application, user } = data;
    const applicationQuestions = Object.keys(application).filter(key => 
        ![
            'userId', 'roleId', 'role', 'date', 'status', 'applicationStep', 'videoUrl', 'fieldWork', 'weekends', 'consent', 'rejectionReason', 'updatedAt', 'applicationSubStep', 'quizScore'
        ].includes(key)
    );
    
    const currentStepIndex = application.applicationStep;
    const currentStepInfo = steps[currentStepIndex];
    let stepName = currentStepInfo?.name || "Unknown";

    if (currentStepInfo && currentStepInfo.subSteps && application.applicationSubStep) {
        const subStepKey = application.applicationSubStep.toString();
        if (currentStepInfo.subSteps[subStepKey]) {
            stepName = `${currentStepInfo.name} (${currentStepInfo.subSteps[subStepKey]})`;
        }
    }
    
    const isInelegible = application.status?.toLowerCase() === 'ineligible';

    return (
        <div className="flex min-h-screen flex-col bg-background">
            <Header />
            <main className="flex-1">
                <div className="container mx-auto max-w-5xl py-8">
                    <Button asChild variant="outline" className="mb-4">
                        <Link href="/admin/dashboard"><ArrowLeft className="mr-2 h-4 w-4" />Back to Dashboard</Link>
                    </Button>
                     <Card className="mb-8 shadow-lg">
                        <CardHeader className="flex flex-row items-center gap-4 border-b p-4">
                            <Avatar className="h-16 w-16">
                                <AvatarFallback className="text-xl">{getInitials(user.fullName)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <CardTitle className="text-2xl">{user.fullName}</CardTitle>
                                <CardDescription>Candidate Profile & Application</CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent className="p-6">
                           <ul className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-6">
                               <li className="flex items-start gap-4">
                                   <Mail className="h-5 w-5 text-muted-foreground mt-1" />
                                   <div>
                                       <p className="text-sm text-muted-foreground">Email Address</p>
                                       <p className="font-medium">{user.email || 'N/A'}</p>
                                   </div>
                               </li>
                               <li className="flex items-start gap-4">
                                   <Phone className="h-5 w-5 text-muted-foreground mt-1" />
                                   <div>
                                       <p className="text-sm text-muted-foreground">Phone Number</p>
                                       <p className="font-medium">{user.phone || application.userId}</p>
                                   </div>
                               </li>
                               <li className="flex items-start gap-4">
                                   <Cake className="h-5 w-5 text-muted-foreground mt-1" />
                                   <div>
                                       <p className="text-sm text-muted-foreground">Date of Birth</p>
                                       <p className="font-medium">{user.dob?.toDate ? format(user.dob.toDate(), 'PPP') : 'N/A'}</p>
                                   </div>
                               </li>
                               <li className="flex items-start gap-4">
                                   <VenetianMask className="h-5 w-5 text-muted-foreground mt-1" />
                                   <div>
                                       <p className="text-sm text-muted-foreground">Gender</p>
                                       <p className="font-medium capitalize">{user.gender || 'N/A'}</p>
                                   </div>
                               </li>
                               <li className="flex items-start gap-4 md:col-span-2">
                                   <Home className="h-5 w-5 text-muted-foreground mt-1" />
                                   <div>
                                       <p className="text-sm text-muted-foreground">Address</p>
                                       <p className="font-medium">{user.address || 'No address provided'}</p>
                                   </div>
                               </li>
                           </ul>
                        </CardContent>
                    </Card>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="md:col-span-1 space-y-6">
                             <Card className="shadow-lg">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2"><Briefcase className="h-5 w-5" /> Job Info</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3 text-sm">
                                    <div className="flex justify-between items-center"><span className="font-semibold text-muted-foreground">Role:</span> <span>{application.role}</span></div>
                                    <div className="flex justify-between items-center"><span className="font-semibold text-muted-foreground">Applied on:</span> <span>{application.date}</span></div>
                                    <div className="flex justify-between items-center"><span className="font-semibold text-muted-foreground">Status:</span> <Badge variant={isInelegible ? 'destructive' : 'secondary'}>{application.status}</Badge></div>
                                    {currentStepInfo && !isInelegible && (
                                        <div className="flex flex-col items-start gap-1.5">
                                            <span className="font-semibold text-muted-foreground">Current Step:</span>
                                            <Badge variant="outline" className="flex items-center gap-1.5 text-left">
                                                <Footprints className="h-3.5 w-3.5 mt-0.5" />
                                                <span className="flex-1 whitespace-normal">{stepName}</span>
                                            </Badge>
                                        </div>
                                    )}
                                     {isInelegible && application.rejectionReason && (
                                        <div className="space-y-2 pt-2">
                                            <span className="font-semibold text-muted-foreground flex items-center gap-1.5"><MessageSquareWarning className="h-4 w-4"/>Reason for Rejection:</span>
                                            <p className="text-destructive-foreground bg-destructive p-2 rounded-md">{application.rejectionReason}</p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                            {application.videoUrl && (
                                <Card className="shadow-lg">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2"><Video className="h-5 w-5"/> Video Assignment</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <video controls src={application.videoUrl} className="w-full rounded-lg">
                                            Your browser does not support the video tag.
                                        </video>
                                    </CardContent>
                                </Card>
                            )}
                        </div>

                        <div className="md:col-span-2">
                             <Card className="shadow-lg">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5" />Application Form Answers</CardTitle>
                                    <CardDescription>Responses from Step 1: Basic Details</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <dl className="divide-y divide-border">
                                        {applicationQuestions.map(key => (
                                            <div key={key} className="grid grid-cols-1 md:grid-cols-3 gap-2 px-2 py-3">
                                                <dt className="font-semibold text-foreground">{getQuestionLabel(key)}</dt>
                                                <dd className="md:col-span-2 text-muted-foreground">{application[key] || 'Not answered'}</dd>
                                            </div>
                                        ))}
                                    </dl>
                                </CardContent>
                            </Card>
                            <Card className="shadow-lg mt-8">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2"><CircleHelp className="h-5 w-5" />Alignment & Consent</CardTitle>
                                     <CardDescription>Responses from Step 3</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                     <div className="flex items-center justify-between rounded-md border p-3">
                                        <p className="text-sm font-medium">Comfortable with extensive field work?</p>
                                        <Badge variant={application.fieldWork === 'yes' ? 'default' : 'destructive'} className={application.fieldWork === 'yes' ? 'bg-accent text-accent-foreground': ''}>
                                            {application.fieldWork === 'yes' ? <Check className="mr-1.5 h-4 w-4"/> : <XCircle className="mr-1.5 h-4 w-4"/>}
                                            {application.fieldWork === 'yes' ? 'Yes' : 'No'}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center justify-between rounded-md border p-3">
                                        <p className="text-sm font-medium">Available to work on weekends?</p>
                                        <Badge variant={application.weekends === 'yes' ? 'default' : 'destructive'} className={application.weekends === 'yes' ? 'bg-accent text-accent-foreground': ''}>
                                            {application.weekends === 'yes' ? <Check className="mr-1.5 h-4 w-4"/> : <XCircle className="mr-1.5 h-4 w-4"/>}
                                            {application.weekends === 'yes' ? 'Yes' : 'No'}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center justify-between rounded-md border p-3">
                                        <p className="text-sm font-medium">Consented to hiring process?</p>
                                         <Badge variant={application.consent ? 'default' : 'destructive'} className={application.consent ? 'bg-accent text-accent-foreground': ''}>
                                            {application.consent ? <Check className="mr-1.5 h-4 w-4"/> : <XCircle className="mr-1.5 h-4 w-4"/>}
                                            {application.consent ? 'Yes' : 'No'}
                                        </Badge>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
