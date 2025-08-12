
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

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
        message: "OTP must be at least 6 digits.",
    }),
});

interface LoginFormProps {
    userType: 'candidate' | 'admin';
}

export function LoginForm({ userType }: LoginFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");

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

  const onSendCode = (values: z.infer<typeof phoneSchema>) => {
    setIsLoading(true);
    // Simulate sending code
    setTimeout(() => {
        setIsLoading(false);
        setShowOtpInput(true);
        setPhoneNumber(values.phone);
        localStorage.setItem("userPhone", values.phone);
        toast({
            title: "Verification Code Sent (Simulated)",
            description: `Enter the phone number '${values.phone}' as the OTP to proceed.`,
        });
    }, 1000);
  }

  const onVerifyOtp = (values: z.infer<typeof otpSchema>) => {
    setIsLoading(true);
    
    setTimeout(() => {
        if (values.otp === phoneNumber) {
            setIsLoading(false);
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
        } else {
             setIsLoading(false);
             toast({
                title: "Login Failed",
                description: "The OTP you entered is incorrect.",
                variant: "destructive",
            });
        }
    }, 1000);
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
                                <Input 
                                    placeholder="Enter 6-digit OTP" 
                                    {...field}
                                    value={field.value}
                                    onChange={field.onChange}
                                />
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
        recaptchaVerifier: any;
    }
}
