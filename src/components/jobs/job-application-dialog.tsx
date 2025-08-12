"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";


type Question = {
  id: string;
  text: string;
  type: 'radio' | 'select';
  options: string[];
  required?: boolean;
}

interface JobApplicationDialogProps {
  questions: Question[];
}

export function JobApplicationDialog({ questions }: JobApplicationDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const handleSubmit = () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
        setIsLoading(false);
        setIsOpen(false);
        toast({
            title: "Application Submitted!",
            description: "Your application for the SRO role has been received.",
            variant: "default",
            className: "bg-accent text-accent-foreground border-accent"
        });
        // In a real app, you might want to update the applications list on the dashboard
        router.push("/dashboard");
    }, 1500);
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button size="lg">Proceed & Apply</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Apply for SRO Role</DialogTitle>
          <DialogDescription>
            Please answer the following questions to complete your application.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4 max-h-[60vh] overflow-y-auto pr-4">
          {questions.map((q) => (
            <div key={q.id} className="space-y-3">
              <Label className="font-semibold">
                {q.text}
                {q.required && <span className="text-destructive ml-1">*</span>}
              </Label>
              {q.type === 'radio' && (
                <RadioGroup>
                  {q.options.map(opt => (
                     <div key={opt} className="flex items-center space-x-2">
                        <RadioGroupItem value={opt} id={`${q.id}-${opt}`} />
                        <Label htmlFor={`${q.id}-${opt}`}>{opt}</Label>
                    </div>
                  ))}
                </RadioGroup>
              )}
              {q.type === 'select' && (
                  <Select>
                      <SelectTrigger>
                          <SelectValue placeholder={`Select ${q.text}`} />
                      </SelectTrigger>
                      <SelectContent>
                          {q.options.map(opt => (
                              <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                          ))}
                      </SelectContent>
                  </Select>
              )}
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Confirm & Submit Application
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
