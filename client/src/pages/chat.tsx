import { useAgent, useAgentMessages, useSendMessage } from "@/hooks/use-agents";
import { Layout } from "@/components/layout";
import { ChatInterface } from "@/components/chat-interface";
import { useRoute, Link } from "wouter";
import { Loader2, Settings, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function Chat() {
  const [, params] = useRoute("/chat/:id");
  const id = parseInt(params?.id || "0");
  
  const { data: agent, isLoading: isAgentLoading } = useAgent(id);
  const { data: messages = [], isLoading: isMessagesLoading } = useAgentMessages(id);
  const sendMessage = useSendMessage();

  const handleSendMessage = async (content: string) => {
    if (!content.trim()) return;
    try {
      await sendMessage.mutateAsync({ agentId: id, content });
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  if (isAgentLoading || isMessagesLoading) {
    return (
      <Layout>
        <div className="h-[80vh] flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
            <p className="text-muted-foreground">Loading chat...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!agent) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
          <h2 className="text-2xl font-bold">Agent not found</h2>
          <Link href="/">
            <Button>Return Home</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 max-w-7xl mx-auto h-[calc(100vh-8rem)]">
        {/* Sidebar (Agent Info) */}
        <div className="lg:col-span-1 space-y-6">
          <Link href="/">
            <Button variant="ghost" className="pl-0 -ml-2 mb-4 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
          </Link>

          <Card className="border-border/60 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <div className="flex justify-between items-start mb-2">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <span className="font-display font-bold text-xl">{agent.name.substring(0, 2).toUpperCase()}</span>
                </div>
                <Link href={`/edit/${id}`}>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Settings className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
              <CardTitle className="font-display text-xl">{agent.name}</CardTitle>
              <CardDescription className="mt-2 text-sm leading-relaxed">
                {agent.description || "No description provided."}
              </CardDescription>
            </CardHeader>
          </Card>

          <div className="hidden lg:block text-xs text-muted-foreground px-1">
            <p className="font-medium mb-1">System Prompt Preview:</p>
            <p className="line-clamp-6 opacity-75 font-mono bg-muted/30 p-3 rounded-lg border border-border/50">
              {agent.systemPrompt}
            </p>
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="lg:col-span-3 h-full">
          <ChatInterface 
            agent={agent} 
            messages={messages} 
            onSendMessage={handleSendMessage}
            isSending={sendMessage.isPending}
          />
        </div>
      </div>
    </Layout>
  );
}
