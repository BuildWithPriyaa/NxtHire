import { Header } from "@/components/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Users, CheckCircle, XCircle, Clock } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Mock data for admin view
const applications = [
  { id: 'app-001', name: 'Samantha Williams', date: '2023-10-25', status: 'Eligible', role: 'School Resource Officer' },
  { id: 'app-002', name: 'Michael Brown', date: '2023-10-24', status: 'In-Review', role: 'School Resource Officer' },
  { id: 'app-003', name: 'Jessica Miller', date: '2023-10-24', status: 'Ineligible', role: 'School Resource Officer' },
  { id: 'app-004', name: 'David Smith', date: '2023-10-22', status: 'In-Review', role: 'School Resource Officer' },
];

const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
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

export default function AdminDashboardPage() {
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
