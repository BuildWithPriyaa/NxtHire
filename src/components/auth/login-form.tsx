
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from "firebase/auth";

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

const otpSchema = z.object({
    otp: z.string().min(6, "OTP must be 6 digits."),
});

interface LoginFormProps {
    userType: 'candidate' | 'admin';
    onStepChange: (step: 'phone' | 'otp') => void;
}

const ADMIN_PHONE_NUMBER = "8977026519";

// This is a global declaration to make it accessible for the reCAPTCHA verifier.
declare global {
    interface Window {
        recaptchaVerifier?: RecaptchaVerifier;
        confirmationResult?: ConfirmationResult;
    }
}

export function LoginForm({ userType, onStepChange }: LoginFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [showOtpForm, setShowOtpForm] = useState(false);

  const phoneForm = useForm<z.infer<typeof phoneSchema>>({
    resolver: zodResolver(phoneSchema),
    defaultValues: {
      phone: "",
    },
  });
  
  const otpForm = useForm<z.infer<typeof otpSchema>>({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      otp: "",
    },
  });

  const setupRecaptcha = () => {
    // Cleanup existing verifier
    if (window.recaptchaVerifier) {
      window.recaptchaVerifier.clear();
    }
    const recaptchaContainer = document.getElementById('recaptcha-container');
    if (recaptchaContainer) {
       window.recaptchaVerifier = new RecaptchaVerifier(auth, recaptchaContainer, {
          'size': 'invisible',
          'callback': (response: any) => {
              // reCAPTCHA solved, allow signInWithPhoneNumber.
          }
      });
    }
  }

  useEffect(() => {
    if (!showOtpForm) {
      setupRecaptcha();
    }
  }, [showOtpForm]);

  const seedAdmin = async () => {
    try {
        const adminDocRef = doc(db, "nxthire-admins", ADMIN_PHONE_NUMBER);
        const adminDoc = await getDoc(adminDocRef);
        if (!adminDoc.exists()) {
            await setDoc(adminDocRef, {
                createdAt: new Date(),
                role: "superadmin"
            });
        }
    } catch(e) {
        console.error("Could not seed admin user:", e);
    }
  }

  const onPhoneSubmit = async (values: z.infer<typeof phoneSchema>) => {
    setIsLoading(true);
    const appVerifier = window.recaptchaVerifier;
    if (!appVerifier) {
        toast({ title: "Error", description: "reCAPTCHA not initialized. Please try again.", variant: "destructive" });
        setIsLoading(false);
        return;
    }

    const phoneNumber = `+91${values.phone}`;

    try {
        const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
        window.confirmationResult = confirmationResult;
        setShowOtpForm(true);
        onStepChange('otp');
        toast({ title: "OTP Sent", description: "Please check your phone for the verification code." });
    } catch (error) {
        console.error("Error sending OTP: ", error);
        toast({ title: "Error", description: "Failed to send OTP. Please try again.", variant: "destructive" });
        // Reset reCAPTCHA on failure
        setupRecaptcha();
    } finally {
        setIsLoading(false);
    }
  }
  
  const onOtpSubmit = async (values: z.infer<typeof otpSchema>) => {
    setIsLoading(true);
    try {
        const result = await window.confirmationResult?.confirm(values.otp);
        if (result?.user) {
            const userPhone = result.user.phoneNumber!.slice(3); // Remove +91
            localStorage.setItem("userPhone", userPhone);

            if (userType === 'admin') {
                await seedAdmin();
                if (userPhone === ADMIN_PHONE_NUMBER) {
                    toast({
                        title: "Admin Login Successful",
                        description: "You have been successfully logged in.",
                        className: "bg-accent text-accent-foreground border-accent"
                    });
                    router.push("/admin/dashboard");
                } else {
                    toast({
                        title: "Access Denied",
                        description: "You are not authorized to access the admin panel.",
                        variant: "destructive",
                    });
                    localStorage.removeItem("userPhone");
                }
            } else {
                 // Candidate Login
                const userDocRef = doc(db, "nxthire-users", userPhone);
                const userDoc = await getDoc(userDocRef);
                
                toast({
                    title: "Login Successful",
                    description: "You have been successfully logged in.",
                    className: "bg-accent text-accent-foreground border-accent"
                });

                if (userDoc.exists()) {
                    router.push("/dashboard");
                } else {
                    router.push("/application");
                }
            }
        }
    } catch (error) {
         console.error("Error verifying OTP: ", error);
         toast({ title: "Error", description: "Invalid OTP. Please try again.", variant: "destructive" });
    } finally {
        setIsLoading(false);
    }
  }
  
  return (
    <div>
        {!showOtpForm ? (
            <>
                <div id="recaptcha-container"></div>
                <Form {...phoneForm} key="phone-form">
                    <form onSubmit={phoneForm.handleSubmit(onPhoneSubmit)} className="space-y-6">
                        <FormField
                        control={phoneForm.control}
                        name="phone"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Phone Number</FormLabel>
                                <div className="flex gap-2">
                                    <Button variant="outline" type="button" className="pointer-events-none text-muted-foreground" tabIndex={-1}>
                                        +91
                                    </Button>
                                    <FormControl>
                                        <Input placeholder="9876543210" {...field} autoComplete="tel"/>
                                    </FormControl>
                                </div>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                        <Button type="submit" className="w-full" disabled={isLoading}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isLoading ? "Sending OTP..." : "Get OTP"}
                        </Button>
                    </form>
                </Form>
            </>
        ) : (
             <Form {...otpForm} key="otp-form">
                <form onSubmit={otpForm.handleSubmit(onOtpSubmit)} className="space-y-6">
                    <FormField
                    control={otpForm.control}
                    name="otp"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Enter OTP</FormLabel>
                            <FormControl>
                                <Input placeholder="123456" {...field} autoComplete="off"/>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                    <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isLoading ? "Verifying..." : "Login / Sign Up"}
                    </Button>
                </form>
            </Form>
        )}
    </div>
  );
}
