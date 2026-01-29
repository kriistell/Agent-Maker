import { useAgents, useDeleteAgent } from "@/hooks/use-agents";
import { Layout } from "@/components/layout";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageSquare, Settings, Trash2, Bot, Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: agents, isLoading } = useAgents();
  const deleteMutation = useDeleteAgent();

  if (isLoading) {
    return (
      <Layout>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="h-[280px]">
              <CardHeader>
                <Skeleton className="h-8 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-20 w-full" />
              </CardContent>
              <CardFooter>
                <Skeleton className="h-10 w-full" />
              </CardFooter>
            </Card>
          ))}
        </div>
      </Layout>
    );
  }

  if (!agents || agents.length === 0) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6 max-w-lg mx-auto">
          <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center animate-pulse">
            <Bot className="w-12 h-12 text-muted-foreground" />
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-display font-bold">No agents yet</h2>
            <p className="text-muted-foreground">
              Create your first AI agent to start building your personal assistant squad.
            </p>
          </div>
          <Link href="/new">
            <Button size="lg" className="gap-2 shadow-lg shadow-primary/25">
              <Plus className="w-5 h-5" />
              Create First Agent
            </Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">My Agents</h1>
            <p className="text-muted-foreground mt-1">Manage and interact with your custom AI assistants</p>
          </div>
          <Link href="/new">
            <Button className="gap-2 hidden md:flex">
              <Plus className="w-4 h-4" /> New Agent
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {agents.map((agent, index) => (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-border/60 bg-gradient-to-br from-card to-secondary/10 overflow-hidden flex flex-col h-full">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-3 group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                      <Bot className="w-7 h-7" />
                    </div>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link href={`/edit/${agent.id}`}>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                          <Settings className="w-4 h-4" />
                        </Button>
                      </Link>
                      
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete {agent.name}?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone. This will permanently delete your agent and all chat history.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => deleteMutation.mutate(agent.id)}
                              className="bg-destructive hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                  <CardTitle className="text-xl font-display">{agent.name}</CardTitle>
                  <CardDescription className="line-clamp-2 min-h-[40px]">
                    {agent.description || "No description provided."}
                  </CardDescription>
                </CardHeader>
                
                <div className="flex-1" />
                
                <CardFooter className="pt-0">
                  <Link href={`/chat/${agent.id}`} className="w-full">
                    <Button className="w-full gap-2 bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground border shadow-sm transition-all duration-300">
                      <MessageSquare className="w-4 h-4" />
                      Chat Now
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
          
          {/* Add New Card (always last) */}
          <Link href="/new">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: agents.length * 0.1 }}
              className="h-full min-h-[250px] border-2 border-dashed border-muted-foreground/25 hover:border-primary/50 rounded-xl flex flex-col items-center justify-center gap-4 text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all duration-300 cursor-pointer p-6"
            >
              <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center">
                <Plus className="w-8 h-8" />
              </div>
              <span className="font-semibold text-lg">Create New Agent</span>
            </motion.div>
          </Link>
        </div>
      </div>
    </Layout>
  );
}
