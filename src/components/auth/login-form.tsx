
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { doc, getDoc } from "firebase/firestore";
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
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const phoneSchema = z.object({
  phone: z.string().min(10, {
    message: "Phone number must be at least 10 digits.",
  }),
});

interface LoginFormProps {
    userType: 'candidate' | 'admin';
}

export function LoginForm({ userType }: LoginFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof phoneSchema>>({
    resolver: zodResolver(phoneSchema),
    defaultValues: {
      phone: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof phoneSchema>) => {
    setIsLoading(true);
    
    // Simulate logging in
    localStorage.setItem("userPhone", values.phone);
    toast({
        title: "Login Successful",
        description: "You have been successfully logged in.",
        variant: "default",
        className: "bg-accent text-accent-foreground border-accent"
    });

    if (userType === 'admin') {
        router.push("/admin/dashboard");
        setIsLoading(false);
        return;
    }

    try {
        const userDocRef = doc(db, "nxthire-users", values.phone);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
            router.push("/dashboard");
        } else {
            router.push("/application");
        }
    } catch (error) {
        console.error("Error checking user existence: ", error);
        toast({
            title: "Error",
            description: "Could not verify user status. Please try again.",
            variant: "destructive",
        });
        // Default to application form on error
        router.push("/application");
    } finally {
        setIsLoading(false);
    }
  }
  
  return (
    <div>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                        <div className="flex gap-2">
                            <Button variant="outline" type="button" className="pointer-events-none text-muted-foreground" tabIndex={-1}>
                                +91
                            </Button>
                            <FormControl>
                                <Input placeholder="9876543210" {...field} />
                            </FormControl>
                        </div>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLoading ? "Logging in..." : "Login / Sign Up"}
                </Button>
            </form>
        </Form>
    </div>
  );
}
