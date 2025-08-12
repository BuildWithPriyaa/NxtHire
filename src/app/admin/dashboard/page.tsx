
import { Header } from "@/components/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Users, CheckCircle, XCircle, Clock, Pencil, ChevronsRight } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

type Application = {
    id: string;
    name: string;
    date: string;
    status: string;
    role: string;
}

const getApplications = async (): Promise<Application[]> => {
    try {
        const applicationsCol = collection(db, "nxthire-applications");
        const applicationSnapshot = await getDocs(applicationsCol);
        const applicationsList = applicationSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        const enrichedApplications = await Promise.all(
            applicationsList.map(async (app: any) => {
                let userName = "Unknown User";
                if (app.userId) {
                    try {
                        const userDocRef = doc(db, "nxthire-users", app.userId);
                        const userDoc = await getDoc(userDocRef);
                        if (userDoc.exists()) {
                            userName = userDoc.data().fullName || "No Name Provided";
                        }
                    } catch (e) {
                        console.error(`Failed to fetch user ${app.userId}`, e);
                    }
                }
                return {
                    id: app.id,
                    name: userName,
                    date: app.date || 'N/A',
                    status: app.status || 'N/A',
                    role: app.role || 'N/A',
                };
            })
        );
        return enrichedApplications;
    } catch (error) {
        console.error("Error fetching applications:", error);
        return [];
    }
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
            return <Badge variant="secondary"><Clock className="mr-1.5 h-3.5 w-3.5" />In Review</Badge>;
        default:
            return <Badge variant="outline">{status}</Badge>;
    }
}

export default async function AdminDashboardPage() {
  const applications = await getApplications();

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-background">
        <div className="container mx-auto p-4 md:p-8">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <Users className="h-6 w-6" />
                Candidate Applications
              </CardTitle>
              <CardDescription>View and manage all applications for active roles.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                 {applications.length === 0 && <TableCaption>No applications found.</TableCaption>}
                <TableHeader>
                  <TableRow>
                    <TableHead>Candidate</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Date Applied</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {applications.map((app) => (
                    <TableRow key={app.id}>
                      <TableCell className="font-medium">{app.name}</TableCell>
                      <TableCell>{app.role}</TableCell>
                      <TableCell>{app.date}</TableCell>
                      <TableCell>{getStatusBadge(app.status)}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button aria-haspopup="true" size="icon" variant="ghost">
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Toggle menu</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem>View Application</DropdownMenuItem>
                            <DropdownMenuItem>Mark as Eligible</DropdownMenuItem>
                            <DropdownMenuItem>Mark as Ineligible</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
