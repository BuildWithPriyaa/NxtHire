
"use client";

import { Header } from "@/components/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Users, CheckCircle, XCircle, Clock, Pencil, ChevronsRight, Loader2, FileText, UserCheck, UserX, History, Search } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { collection, getDocs, doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";


type Application = {
    id: string;
    userId: string;
    name: string;
    date: string;
    status: string;
    role: string;
    applicationStep: number;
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

const statusOptions = ["All", "Applied", "On Process", "In-Review", "Eligible", "Ineligible"];

export default function AdminDashboardPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showIneligibleDialog, setShowIneligibleDialog] = useState(false);
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const fetchApplications = useCallback(async () => {
    setIsLoading(true);
     try {
        const applicationsCol = collection(db, "nxthire-applications");
        const applicationSnapshot = await getDocs(applicationsCol);
        const applicationsList = applicationSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() as any }));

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
                    userId: app.userId,
                    name: userName,
                    date: app.date || 'N/A',
                    status: app.status || 'N/A',
                    role: app.role || 'N/A',
                    applicationStep: app.applicationStep || 0
                };
            })
        );
        setApplications(enrichedApplications.sort((a,b) => b.applicationStep - a.applicationStep));
    } catch (error) {
        console.error("Error fetching applications:", error);
    } finally {
        setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const stats = useMemo(() => {
    return {
        total: applications.length,
        eligible: applications.filter(app => app.status.toLowerCase() === 'eligible').length,
        ineligible: applications.filter(app => app.status.toLowerCase() === 'ineligible').length,
        onProcess: applications.filter(app => ['on process', 'applied', 'in-review'].includes(app.status.toLowerCase())).length,
    }
  }, [applications]);

  const filteredApplications = useMemo(() => {
    return applications
      .filter(app => {
        // Status filter
        if (statusFilter !== 'All' && app.status.toLowerCase() !== statusFilter.toLowerCase()) {
          return false;
        }
        // Search term filter
        if (searchTerm) {
          const lowerCaseSearchTerm = searchTerm.toLowerCase();
          return (
            app.name.toLowerCase().includes(lowerCaseSearchTerm) ||
            app.userId.includes(lowerCaseSearchTerm)
          );
        }
        return true;
      });
  }, [applications, searchTerm, statusFilter]);

  const updateApplicationStatus = async (appId: string, newStatus: string, reason?: string) => {
    try {
        const appDocRef = doc(db, "nxthire-applications", appId);
        const updateData: {status: string; rejectionReason?: string} = { status: newStatus };
        if (reason) {
            updateData.rejectionReason = reason;
        }
        await updateDoc(appDocRef, updateData);
        toast({ title: "Success", description: `Application status updated to ${newStatus}.`, className: "bg-accent text-accent-foreground" });
        fetchApplications(); // Re-fetch to update the UI
    } catch (error) {
        console.error("Error updating status: ", error);
        toast({ title: "Error", description: "Could not update status.", variant: "destructive" });
    }
  };

  const handleOpenIneligibleDialog = (appId: string) => {
    setSelectedAppId(appId);
    setRejectionReason("");
    setShowIneligibleDialog(true);
  }

  const handleConfirmIneligible = () => {
    if (selectedAppId && rejectionReason) {
        updateApplicationStatus(selectedAppId, 'Ineligible', rejectionReason);
        setShowIneligibleDialog(false);
        setSelectedAppId(null);
        setRejectionReason("");
    } else {
        toast({title: "Error", description: "Rejection reason cannot be empty.", variant: "destructive"});
    }
  }


  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-background">
        <div className="container mx-auto p-4 md:p-8">
            <h1 className="mb-6 text-3xl font-bold tracking-tight">Admin Dashboard</h1>

            <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card className="shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <div>
                            <CardDescription>Total Applications</CardDescription>
                            <CardTitle className="text-3xl font-bold">
                                {isLoading ? <Loader2 className="h-7 w-7 animate-spin"/> : stats.total}
                            </CardTitle>
                        </div>
                        <Users className="h-8 w-8 text-muted-foreground" />
                    </CardHeader>
                </Card>
                <Card className="shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                         <div>
                            <CardDescription>Eligible</CardDescription>
                            <CardTitle className="text-3xl font-bold">
                                {isLoading ? <Loader2 className="h-7 w-7 animate-spin"/> : stats.eligible}
                            </CardTitle>
                        </div>
                        <UserCheck className="h-8 w-8 text-accent" />
                    </CardHeader>
                </Card>
                 <Card className="shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <div>
                            <CardDescription>Ineligible</CardDescription>
                            <CardTitle className="text-3xl font-bold">
                                {isLoading ? <Loader2 className="h-7 w-7 animate-spin"/> : stats.ineligible}
                            </CardTitle>
                        </div>
                        <UserX className="h-8 w-8 text-destructive" />
                    </CardHeader>
                </Card>
                <Card className="shadow-sm">
                   <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <div>
                            <CardDescription>On Process</CardDescription>
                            <CardTitle className="text-3xl font-bold">
                               {isLoading ? <Loader2 className="h-7 w-7 animate-spin"/> : stats.onProcess}
                            </CardTitle>
                        </div>
                        <History className="h-8 w-8 text-yellow-500" />
                    </CardHeader>
                </Card>
            </div>

          <Card className="shadow-lg">
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-2xl">
                    <FileText className="h-6 w-6" />
                    Candidate Applications
                  </CardTitle>
                  <CardDescription>View and manage all applications for active roles.</CardDescription>
                </div>
                <div className="mt-4 flex flex-col gap-2 md:mt-0 md:flex-row md:items-center">
                   <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                          type="search"
                          placeholder="Search by name or number..."
                          className="w-full rounded-lg bg-background pl-8 md:w-[200px] lg:w-[320px]"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                      />
                   </div>
                   <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-full md:w-[180px]">
                          <SelectValue placeholder="Filter by status" />
                      </SelectTrigger>
                      <SelectContent>
                          {statusOptions.map(opt => (
                              <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                          ))}
                      </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                 {isLoading && <TableCaption>Loading applications...</TableCaption>}
                 {!isLoading && filteredApplications.length === 0 && <TableCaption>No applications found.</TableCaption>}
                <TableHeader>
                  <TableRow>
                    <TableHead>Candidate</TableHead>
                    <TableHead>Contact Number</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Date Applied</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                        <TableCell colSpan={6} className="text-center">
                            <div className="flex justify-center items-center p-8">
                                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                            </div>
                        </TableCell>
                    </TableRow>
                  ) : (
                    filteredApplications.map((app) => {
                      const isReadyForReview = app.applicationStep >= 4;
                      return (
                        <TableRow key={app.id}>
                        <TableCell className="font-medium">{app.name}</TableCell>
                        <TableCell>{app.userId}</TableCell>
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
                                <DropdownMenuItem asChild>
                                    <Link href={`/admin/application/${app.id}`}>
                                        <FileText className="mr-2 h-4 w-4" />
                                        View Application
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                  onClick={() => updateApplicationStatus(app.id, 'Eligible')}
                                  disabled={!isReadyForReview || app.status.toLowerCase() === 'eligible'}
                                >
                                    <CheckCircle className="mr-2 h-4 w-4" />
                                    Mark as Eligible
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => handleOpenIneligibleDialog(app.id)}
                                  disabled={!isReadyForReview || app.status.toLowerCase() === 'ineligible'}
                                >
                                    <XCircle className="mr-2 h-4 w-4" />
                                    Mark as Ineligible
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                            </DropdownMenu>
                        </TableCell>
                        </TableRow>
                    )})
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>
      <AlertDialog open={showIneligibleDialog} onOpenChange={setShowIneligibleDialog}>
          <AlertDialogContent>
              <AlertDialogHeader>
                  <AlertDialogTitle>Reject Candidate Application?</AlertDialogTitle>
                  <AlertDialogDescription>
                      Are you sure you want to reject this candidate? Please provide a reason. This comment will be visible to the candidate.
                  </AlertDialogDescription>
              </AlertDialogHeader>
              <Textarea
                  placeholder="Type your reason here..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="min-h-[100px]"
              />
              <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleConfirmIneligible} disabled={!rejectionReason}>
                      Yes, Reject Candidate
                  </AlertDialogAction>
              </AlertDialogFooter>
          </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
