import { MultiStepForm } from "@/components/application/multi-step-form";
import { Header } from "@/components/header";

export default function ApplicationPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto max-w-3xl py-12">
            <MultiStepForm />
        </div>
      </main>
    </div>
  );
}
