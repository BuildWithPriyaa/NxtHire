
"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { db } from "@/lib/firebase";
import { doc, getDoc, updateDoc, Timestamp } from "firebase/firestore";

import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Edit, Loader2, Save, Calendar as CalendarIcon } from "lucide-react";
import Link from "next/link";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

const profileSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Invalid email address"),
  address: z.string().min(5, "Address is required"),
  dob: z.date({
    required_error: "A date of birth is required.",
  }),
  gender: z.string().min(1, "Please select a gender"),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [userPhone, setUserPhone] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: "",
      email: "",
      address: "",
      gender: "",
    },
  });

  const fetchUserData = useCallback(async (phone: string) => {
    setIsLoading(true);
    try {
      const userDocRef = doc(db, "nxthire-users", phone);
      const userDoc = await getDoc(userDocRef);
      if (userDoc.exists()) {
        const userData = userDoc.data();
        form.reset({
          fullName: userData.fullName,
          email: userData.email,
          address: userData.address,
          // Firestore timestamp needs to be converted to a Date object
          dob: userData.dob instanceof Timestamp ? userData.dob.toDate() : new Date(userData.dob),
          gender: userData.gender,
        });
      } else {
        toast({ title: "Error", description: "User profile not found.", variant: "destructive" });
        router.push('/dashboard');
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
      toast({ title: "Error", description: "Could not fetch your profile data.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  }, [form, router, toast]);

  useEffect(() => {
    if (isClient) {
      const phone = localStorage.getItem("userPhone");
      if (phone) {
        setUserPhone(phone);
        fetchUserData(phone);
      } else {
        router.push('/login');
      }
    }
  }, [fetchUserData, router, isClient]);


  const handleSaveChanges = async (data: ProfileFormData) => {
    if (!userPhone) return;
    setIsSaving(true);
    try {
      const userDocRef = doc(db, "nxthire-users", userPhone);
      await updateDoc(userDocRef, data);
      toast({
        title: "Success!",
        description: "Your profile has been updated.",
        variant: "default",
        className: "bg-accent text-accent-foreground border-accent"
      });
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({ title: "Error", description: "Could not save your changes.", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  if (!isClient || isLoading) {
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
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto max-w-4xl py-8">
          <Button asChild variant="outline" className="mb-4">
            <Link href="/dashboard"><ArrowLeft className="mr-2 h-4 w-4" />Back to Dashboard</Link>
          </Button>
          <Card className="shadow-lg">
            <form onSubmit={form.handleSubmit(handleSaveChanges)}>
                <CardHeader className="flex flex-row items-start justify-between">
                    <div>
                        <CardTitle className="text-2xl">Your Profile</CardTitle>
                        <CardDescription>View and edit your personal information.</CardDescription>
                    </div>
                     {!isEditing ? (
                        <Button type="button" variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                            <Edit className="mr-2 h-4 w-4" /> Edit Profile
                        </Button>
                    ) : (
                        <div className="flex gap-2">
                           <Button type="button" variant="ghost" size="sm" onClick={() => setIsEditing(false)}>
                                Cancel
                            </Button>
                           <Button type="submit" size="sm" disabled={isSaving}>
                                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Save className="mr-2 h-4 w-4" />}
                                Save Changes
                           </Button>
                        </div>
                    )}
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div className="space-y-2">
                            <Label htmlFor="fullName">Full Name</Label>
                            <Controller
                                name="fullName"
                                control={form.control}
                                render={({ field }) => <Input id="fullName" {...field} disabled={!isEditing || isSaving} />}
                            />
                             {form.formState.errors.fullName && <p className="text-sm font-medium text-destructive">{form.formState.errors.fullName.message}</p>}
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="email">Email Address</Label>
                             <Controller
                                name="email"
                                control={form.control}
                                render={({ field }) => <Input id="email" type="email" {...field} disabled={!isEditing || isSaving} />}
                            />
                             {form.formState.errors.email && <p className="text-sm font-medium text-destructive">{form.formState.errors.email.message}</p>}
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <Label htmlFor="address">Full Address</Label>
                             <Controller
                                name="address"
                                control={form.control}
                                render={({ field }) => <Input id="address" {...field} disabled={!isEditing || isSaving} />}
                            />
                             {form.formState.errors.address && <p className="text-sm font-medium text-destructive">{form.formState.errors.address.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="phone">Mobile Number</Label>
                            <Input id="phone" value={userPhone || ""} disabled />
                        </div>
                         <div className="space-y-2">
                           <Label>Date of Birth</Label>
                            <Controller
                                name="dob"
                                control={form.control}
                                render={({ field }) => (
                                   <Popover>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant={"outline"}
                                                className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}
                                                disabled={!isEditing || isSaving}
                                            >
                                                <CalendarIcon className="mr-2 h-4 w-4" />
                                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0">
                                            <Calendar
                                                mode="single"
                                                selected={field.value}
                                                onSelect={field.onChange}
                                                disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                                                initialFocus
                                            />
                                        </PopoverContent>
                                    </Popover>
                                )}
                            />
                             {form.formState.errors.dob && <p className="text-sm font-medium text-destructive">{form.formState.errors.dob.message}</p>}
                        </div>
                        <div className="space-y-2">
                             <Label>Gender</Label>
                             <Controller
                                name="gender"
                                control={form.control}
                                render={({ field }) => (
                                    <Select onValueChange={field.onChange} value={field.value} disabled={!isEditing || isSaving}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select your gender" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="male">Male</SelectItem>
                                            <SelectItem value="female">Female</SelectItem>
                                            <SelectItem value="other">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                              {form.formState.errors.gender && <p className="text-sm font-medium text-destructive">{form.formState.errors.gender.message}</p>}
                        </div>
                    </div>
                </CardContent>
            </form>
          </Card>
        </div>
      </main>
    </div>
  );
}
