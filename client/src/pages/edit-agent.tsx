import { useAgent, useUpdateAgent } from "@/hooks/use-agents";
import { Layout } from "@/components/layout";
import { AgentForm } from "@/components/agent-form";
import { useLocation, useRoute } from "wouter";
import { ChevronLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function EditAgent() {
  const [, params] = useRoute("/edit/:id");
  const id = parseInt(params?.id || "0");
  const { data: agent, isLoading } = useAgent(id);
  const updateAgent = useUpdateAgent();
  const [, setLocation] = useLocation();

  if (isLoading) {
    return (
      <Layout>
        <div className="h-[50vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!agent) {
    return (
      <Layout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold">Agent not found</h2>
          <Button onClick={() => setLocation("/")} className="mt-4">
            Go Home
          </Button>
        </div>
      </Layout>
    );
  }

  const handleSubmit = async (data: any) => {
    try {
      await updateAgent.mutateAsync({ id, ...data });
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
          <h1 className="text-3xl font-display font-bold">Edit Agent</h1>
          <p className="text-muted-foreground">Modify {agent.name}'s configuration.</p>
        </div>

        <Card className="border-border/50 shadow-md">
          <CardContent className="pt-6">
            <AgentForm 
              defaultValues={agent}
              onSubmit={handleSubmit} 
              isSubmitting={updateAgent.isPending} 
            />
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
