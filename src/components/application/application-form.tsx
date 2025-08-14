
"use client";

import { useState, useEffect, ChangeEvent, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle, Circle, Loader2, UploadCloud, XCircle, RefreshCw, AlertTriangle, Lightbulb, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Input } from "../ui/input";
import { db, storage } from "@/lib/firebase";
import { collection, addDoc, query, where, getDocs, updateDoc, doc, onSnapshot, serverTimestamp, writeBatch } from "firebase/firestore";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { Progress } from "../ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import Link from "next/link";

type Question = {
  id: string;
  text: string;
  type: 'radio' | 'select';
  options: string[];
  required?: boolean;
}

interface ApplicationFormProps {
  job: {
    id: string;
    title: string;
    questions: Question[];
  };
}

const steps = [
  { id: 1, name: "Basic Details" },
  { id: 2, name: "SRO Webinar" },
  { id: 3, name: "Alignment & Consent" },
  { id: 4, name: "Video Assignment" },
  { id: 5, name: "Schedule Round 1" },
];

const WEBINAR_VIDEO_ID = "zhZnH1UPk2s";
const VIDEO_ENABLE_DELAY = 10000; // 10 seconds for demonstration
const PITCH_DOC_URL = "https://docs.google.com/document/d/1EKUtuVDVoCevOaqbUbt04h7UOY_kTInYTQzo-af_bnw/edit?usp=sharing";
const PITCH_READ_DELAY = 5000; // 5 seconds for demonstration

const quizQuestions = [
    { id: 'q1', text: 'What is the primary goal of a Student Relationship Officer (SRO) at NxtWave?', options: ["To sell NxtWave's courses to new students.", "To provide technical support for the learning platform.", "To build strong relationships with colleges and ensure student success in the program.", "To manage the company's social media accounts."], answer: "To build strong relationships with colleges and ensure student success in the program." },
    { id: 'q2', text: 'According to the webinar, what is the first step an SRO must take after being assigned to a college?', options: ["Immediately start conducting student orientation sessions.", "Build a strong rapport with the college's Training and Placement Officer (TPO).", "Distribute marketing materials to all students.", "Set up a help desk in the college canteen."], answer: "Build a strong rapport with the college's Training and Placement Officer (TPO)." },
    { id: 'q3', text: "The webinar emphasizes that an SRO's main responsibility regarding student learning is to:", options: ["Teach the coding classes themselves.", "Ensure students are consistently using the platform and completing their modules.", "Grade student assignments and projects.", "Develop new curriculum content for the courses."], answer: "Ensure students are consistently using the platform and completing their modules." },
    { id: 'q4', text: 'What is the "Nxtwave Student Ambassador Program" mentioned in the transcript?', options: ["A scholarship for the top-performing students.", "A program to identify and empower motivated students to lead and support their peers.", "A competition to create the best marketing campaign for NxtWave.", "A direct internship program at N-Core."], answer: "A program to identify and empower motivated students to lead and support their peers." },
    { id: 'q5', text: 'How should an SRO handle a student who is consistently not engaging with the learning platform?', options: ["Ignore the student as it's their own responsibility.", "Report the student to the college principal immediately.", "Proactively reach out to the student to understand their challenges and motivate them.", "Remove the student from the program."], answer: "Proactively reach out to the student to understand their challenges and motivate them." },
    { id: 'q6', text: 'What is the key purpose of conducting orientation sessions for new students?', options: ["To collect tuition fees.", "To explain the NxtWave platform, the support system, and set clear expectations.", "To conduct a technical pre-assessment test.", "To sign them up for advanced, paid courses."], answer: "To explain the NxtWave platform, the support system, and set clear expectations." },
    { id: 'q7', text: 'The webinar states that building a relationship with the TPO is crucial because:', options: ["The TPO signs the SRO's monthly paycheck.", "The TPO is the main point of contact for all college-related activities and approvals.", "The TPO provides the SRO with a list of students to call for sales.", "The TPO is responsible for the SRO's performance review."], answer: "The TPO is the main point of contact for all college-related activities and approvals." },
    { id: 'q8', text: "What metric is mentioned as a key indicator of an SRO's performance?", options: ["The number of new colleges signed up.", "The overall student engagement and placement rate from their assigned college.", "The amount of positive social media mentions.", "The number of hours spent inside the college campus."], answer: "The overall student engagement and placement rate from their assigned college." },
    { id: 'q9', text: 'What kind of support does the Central Team provide to the SROs?', options: ["They handle all direct communication with students.", "They provide marketing materials, resolve platform issues, and offer guidance.", "They visit the colleges on behalf of the SRO.", "They are responsible for finding new colleges for the SRO to manage."], answer: "They provide marketing materials, resolve platform issues, and offer guidance." },
    { id: 'q10', text: 'The overall message of the webinar suggests that the SRO role is primarily about:', options: ["Sales and marketing.", "Administration and data entry.", "Relationship management, mentorship, and operational execution.", "Event management and logistics."], answer: "Relationship management, mentorship, and operational execution." },
];

const jobDetails = {
    id: "sro-1",
    title: "Student Relationship Officer (SRO)",
    questions: [
        { id: "nativeLanguage", text: "Native Language", type: "select", options: ["Telugu", "Tamil", "Hindi", "Malayalam", "Gujarati", "Bengali", "Kannada", "Marathi", "Odia", "Punjabi", "Other"], required: true },
        { id: "languageProficiency", text: "Rate Your Language Proficiency", type: "select", options: ["Excellent", "Good", "Average", "Poor"], required: true },
        { id: "maritalStatus", text: "Marital Status", type: "select", options: ["Married", "Single"], required: true },
        { id: "hasLaptop", text: "Do You Have Laptop", type: "select", options: ["Yes", "No"], required: true },
        { id: "hasTwoWheeler", text: "Do you have a two wheeler?", type: "select", options: ["Yes", "No"], required: true },
        { id: "isTravelOk", text: "You’ll travel to 12th-grade schools, meet principals, and take sessions for students. Are you okay with that?", type: "select", options: ["Yes", "No"], required: true },
        { id: "joiningTime", text: "How Soon Can You Join Us", type: "select", options: ["Immediate", "15 Days", "30 Days", "More Than a Month"], required: true },
        { id: "fresherOrExperienced", text: "Are you a fresher or experienced?", type: "radio", options: ["Fresher", "Experienced"], required: true },
        { id: "yearsOfExperience", text: "How many years of experience do you have?", type: "select", options: ["0", "1", "1-2", "2-3", "3-4", "4-5", "5+"], required: true },
        { id: "edTechExperience", text: "Years of Experience in Ed-tech Industry", type: "select", options: ["0", "1", "1-2", "2-3", "3-4", "4-5", "5+"], required: true },
        { id: "currentCTC", text: "Current CTC", type: "select", options: ["1-3 LPA", "3-5 LPA", "6-7 LPA", "7+ LPA"], required: true },
        { id: "previousResponsibility", text: "Main Responsibility in Previous Organization", type: "select", options: ["Sales", "Marketing", "Teaching", "Counselling", "Operations"], required: true },
    ]
};

const experienceQuestionIds = ["yearsOfExperience", "edTechExperience", "currentCTC", "previousResponsibility"];


function createFormSchema(questions: Question[]) {
  const schemaObject = questions.reduce((acc, q) => {
      let schema: z.ZodType<any, any> = z.string();

      // Only non-experience questions are marked as required initially
      if (q.required && !experienceQuestionIds.includes(q.id)) {
        schema = schema.min(1, `${q.text} is required.`);
      } else {
        schema = schema.optional();
      }
      
      acc[q.id] = schema;
      return acc;
    }, {} as Record<string, z.ZodType<any, any>>);
    
    return z.object(schemaObject).superRefine((data, ctx) => {
        if (data.fresherOrExperienced === 'Experienced') {
            for (const id of experienceQuestionIds) {
                if (!data[id]) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        path: [id],
                        message: `Required`,
                    });
                }
            }
        }
    });
}

const formSchema = createFormSchema(jobDetails.questions);
type FormData = z.infer<typeof formSchema>;


export function ApplicationForm({ job }: ApplicationFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [applicationId, setApplicationId] = useState<string | null>(null);
  const [applicationData, setApplicationData] = useState<Record<string, any> | null>(null);
  
  // State for Step 2
  const [webinarSubStep, setWebinarSubStep] = useState(0); // 0 for video, 1 for quiz
  const [isWatchPeriodOver, setIsWatchPeriodOver] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizResult, setQuizResult] = useState<{score: number; total: number} | null>(null);
  const [quizAttempted, setQuizAttempted] = useState(false);

  // State for Step 3
  const [isConsentChecked, setIsConsentChecked] = useState(false);
  const [fieldWorkAnswer, setFieldWorkAnswer] = useState<string | null>(null);
  const [weekendsAnswer, setWeekendsAnswer] = useState<string | null>(null);
  
  // State for Step 4
  const [videoSubStep, setVideoSubStep] = useState(0); // 0 for pitch, 1 for upload
  const [isPitchPeriodOver, setIsPitchPeriodOver] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);


  const { control, handleSubmit, trigger, watch, formState: { errors }, setValue, reset } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: job.questions.reduce((acc, q) => ({...acc, [q.id]: ''}), {}),
    mode: "onChange"
  });

  const isExperienced = watch("fresherOrExperienced") === "Experienced";
  const applicationStatus = applicationData?.status || "";
  const rejectionReason = applicationData?.rejectionReason || "";
  const isApplicationIneligible = applicationStatus.toLowerCase() === 'ineligible';


  const fetchApplicationProgress = useCallback(async () => {
    const userPhone = localStorage.getItem("userPhone");
    if (!userPhone) {
      router.push('/login');
      return;
    }
    setIsLoading(true);
    try {
      const q = query(collection(db, "nxthire-applications"), where("userId", "==", userPhone), where("roleId", "==", job.id));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const appDoc = querySnapshot.docs[0];
        const appData = appDoc.data();
        setApplicationId(appDoc.id);
        setApplicationData(appData);

        if (appData.applicationStep) {
          setCurrentStep(appData.applicationStep);
          if (appData.applicationStep === 3 && appData.applicationSubStep) {
             const subStep = parseFloat(appData.applicationSubStep);
             if(subStep === 4.2) setVideoSubStep(1);
          }
        }
        if (appData.videoUrl) {
          setVideoUrl(appData.videoUrl);
        }
        if (appData.consent) {
          setIsConsentChecked(appData.consent);
        }
         if (appData.fieldWork) {
          setFieldWorkAnswer(appData.fieldWork);
        }
         if (appData.weekends) {
          setWeekendsAnswer(appData.weekends);
        }
        if (appData.quizScore !== undefined) {
            setQuizResult({ score: appData.quizScore, total: quizQuestions.length });
            setQuizAttempted(true);
            if(appData.applicationStep === 1){ // if they are on step 2 (index 1) but have a quiz score
                 setWebinarSubStep(1); // move them to the quiz
            }
        }


        // Pre-fill form with saved data
        job.questions.forEach(q => {
            if(appData[q.id]) {
                setValue(q.id as any, appData[q.id]);
            }
        })

      }
    } catch (error) {
      console.error("Error fetching application progress:", error);
      toast({ title: "Error", description: "Could not load your application progress.", variant: "destructive" });
    } finally {
        setIsLoading(false);
    }
  }, [job.id, job.questions, router, toast, setValue]);

  useEffect(() => {
    fetchApplicationProgress();
  }, [fetchApplicationProgress]);

  // Real-time listener for status changes
  useEffect(() => {
    if (!applicationId) return;

    const unsub = onSnapshot(doc(db, "nxthire-applications", applicationId), (doc) => {
        const data = doc.data();
        if (data) {
            setApplicationData(data);
             // Sync server-side step changes with local state
            if (data.applicationStep && data.applicationStep !== currentStep) {
                setCurrentStep(data.applicationStep);
            }
        }
    });

    return () => unsub();
  }, [applicationId, currentStep]);
    
  useEffect(() => {
    if (currentStep === 1 && webinarSubStep === 0) {
      setIsWatchPeriodOver(false);
      const timer = setTimeout(() => {
        setIsWatchPeriodOver(true);
      }, VIDEO_ENABLE_DELAY);
      return () => clearTimeout(timer);
    }
  }, [currentStep, webinarSubStep]);
  
  useEffect(() => {
    if (currentStep === 3 && videoSubStep === 0) {
      setIsPitchPeriodOver(false);
      const timer = setTimeout(() => {
        setIsPitchPeriodOver(true);
      }, PITCH_READ_DELAY);
      return () => clearTimeout(timer);
    }
  }, [currentStep, videoSubStep]);

  const handleVideoFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
       if (file.size > 50 * 1024 * 1024) { // 50MB limit
        toast({
          title: "File Too Large",
          description: "Please upload a video smaller than 50MB.",
          variant: "destructive",
        });
        setVideoFile(null);
      } else {
        setVideoFile(file);
        setVideoUrl(null);
      }
    } else {
      setVideoFile(null);
    }
  }

  const handleVideoUpload = async () => {
    const userPhone = localStorage.getItem("userPhone");
    if (!videoFile || !userPhone) {
        toast({ title: "Error", description: "No file selected or user not found.", variant: "destructive" });
        return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    
    const storageRef = ref(storage, `videos/${userPhone}_${job.id}_${new Date().getTime()}`);
    const uploadTask = uploadBytesResumable(storageRef, videoFile);

    uploadTask.on('state_changed',
        (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setUploadProgress(progress);
        },
        (error) => {
            console.error("Error uploading video: ", error);
            toast({ title: "Upload Failed", description: "Could not upload your video. Please try again.", variant: "destructive" });
            setIsUploading(false);
        },
        async () => {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            await saveApplicationProgress('On Process', 3, { videoUrl: downloadURL, applicationSubStep: '4.2' });
            setVideoUrl(downloadURL);
            setVideoFile(null);
            setIsUploading(false);
            toast({ title: "Success", description: "Video uploaded successfully!", variant: "default", className: "bg-accent text-accent-foreground" });
        }
    );
  }

  const saveApplicationProgress = useCallback(async (status: string, step: number, data?: Record<string, any>, shouldToast = true) => {
    const userPhone = localStorage.getItem("userPhone");
    if (!userPhone) {
        if (shouldToast) toast({ title: "Error", description: "You must be logged in to apply.", variant: "destructive"});
        router.push('/login');
        return;
    }
    
    const dataToSave = { ...data };

    const newApplicationData = {
      userId: userPhone,
      roleId: job.id,
      role: job.title,
      date: applicationData?.date || new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      updatedAt: serverTimestamp(),
      status: status,
      applicationStep: step,
      ...dataToSave,
    };

    try {
        if (applicationId) {
            const docRef = doc(db, "nxthire-applications", applicationId);
            await updateDoc(docRef, { ...applicationData, ...newApplicationData });
        } else {
            const docRef = await addDoc(collection(db, "nxthire-applications"), newApplicationData);
            setApplicationId(docRef.id);
        }
        setApplicationData(prev => ({...prev, ...newApplicationData}));
    } catch (error) {
        console.error("Error saving application progress: ", error);
        if (shouldToast) toast({ title: "Error", description: "Could not save your progress.", variant: "destructive" });
        throw error; // Re-throw to be caught by caller
    }
  }, [job.id, job.title, router, toast, applicationId, applicationData]);

  const handleReapply = async () => {
    if (!applicationId) return;
    
    setIsSubmitting(true);
    let fieldsToReset: Record<string, any> = { status: 'On Process', rejectionReason: null };

    if (currentStep === 0) {
        // Reset specific fields for Step 1
        const fields = ['hasLaptop', 'hasTwoWheeler', 'languageProficiency'];
        fields.forEach(f => {
            fieldsToReset[f] = "";
            setValue(f as any, "");
        });
    } else if (currentStep === 2) {
        // Reset specific fields for Step 3
        fieldsToReset = { ...fieldsToReset, fieldWork: null, weekends: null, consent: false };
        setFieldWorkAnswer(null);
        setWeekendsAnswer(null);
        setIsConsentChecked(false);
    }
    
    try {
        const appDocRef = doc(db, "nxthire-applications", applicationId);
        const batch = writeBatch(db);
        batch.update(appDocRef, fieldsToReset);
        await batch.commit();

        // Manually update local state as onSnapshot might be slow
        setApplicationData(prev => ({...prev, ...fieldsToReset}));
        
        toast({
            title: "You can now re-apply",
            description: "Please correct your information and submit again.",
            className: "bg-accent text-accent-foreground"
        });
    } catch (error) {
        console.error("Error during re-application:", error);
        toast({ title: "Error", description: "Could not process re-application. Please try again.", variant: "destructive"});
    } finally {
        setIsSubmitting(false);
    }
  }

  const handleQuizAnswer = (questionId: string, answer: string) => {
    setQuizAnswers(prev => ({...prev, [questionId]: answer}));
  }

  const handleSubmitQuiz = () => {
    let score = 0;
    quizQuestions.forEach(q => {
        if(quizAnswers[q.id] === q.answer){
            score++;
        }
    });
    setQuizResult({score, total: quizQuestions.length});
    setQuizAttempted(true);
    saveApplicationProgress('On Process', 1, { quizScore: score }, false); // Save score
  }
  
  const handleRetakeQuiz = () => {
      setQuizAnswers({});
      setQuizResult(null);
      setQuizAttempted(false);
      setWebinarSubStep(0); // Go back to webinar
  }

  const processStep = async () => {
    if (isApplicationIneligible) return;
    setIsSubmitting(true);
    try {
        if (currentStep === 0) { // Step 1: Basic Details
            const isValid = await trigger();
            if (!isValid) {
                toast({ title: "Incomplete Form", description: "Please fill all required fields.", variant: "destructive"})
                setIsSubmitting(false);
                return;
            }
            await handleSubmit(async (data) => {
                const step1Data = job.questions.reduce((acc, q) => {
                    acc[q.id] = data[q.id as keyof FormData] || "";
                    return acc;
                }, {} as Record<string, any>);
                
                if (data.hasLaptop === 'No' || data.hasTwoWheeler === 'No' || !['Excellent', 'Good'].includes(data.languageProficiency as string)) {
                     const reason = "Laptop, two-wheeler, and good/excellent language proficiency are mandatory.";
                     await saveApplicationProgress('Ineligible', 0, { ...step1Data, rejectionReason: reason }, false);
                } else {
                    await saveApplicationProgress('On Process', 1, step1Data);
                    goToNextStep();
                }
            })();
        } else if (currentStep === 1) { // Step 2: Webinar
             await saveApplicationProgress('On Process', 2);
             goToNextStep();
        } else if (currentStep === 2) { // Step 3: Consent
            const dataToSave = { 
                fieldWork: fieldWorkAnswer, 
                weekends: weekendsAnswer, 
                consent: isConsentChecked 
            };
            if (fieldWorkAnswer === 'yes' && weekendsAnswer === 'yes' && isConsentChecked) {
                await saveApplicationProgress('On Process', 3, { ...dataToSave, applicationSubStep: '4.1' });
                goToNextStep();
            } else {
                const reason = "Candidate did not consent to all terms.";
                await saveApplicationProgress('Ineligible', 2, { ...dataToSave, rejectionReason: reason }, false);
            }
        } else if (currentStep === 3) { // Step 4: Video
            await saveApplicationProgress('In-Review', 4, { videoUrl });
            goToNextStep();
        }
    } catch (error) {
        // Error is already toasted in saveApplicationProgress
    } finally {
        setIsSubmitting(false);
    }
  };

  const goToNextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  }

  const onSubmit = (data: FormData) => {
    // This is handled in processStep
  };
  
  const getContinueButtonText = () => {
      if (isSubmitting) return <Loader2 className="mr-2 h-4 w-4 animate-spin" />;
      if (currentStep === 1 && webinarSubStep === 1) return "Submit & Continue";
      return "Save & Continue";
  }

  const isContinueDisabled = () => {
      if (isSubmitting || isApplicationIneligible) return true;
      
      if(currentStep === 1) { // Step 2: Webinar & Quiz
        if (webinarSubStep === 0) return !isWatchPeriodOver;
        if (webinarSubStep === 1) {
            const allAnswered = Object.keys(quizAnswers).length === quizQuestions.length;
            const passed = quizResult && quizResult.score >= 6;
            return !allAnswered || (quizAttempted && !passed);
        }
      }
      
      if(currentStep === 2) { // Step 3: Consent
        return !isConsentChecked || !fieldWorkAnswer || !weekendsAnswer;
      }
      
      if(currentStep === 3) { // Step 4: Video
        if(videoSubStep === 0) return !isPitchPeriodOver;
        if(videoSubStep === 1) return !videoUrl;
      }
      
      return false;
  }

  const renderRejectionAlert = () => (
     <Alert variant="destructive" className="mt-6">
        <XCircle className="h-4 w-4" />
        <AlertTitle>Application Not Progressing</AlertTitle>
        <AlertDescription>
            We regret to inform you that after careful consideration, we will not be moving forward with your application at this time based on your responses.
            {rejectionReason && <p className="mt-2"><strong>Reason:</strong> {rejectionReason}</p>}
            <div className="mt-4 flex gap-2">
                <Button onClick={handleReapply} variant="secondary" disabled={isSubmitting}>
                     {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <RefreshCw className="mr-2 h-4 w-4" />}
                     Correct & Re-apply
                </Button>
            </div>
        </AlertDescription>
    </Alert>
  );
  
  const renderQuizResult = () => {
    if (!quizResult) return null;
    
    const passed = quizResult.score >= 6;
    
    return (
        <div className={cn("rounded-md p-4 mb-6", passed ? 'bg-accent/20 border-accent' : 'bg-destructive/20 border-destructive')}>
            <div className="flex items-center gap-4">
                {passed ? <CheckCircle className="h-8 w-8 text-accent" /> : <AlertTriangle className="h-8 w-8 text-destructive" />}
                <div>
                    <p className="font-bold text-lg">
                        Your score: {quizResult.score} / {quizResult.total}
                    </p>
                    <p className="text-sm text-foreground/80">
                        {passed ? "Great job! You have passed the quiz. You can now proceed to the next step." : "You need a score of 6 or higher to pass. Please review the webinar and try again."}
                    </p>
                </div>
            </div>
             {!passed && (
                 <div className="mt-4 flex justify-end">
                     <Button variant="secondary" onClick={handleRetakeQuiz}>
                         <RefreshCw className="mr-2 h-4 w-4" />
                         Watch Webinar & Retake Quiz
                     </Button>
                 </div>
            )}
        </div>
    )
  }

  if (isLoading) {
    return (
        <div className="flex flex-1 items-center justify-center p-24">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
    )
  }

  const displayedStep = steps[currentStep];

  return (
    <div className="mt-8">
      {/* Stepper */}
      <div className="mb-8 flex items-center justify-between">
        {steps.map((step, index) => (
          <div key={step.id} className="flex flex-1 items-center">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border-2",
                  index < currentStep ? "border-primary bg-primary text-primary-foreground" :
                  index === currentStep && !isApplicationIneligible ? "border-primary bg-primary text-primary-foreground" :
                  isApplicationIneligible && index === currentStep ? "border-destructive bg-destructive text-destructive-foreground" : "border-muted-foreground text-muted-foreground"
                )}
              >
                {isApplicationIneligible && index === currentStep ? <XCircle className="h-5 w-5" /> : (index < currentStep ? <CheckCircle className="h-5 w-5" /> : <span>{step.id}</span>)}
              </div>
              <p className={cn("mt-2 text-sm text-center", index <= currentStep ? "font-semibold text-foreground" : "text-muted-foreground")}>
                {step.name}
              </p>
            </div>
            {index < steps.length - 1 && (
              <div className={cn("flex-1 border-t-2", index < currentStep ? "border-primary" : "border-muted-foreground", isApplicationIneligible && index >= currentStep -1 ? "border-destructive" : "")}></div>
            )}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${currentStep}-${webinarSubStep}-${videoSubStep}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="shadow-lg">
            <form onSubmit={handleSubmit(onSubmit)}>
              <CardHeader>
                <CardTitle>Step {displayedStep?.id}: {displayedStep?.name}</CardTitle>
                 {displayedStep?.id === 1 && <CardDescription>Please provide your basic information.</CardDescription>}
                 {displayedStep?.id === 2 && webinarSubStep === 0 && <CardDescription>Watch this webinar to understand the roles and responsibilites of an SRO. The continue button will be enabled after a short period.</CardDescription>}
                 {displayedStep?.id === 2 && webinarSubStep === 1 && <CardDescription>Please answer the following questions based on the webinar.</CardDescription>}
                 {displayedStep?.id === 3 && <CardDescription>Please answer these questions to confirm your alignment with the role's requirements.</CardDescription>}
                 {displayedStep?.id === 4 && videoSubStep === 0 && <CardDescription>Please review the narrative pitch below before proceeding to record your video.</CardDescription>}
                 {displayedStep?.id === 4 && videoSubStep === 1 && <CardDescription>Upload a 2-3 minute self-introduction video based on the pitch (mp4 format, max 50MB). After uploading, click 'Save & Continue'.</CardDescription>}
                 {displayedStep?.id === 5 && <CardDescription>Please schedule your first round interview with our team.</CardDescription>}
              </CardHeader>
              <CardContent className="min-h-[400px]">
                {displayedStep?.id === 1 && (
                   <>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {job.questions.map(q => {
                      if (experienceQuestionIds.includes(q.id) && !isExperienced) {
                          return null;
                      }
                      return (
                          <div key={q.id} className={cn("space-y-2", q.id === 'fresherOrExperienced' ? 'md:col-span-2' : '')}>
                             <Label className="font-semibold">
                                {q.text}
                                {(q.required && q.id !== 'fresherOrExperienced' && !experienceQuestionIds.includes(q.id)) && <span className="text-destructive ml-1">*</span>}
                                {isExperienced && experienceQuestionIds.includes(q.id) && <span className="text-destructive ml-1">*</span>}
                            </Label>
                            <Controller
                                name={q.id as any}
                                control={control}
                                render={({ field }) => (
                                    <>
                                    {q.type === 'select' && (
                                        <Select onValueChange={field.onChange} value={field.value} disabled={isApplicationIneligible}>
                                        <SelectTrigger>
                                            <SelectValue placeholder={`Select ${q.text}`} />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {q.options.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                                        </SelectContent>
                                        </Select>
                                    )}
                                    {q.type === 'radio' && (
                                        <RadioGroup onValueChange={field.onChange} value={field.value} className="flex items-center space-x-4" disabled={isApplicationIneligible}>
                                        {q.options.map(opt => (
                                            <div key={opt} className="flex items-center space-x-2">
                                            <RadioGroupItem value={opt} id={`${q.id}-${opt}`} />
                                            <Label htmlFor={`${q.id}-${opt}`}>{opt}</Label>
                                            </div>
                                        ))}
                                        </RadioGroup>
                                    )}
                                    </>
                                )}
                            />
                            {errors[q.id as keyof FormData] && <p className="text-sm font-medium text-destructive">{errors[q.id as keyof FormData]?.message}</p>}
                          </div>
                      );
                    })}
                  </div>
                  {isApplicationIneligible && renderRejectionAlert()}
                  </>
                )}
                {displayedStep?.id === 2 && (
                    <>
                    {webinarSubStep === 0 && (
                        <div className="flex flex-col items-center justify-center">
                            <div className="aspect-video w-full">
                            <iframe
                                className="h-full w-full rounded-lg"
                                src={`https://www.youtube.com/embed/${WEBINAR_VIDEO_ID}?autoplay=1&rel=0&modestbranding=1`}
                                title="YouTube video player"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            ></iframe>
                            </div>
                        </div>
                    )}
                    {webinarSubStep === 1 && (
                        <div className="space-y-6">
                            {quizAttempted && renderQuizResult()}
                            {quizQuestions.map((q, index) => (
                                <div key={q.id}>
                                    <Label className="font-semibold">{index + 1}. {q.text}</Label>
                                    <RadioGroup
                                        name={q.id}
                                        className="mt-2 space-y-2"
                                        value={quizAnswers[q.id]}
                                        onValueChange={(val) => handleQuizAnswer(q.id, val)}
                                        disabled={quizAttempted}
                                    >
                                        {q.options.map((opt, i) => (
                                            <div key={i} className="flex items-center space-x-2">
                                                <RadioGroupItem value={opt} id={`${q.id}-${i}`} />
                                                <Label htmlFor={`${q.id}-${i}`} className="font-normal">{opt}</Label>
                                            </div>
                                        ))}
                                    </RadioGroup>
                                </div>
                            ))}
                        </div>
                    )}
                    </>
                )}
                {displayedStep?.id === 3 && (
                    <div className="space-y-8">
                        <div className="space-y-4">
                           <div>
                               <Label className="font-semibold">Are you comfortable with extensive field work?</Label>
                                <RadioGroup value={fieldWorkAnswer} onValueChange={setFieldWorkAnswer} name="field-work" className="flex items-center space-x-4 mt-2" disabled={isApplicationIneligible}>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="yes" id="fieldwork-yes" />
                                        <Label htmlFor="fieldwork-yes">Yes</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="no" id="fieldwork-no" />
                                        <Label htmlFor="fieldwork-no">No</Label>
                                    </div>
                                </RadioGroup>
                           </div>
                           <div>
                               <Label className="font-semibold">This role requires working on weekends. Are you available?</Label>
                                <RadioGroup value={weekendsAnswer} onValueChange={setWeekendsAnswer} name="weekends" className="flex items-center space-x-4 mt-2" disabled={isApplicationIneligible}>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="yes" id="weekends-yes" />
                                        <Label htmlFor="weekends-yes">Yes</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="no" id="weekends-no" />
                                        <Label htmlFor="weekends-no">No</Label>
                                    </div>
                                </RadioGroup>
                           </div>
                        </div>

                        <div className="items-top flex space-x-2 rounded-md border p-4">
                            <Checkbox id="consent-checkbox" checked={isConsentChecked} onCheckedChange={(checked) => setIsConsentChecked(!!checked)} disabled={isApplicationIneligible} />
                            <div className="grid gap-1.5 leading-none">
                                <label
                                htmlFor="consent-checkbox"
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                >
                                I consent to proceed with the hiring process and confirm that the information provided is accurate.
                                </label>
                                <p className="text-sm text-muted-foreground">
                                By checking this box, you agree to our terms and conditions.
                                </p>
                            </div>
                        </div>

                        {isApplicationIneligible && renderRejectionAlert()}
                    </div>
                )}
                {displayedStep?.id === 4 && (
                    <>
                    {videoSubStep === 0 && (
                        <div className="space-y-6">
                            <Alert>
                                <BookOpen className="h-4 w-4" />
                                <AlertTitle>Your Video Assignment Pitch</AlertTitle>
                                <AlertDescription className="space-y-2">
                                    <p>Your task is to create a compelling 2-3 minute video presenting the narrative below. Focus on delivering the message with confidence and clarity.</p>
                                    <p className="font-semibold">Brief:</p>
                                    <blockquote className="border-l-2 pl-4 italic">
                                        "Imagine you are an SRO pitching NxtWave's programs to a college's final year students. Your goal is to inspire them, explain the value of the program, and clearly outline the next steps for them to get involved."
                                    </blockquote>
                                </AlertDescription>
                            </Alert>
                             <div className="flex justify-center">
                                <a href={PITCH_DOC_URL} target="_blank" rel="noopener noreferrer">
                                     <Button variant="outline" type="button">
                                        <BookOpen className="mr-2 h-4 w-4" />
                                        View Full Pitch Document
                                     </Button>
                                </a>
                            </div>
                             <p className="text-center text-sm text-muted-foreground">
                                The 'Proceed to Upload' button will be enabled shortly. Use this time to prepare your pitch.
                             </p>
                        </div>
                    )}
                    {videoSubStep === 1 && (
                        <div className="flex flex-col items-center gap-6">
                            {!videoUrl && (
                                <>
                                    <div className="relative w-full max-w-lg">
                                        <Input
                                            id="video-upload"
                                            type="file"
                                            accept="video/mp4"
                                            onChange={handleVideoFileChange}
                                            className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                                            disabled={isUploading}
                                        />
                                    </div>
                                    {videoFile && (
                                        <p className="text-sm text-muted-foreground">
                                            Selected file: {videoFile.name}
                                        </p>
                                    )}
                                    <Button type="button" onClick={handleVideoUpload} disabled={!videoFile || isUploading}>
                                        {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UploadCloud className="mr-2 h-4 w-4" />}
                                        Upload & Save
                                    </Button>
                                    {isUploading && <Progress value={uploadProgress} className="w-[60%]" />}
                                </>
                            )}

                            {videoUrl && (
                                <div className="flex flex-col items-center gap-4">
                                    <CheckCircle className="h-16 w-16 text-accent" />
                                    <p className="text-center font-semibold">Video Uploaded Successfully!</p>
                                    <p className="text-sm text-muted-foreground">You may now proceed to the next step.</p>
                                </div>
                            )}
                        </div>
                    )}
                    </>
                )}
                {displayedStep?.id === 5 && (
                    <div>
                        {applicationStatus.toLowerCase() === 'ineligible' ? (
                             renderRejectionAlert()
                        ) : applicationStatus.toLowerCase() === 'eligible' ? (
                            <div className="flex flex-col items-center justify-center h-48">
                                <CheckCircle className="h-12 w-12 text-accent mb-4" />
                                <p className="text-center font-semibold text-lg">Congratulations!</p>
                                <p className="text-muted-foreground text-center">You will be allowed to schedule an interview soon.</p>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-48">
                                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-4" />
                                <p className="text-muted-foreground">Your application is currently under review.</p>
                                <p className="text-muted-foreground text-sm">Please check back later.</p>
                            </div>
                        )}
                    </div>
                )}
              </CardContent>
              { displayedStep && displayedStep.id < 5 && !isApplicationIneligible && (
                <CardFooter className="flex justify-end gap-4">
                    {currentStep === 1 && webinarSubStep === 1 && !quizAttempted &&
                        <Button type="button" variant="secondary" onClick={() => setWebinarSubStep(0)}>
                            Back to Webinar
                        </Button>
                    }
                     {currentStep === 1 && webinarSubStep === 0 &&
                        <Button type="button" onClick={() => setWebinarSubStep(1)} disabled={isContinueDisabled()}>
                            Take Quiz
                            <span className="ml-2">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-arrow-right"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                            </span>
                        </Button>
                     }
                    {currentStep === 1 && webinarSubStep === 1 && quizAttempted && quizResult && quizResult.score >= 6 &&
                         <Button type="button" onClick={processStep} disabled={isContinueDisabled()}>
                            {getContinueButtonText()}
                            <span className="ml-2">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-arrow-right"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                            </span>
                        </Button>
                    }
                    {currentStep === 1 && webinarSubStep === 1 && !quizAttempted &&
                         <Button type="button" onClick={handleSubmitQuiz} disabled={Object.keys(quizAnswers).length !== quizQuestions.length}>
                             Submit Quiz
                         </Button>
                    }
                    {currentStep === 3 && videoSubStep === 0 &&
                        <Button type="button" onClick={() => setVideoSubStep(1)} disabled={isContinueDisabled()}>
                           Proceed to Upload
                            <span className="ml-2">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-arrow-right"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                            </span>
                        </Button>
                    }
                    {currentStep !== 1 && (currentStep !== 3 || videoSubStep === 1) && (
                        <Button type="button" onClick={processStep} disabled={isContinueDisabled()}>
                            {getContinueButtonText()}
                             <span className="ml-2">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-arrow-right"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                            </span>
                        </Button>
                    )}
                </CardFooter>
              )}
            </form>
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
