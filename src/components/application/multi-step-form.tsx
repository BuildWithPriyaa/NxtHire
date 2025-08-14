
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { format } from "date-fns";
import { CalendarIcon, Loader2 } from "lucide-react";
import { setDoc, doc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";


const formSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Invalid email address"),
  address: z.string().min(5, "Address is required"),
  phone: z.string(),
  dob: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "A valid date of birth is required.",
  }),
  gender: z.string().min(1, "Please select a gender"),
  higherEducation: z.string().min(1, "Please select your qualification"),
});


type FormData = z.infer<typeof formSchema>;

export function MultiStepForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [userPhone, setUserPhone] = useState("");

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      email: "",
      address: "",
      phone: userPhone,
      dob: "",
      gender: "",
      higherEducation: "",
    },
  });
  
  useEffect(() => {
    const phone = localStorage.getItem("userPhone");
    if (phone) {
        setUserPhone(phone);
        form.setValue("phone", phone);
    }
  }, [form]);

  const onSubmit = async (values: FormData) => {
    setIsLoading(true);
    try {
        await setDoc(doc(db, "nxthire-users", values.phone), {
            fullName: values.fullName,
            email: values.email,
            address: values.address,
            phone: values.phone,
            dob: Timestamp.fromDate(new Date(values.dob)),
            gender: values.gender,
            higherEducation: values.higherEducation,
        });
        toast({
            title: "Success!",
            description: "Your details have been saved.",
            variant: "default",
            className: "bg-accent text-accent-foreground border-accent"
        });
        router.push("/dashboard");
    } catch (e) {
        console.error("Error adding document: ", e);
        toast({
            title: "Error!",
            description: "Could not save your details. Please try again.",
            variant: "destructive",
        });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl">Candidate Details</CardTitle>
        <CardDescription>
          Please fill in your basic information.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField control={form.control} name="fullName" render={({ field }) => (
                <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl><Input placeholder="John Doe" {...field} /></FormControl>
                    <FormMessage />
                </FormItem>
                )} />
                <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl><Input placeholder="john.doe@example.com" {...field} /></FormControl>
                    <FormMessage />
                </FormItem>
                )} />
                <FormField control={form.control} name="address" render={({ field }) => (
                <FormItem className="md:col-span-2">
                    <FormLabel>Full Address</FormLabel>
                    <FormControl><Input placeholder="123 Main St, Anytown, USA" {...field} /></FormControl>
                    <FormMessage />
                </FormItem>
                )} />
                <FormField control={form.control} name="phone" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Mobile Number</FormLabel>
                         <div className="flex items-center gap-2">
                            <Button variant="outline" type="button" className="pointer-events-none text-muted-foreground" tabIndex={-1}>
                                +91
                            </Button>
                            <FormControl><Input {...field} disabled /></FormControl>
                        </div>
                        <FormMessage />
                    </FormItem>
                )} />
                 <FormField
                    control={form.control}
                    name="dob"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Date of birth</FormLabel>
                            <FormControl>
                                <Input type="date" {...field} className="w-full" max={new Date().toISOString().split("T")[0]} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                <FormField
                    control={form.control}
                    name="gender"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Gender</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Select your gender" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="female">Female</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="higherEducation"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Higher Education Qualification</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Select your qualification" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="mba">MBA</SelectItem>
                                <SelectItem value="btech-bsc">B.Tech/BSc</SelectItem>
                                <SelectItem value="mtech">M.Tech</SelectItem>
                                <SelectItem value="ba-bcom">BA/B.Com</SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            </div>

            <CardFooter className="flex justify-end p-0 pt-6">
                <Button type="submit" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Proceed
                </Button>
            </CardFooter>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
