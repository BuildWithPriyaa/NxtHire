
import { Header } from "@/components/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, User, FileText, Video, Check, CircleHelp, Briefcase, XCircle } from "lucide-react";
import Link from "next/link";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";

type ApplicationData = {
    [key: string]: any;
};

type UserData = {
    [key: string]: any;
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

export default async function AdminApplicationDetailsPage({ params }: { params: { applicationId: string } }) {
    const data = await getApplicationDetails(params.applicationId);

    if (!data) {
        notFound();
    }

    const { application, user } = data;
    const applicationQuestions = Object.keys(application).filter(key => 
        ![
            'userId', 'roleId', 'role', 'date', 'status', 'applicationStep', 'videoUrl', 'fieldWork', 'weekends', 'consent'
        ].includes(key)
    );

    return (
        <div className="flex min-h-screen flex-col bg-background">
            <Header />
            <main className="flex-1">
                <div className="container mx-auto max-w-5xl py-8">
                    <Button asChild variant="outline" className="mb-4">
                        <Link href="/admin/dashboard"><ArrowLeft className="mr-2 h-4 w-4" />Back to Dashboard</Link>
                    </Button>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Left Column - User Details */}
                        <div className="md:col-span-1 space-y-6">
                            <Card className="shadow-lg">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2"><User className="h-5 w-5" /> Candidate Details</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3 text-sm">
                                    <div className="font-semibold">{user.fullName || 'N/A'}</div>
                                    <div className="text-muted-foreground">{user.email || 'N/A'}</div>
                                    <div className="text-muted-foreground">{user.phone || application.userId}</div>
                                    <div className="text-muted-foreground pt-2">{user.address || 'No address provided'}</div>
                                </CardContent>
                            </Card>
                             <Card className="shadow-lg">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2"><Briefcase className="h-5 w-5" /> Job Info</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3 text-sm">
                                    <div className="flex items-center gap-2"><span className="font-semibold">Role:</span> {application.role}</div>
                                    <div className="flex items-center gap-2"><span className="font-semibold">Applied on:</span> {application.date}</div>
                                    <div className="flex items-center gap-2"><span className="font-semibold">Status:</span> <Badge variant="secondary">{application.status}</Badge></div>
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

                        {/* Right Column - Application Details */}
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
