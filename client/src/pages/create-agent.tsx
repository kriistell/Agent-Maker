import { useCreateAgent } from "@/hooks/use-agents";
import { Layout } from "@/components/layout";
import { AgentForm } from "@/components/agent-form";
import { useLocation } from "wouter";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function CreateAgent() {
  const createAgent = useCreateAgent();
  const [, setLocation] = useLocation();

  const handleSubmit = async (data: any) => {
    try {
      await createAgent.mutateAsync(data);
      setLocation("/");
    } catch (error) {
      // Error handled by mutation hook
    }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="space-y-2">
          <Button 
            variant="ghost" 
            className="pl-0 hover:bg-transparent hover:text-primary -ml-2"
            onClick={() => setLocation("/")}
          >
            <ChevronLeft className="w-4 h-4 mr-1" /> Back to Dashboard
          </Button>
          <h1 className="text-3xl font-display font-bold">Create New Agent</h1>
          <p className="text-muted-foreground">Configure your AI assistant's personality and capabilities.</p>
        </div>

        <Card className="border-border/50 shadow-md">
          <CardContent className="pt-6">
            <AgentForm 
              onSubmit={handleSubmit} 
              isSubmitting={createAgent.isPending} 
            />
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
