"use client";

import Link from "next/link";
import { Header } from "@/components/header";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Briefcase, FileText, CheckCircle, XCircle, Clock, Pencil, ChevronsRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";


// Mock data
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
}

const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
        case 'applied':
             return <Badge variant="default" className="bg-blue-500 text-white hover:bg-blue-500/80"><Pencil className="mr-2 h-4 w-4" />Applied</Badge>;
        case 'on process':
             return <Badge variant="secondary"><ChevronsRight className="mr-2 h-4 w-4" />On Process</Badge>;
        case 'eligible':
            return <Badge variant="default" className="bg-accent text-accent-foreground hover:bg-accent/80"><CheckCircle className="mr-2 h-4 w-4" />Eligible</Badge>;
        case 'ineligible':
            return <Badge variant="destructive"><XCircle className="mr-2 h-4 w-4" />Ineligible</Badge>;
        case 'in-review':
            return <Badge variant="secondary"><Clock className="mr-2 h-4 w-4" />In Review</Badge>;
        default:
            return <Badge variant="outline">{status}</Badge>;
    }
}


export default function DashboardPage() {
  const [myApplications, setMyApplications] = useState<Application[]>([]);
  const router = useRouter();

  useEffect(() => {
    const storedApplications = localStorage.getItem("myApplications");
    if (storedApplications) {
      setMyApplications(JSON.parse(storedApplications));
    }
  }, []);

  const handleApplicationClick = (roleId: string) => {
    router.push(`/application/${roleId}`);
  }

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
                  <Table>
                    {myApplications.length === 0 && <TableCaption>You haven't applied to any jobs yet.</TableCaption>}
                    <TableHeader>
                      <TableRow>
                        <TableHead>Role</TableHead>
                        <TableHead>Date Applied</TableHead>
                        <TableHead className="text-right">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                        {myApplications.map(app => (
                            <TableRow key={app.id} onClick={() => handleApplicationClick(app.roleId)} className="cursor-pointer">
                                <TableCell className="font-medium">{app.role}</TableCell>
                                <TableCell>{app.date}</TableCell>
                                <TableCell className="text-right">{getStatusBadge(app.status)}</TableCell>
                            </TableRow>
                        ))}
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
                    const hasApplied = myApplications.some(app => app.roleId === role.id);
                    return (
                        <div key={role.id} className="rounded-lg border p-4">
                            <h3 className="font-semibold">{role.title}</h3>
                            <p className="text-sm text-muted-foreground">{role.location}</p>
                            <ul className="my-2 list-disc list-inside text-sm text-muted-foreground">
                                {role.requirements.map((req, i) => <li key={i}>{req}</li>)}
                            </ul>
                            <Button asChild className="mt-2 w-full" variant={hasApplied ? "secondary" : "default"}>
                                <Link href={hasApplied ? `/application/${role.id}` : `/jobs/${role.id}`}>
                                    {hasApplied ? "Applied" : "View & Apply"}
                                </Link>
                            </Button>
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
