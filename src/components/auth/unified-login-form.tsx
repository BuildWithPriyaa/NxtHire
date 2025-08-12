
"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LoginForm } from "./login-form";

export function UnifiedLoginForm() {
  return (
    <Tabs defaultValue="candidate" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="candidate">Candidate</TabsTrigger>
        <TabsTrigger value="admin">Interviewer/Admin</TabsTrigger>
      </TabsList>
      <TabsContent value="candidate">
        <div className="pt-4">
            <LoginForm userType="candidate" />
        </div>
      </TabsContent>
      <TabsContent value="admin">
        <div className="pt-4">
            <LoginForm userType="admin" />
        </div>
      </TabsContent>
    </Tabs>
  );
}
