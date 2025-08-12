
import { Header } from "@/components/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, User, Cake, Mail, Phone, Home, VenetianMask } from "lucide-react";
import Link from "next/link";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { notFound } from "next/navigation";
import { format } from 'date-fns';
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

type UserData = {
    [key: string]: any;
} | null;


const getUserDetails = async (userId: string): Promise<UserData> => {
    try {
        const userDocRef = doc(db, "nxthire-users", userId);
        const userDoc = await getDoc(userDocRef);

        if (!userDoc.exists()) {
            return null;
        }
        
        return userDoc.data();
    } catch (error) {
        console.error("Error fetching user details:", error);
        return null;
    }
}

const getInitials = (name: string) => {
    if (!name) return "";
    const names = name.split(' ');
    if (names.length > 1) {
        return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
}


export default async function AdminUserProfilePage({ params }: { params: { userId: string } }) {
    const user = await getUserDetails(params.userId);

    if (!user) {
        notFound();
    }

    return (
        <div className="flex min-h-screen flex-col bg-background">
            <Header />
            <main className="flex-1">
                <div className="container mx-auto max-w-3xl py-8">
                    <Button asChild variant="outline" className="mb-4">
                        <Link href="/admin/dashboard"><ArrowLeft className="mr-2 h-4 w-4" />Back to Dashboard</Link>
                    </Button>
                    <Card className="shadow-lg">
                        <CardHeader className="flex flex-row items-center gap-4 border-b p-4">
                            <Avatar className="h-16 w-16">
                                <AvatarFallback className="text-xl">{getInitials(user.fullName)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <CardTitle className="text-2xl">{user.fullName}</CardTitle>
                                <CardDescription>Candidate Profile</CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent className="p-6">
                           <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                               <li className="flex items-start gap-4">
                                   <User className="h-5 w-5 text-muted-foreground mt-1" />
                                   <div>
                                       <p className="text-sm text-muted-foreground">Full Name</p>
                                       <p className="font-medium">{user.fullName}</p>
                                   </div>
                               </li>
                               <li className="flex items-start gap-4">
                                   <Mail className="h-5 w-5 text-muted-foreground mt-1" />
                                   <div>
                                       <p className="text-sm text-muted-foreground">Email Address</p>
                                       <p className="font-medium">{user.email}</p>
                                   </div>
                               </li>
                               <li className="flex items-start gap-4">
                                   <Phone className="h-5 w-5 text-muted-foreground mt-1" />
                                   <div>
                                       <p className="text-sm text-muted-foreground">Phone Number</p>
                                       <p className="font-medium">{user.phone}</p>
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
                                       <p className="font-medium capitalize">{user.gender}</p>
                                   </div>
                               </li>
                               <li className="flex items-start gap-4 md:col-span-2">
                                   <Home className="h-5 w-5 text-muted-foreground mt-1" />
                                   <div>
                                       <p className="text-sm text-muted-foreground">Address</p>
                                       <p className="font-medium">{user.address}</p>
                                   </div>
                               </li>
                           </ul>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
}
