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
  jobTitle: string;
}

type FormData = {
  [key: string]: string;
}

type FormErrors = {
  [key: string]: string | null;
}

export function JobApplicationDialog({ questions, jobTitle }: JobApplicationDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<FormData>({});
  const [errors, setErrors] = useState<FormErrors>({});
  const { toast } = useToast();
  const router = useRouter();

  const validate = () => {
    const newErrors: FormErrors = {};
    questions.forEach(q => {
      if (q.required && !formData[q.id]) {
        newErrors[q.id] = "Required";
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  const handleBlur = (fieldId: string) => {
    if (!formData[fieldId]) {
      setErrors(prev => ({...prev, [fieldId]: 'Required'}));
    } else {
      setErrors(prev => ({...prev, [fieldId]: null}));
    }
  }

  const handleValueChange = (fieldId: string, value: string) => {
    setFormData(prev => ({...prev, [fieldId]: value}));
    if (value) {
        setErrors(prev => ({...prev, [fieldId]: null}));
    }
  }


  const handleSubmit = () => {
    if (!validate()) {
      return;
    }

    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
        setIsLoading(false);
        setIsOpen(false);
        
        const newApplication = {
            id: `app-${Date.now()}`,
            role: jobTitle,
            date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric'}),
            status: 'In-Review'
        };

        const existingApplications = JSON.parse(localStorage.getItem("myApplications") || "[]");
        localStorage.setItem("myApplications", JSON.stringify([...existingApplications, newApplication]));

        setFormData({});
        setErrors({});

        toast({
            title: "Application Submitted!",
            description: "Your application for the SRO role has been received.",
            variant: "default",
            className: "bg-accent text-accent-foreground border-accent"
        });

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
          <DialogTitle>Apply for {jobTitle}</DialogTitle>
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
                <RadioGroup 
                    onValueChange={(value) => handleValueChange(q.id, value)}
                    value={formData[q.id]}
                >
                  {q.options.map(opt => (
                     <div key={opt} className="flex items-center space-x-2">
                        <RadioGroupItem value={opt} id={`${q.id}-${opt}`} />
                        <Label htmlFor={`${q.id}-${opt}`}>{opt}</Label>
                    </div>
                  ))}
                </RadioGroup>
              )}
              {q.type === 'select' && (
                  <Select
                    onValueChange={(value) => handleValueChange(q.id, value)}
                    value={formData[q.id]}
                  >
                      <SelectTrigger onBlur={() => handleBlur(q.id)}>
                          <SelectValue placeholder={`Select ${q.text}`} />
                      </SelectTrigger>
                      <SelectContent>
                          {q.options.map(opt => (
                              <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                          ))}
                      </SelectContent>
                  </Select>
              )}
              {errors[q.id] && <p className="text-sm font-medium text-destructive">{errors[q.id]}</p>}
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
