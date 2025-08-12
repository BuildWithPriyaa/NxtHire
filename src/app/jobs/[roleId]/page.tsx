import { Header } from "@/components/header";
import { JobApplicationDialog } from "@/components/jobs/job-application-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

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
    questions: [
        { id: "nativeLanguage", text: "Native Language", type: "select", options: ["Telugu", "Tamil", "Hindi", "Malayalam", "Gujarati", "Bengali", "Kannada", "Marathi", "Odia", "Punjabi", "Other"], required: true },
        { id: "languageProficiency", text: "Rate Your Language Proficiency", type: "select", options: ["Excellent", "Good", "Average", "Poor"], required: true },
        { id: "maritalStatus", text: "Marital Status", type: "select", options: ["Married", "Single"], required: true },
        { id: "hasLaptop", text: "Do You Have Laptop", type: "select", options: ["Yes", "No"], required: true },
        { id: "isTravelOk", text: "You’ll travel to 12th-grade schools, meet principals, and take sessions for students. Are you okay with that?", type: "select", options: ["Yes", "No"], required: true },
        { id: "joiningTime", text: "How Soon Can You Join Us", type: "select", options: ["Immediate", "15 Days", "30 Days", "More Than a Month"], required: true },
        { id: "fresherOrExperienced", text: "Are you a fresher or experienced?", type: "radio", options: ["Fresher", "Experienced"], required: false },
        { id: "yearsOfExperience", text: "How many years of experience do you have?", type: "select", options: ["0", "1", "1-2", "2-3", "3-4", "4-5", "5+"], required: true },
        { id: "edTechExperience", text: "Years of Experience in Ed-tech Industry", type: "select", options: ["0", "1", "1-2", "2-3", "3-4", "4-5", "5+"], required: true },
        { id: "currentCTC", text: "Current CTC", type: "select", options: ["1-3 LPA", "3-5 LPA", "6-7 LPA", "7+ LPA"], required: true },
        { id: "previousResponsibility", text: "Main Responsibility in Previous Organization", type: "select", options: ["Sales", "Marketing", "Teaching", "Counselling", "Operations"], required: true },
    ]
};

export default function JobDetailsPage({ params }: { params: { roleId: string } }) {
  // In a real app, you'd fetch jobDetails based on params.roleId
  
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
                           <JobApplicationDialog questions={jobDetails.questions} jobTitle={jobDetails.title} />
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
