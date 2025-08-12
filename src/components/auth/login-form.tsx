
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { auth } from "@/lib/firebase";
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
    otp: z.string().min(6, {
        message: "OTP must be 6 digits.",
    }),
});

interface LoginFormProps {
    userType: 'candidate' | 'admin';
}

export function LoginForm({ userType }: LoginFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [showOtpInput, setShowOtpInput] = useState(false);

  // Add a container for the reCAPTCHA verifier
  useEffect(() => {
    const recaptchaContainer = document.createElement("div");
    recaptchaContainer.id = "recaptcha-container";
    document.body.appendChild(recaptchaContainer);

    window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
      'size': 'invisible',
      'callback': (response: any) => {
        // reCAPTCHA solved, allow signInWithPhoneNumber.
      }
    });

    return () => {
        document.body.removeChild(recaptchaContainer);
    }
  }, []);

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

  const onSendCode = async (values: z.infer<typeof phoneSchema>) => {
    setIsLoading(true);
    try {
        const phoneNumber = "+91" + values.phone;
        const appVerifier = window.recaptchaVerifier;
        const confirmation = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
        setConfirmationResult(confirmation);
        setShowOtpInput(true);
        toast({
            title: "Verification Code Sent",
            description: "Please check your phone for the OTP.",
        });
    } catch (error) {
        console.error("Error sending verification code:", error);
        toast({
            title: "Error",
            description: "Failed to send verification code. Please try again.",
            variant: "destructive",
        });
    } finally {
        setIsLoading(false);
    }
  }

  const onVerifyOtp = async (values: z.infer<typeof otpSchema>) => {
    if (!confirmationResult) return;
    setIsLoading(true);
    try {
        await confirmationResult.confirm(values.otp);
        localStorage.setItem("userPhone", phoneForm.getValues("phone"));
        toast({
            title: "Login Successful",
            description: "You have been successfully logged in.",
            variant: "default",
            className: "bg-accent text-accent-foreground border-accent"
        });

        if (userType === 'candidate') {
            router.push("/application");
        } else {
            router.push("/admin/dashboard");
        }
    } catch (error) {
        console.error("Error verifying OTP:", error);
        toast({
            title: "Error",
            description: "Invalid OTP. Please try again.",
            variant: "destructive",
        });
    } finally {
        setIsLoading(false);
    }
  }
  
  return (
    <div>
        {!showOtpInput ? (
            <Form {...phoneForm}>
                <form onSubmit={phoneForm.handleSubmit(onSendCode)} className="space-y-6">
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
                                    <Input placeholder="9876543210" {...field} />
                                </FormControl>
                            </div>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isLoading ? "Sending Code..." : "Send Verification Code"}
                    </Button>
                </form>
            </Form>
        ) : (
            <Form {...otpForm}>
                <form onSubmit={otpForm.handleSubmit(onVerifyOtp)} className="space-y-6">
                    <FormField
                        control={otpForm.control}
                        name="otp"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Verification Code</FormLabel>
                            <FormControl>
                                <Input placeholder="Enter 6-digit OTP" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    <Button type="submit" className="w-full" disabled={isLoading}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Verify OTP
                    </Button>
                    <Button variant="link" size="sm" className="w-full" onClick={() => setShowOtpInput(false)}>
                        Back to phone number
                    </Button>
                </form>
            </Form>
        )}
    </div>
  );
}

// Add a declaration for the window property
declare global {
    interface Window {
        recaptchaVerifier: RecaptchaVerifier;
    }
}
