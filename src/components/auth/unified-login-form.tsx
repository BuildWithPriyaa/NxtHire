
"use client";

import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LoginForm } from "./login-form";
import { Button } from "../ui/button";
import { ArrowLeft } from "lucide-react";
import { Skeleton } from "../ui/skeleton";

export function UnifiedLoginForm() {
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);


  const handleBack = () => {
    setStep('phone');
  }

  if (!isClient) {
    return <Skeleton className="h-[240px] w-full" />;
  }

  return (
    <Tabs defaultValue="candidate" className="w-full">
       <TabsList className="grid w-full grid-cols-2">
         <TabsTrigger value="candidate" disabled={step === 'otp'}>Candidate</TabsTrigger>
         <TabsTrigger value="admin" disabled={step === 'otp'}>Interviewer/Admin</TabsTrigger>
       </TabsList>
       {step === 'otp' && (
         <Button variant="ghost" size="sm" onClick={handleBack} className="mt-4">
           <ArrowLeft className="mr-2 h-4 w-4" /> Back
         </Button>
       )}
      <TabsContent value="candidate">
        <div className="pt-4">
            <LoginForm userType="candidate" onStepChange={setStep} />
        </div>
      </TabsContent>
      <TabsContent value="admin">
        <div className="pt-4">
            <LoginForm userType="admin" onStepChange={setStep} />
        </div>
      </TabsContent>
    </Tabs>
  );
}
