import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertAgentSchema, type InsertAgent } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface AgentFormProps {
  defaultValues?: Partial<InsertAgent>;
  onSubmit: (data: InsertAgent) => void;
  isSubmitting?: boolean;
}

export function AgentForm({ defaultValues, onSubmit, isSubmitting }: AgentFormProps) {
  const form = useForm<InsertAgent>({
    resolver: zodResolver(insertAgentSchema),
    defaultValues: {
      name: "",
      description: "",
      systemPrompt: "You are a helpful AI assistant.",
      isPublic: false,
      ...defaultValues,
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-base font-semibold">Agent Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Code Reviewer" className="h-12 text-lg bg-background" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-base font-semibold">Description</FormLabel>
              <FormControl>
                <Input placeholder="Briefly describe what this agent does..." className="bg-background" {...field} />
              </FormControl>
              <FormDescription>Shown in the agent list to help you identify it.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="systemPrompt"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-base font-semibold">System Prompt</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="You are an expert programmer..." 
                  className="min-h-[200px] font-mono text-sm leading-relaxed bg-background resize-none border-2 focus:border-primary/50" 
                  {...field} 
                />
              </FormControl>
              <FormDescription>
                Define the agent's personality, knowledge, and behavior constraints.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="isPublic"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-xl border p-4 bg-muted/20">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>Make this agent public</FormLabel>
                <FormDescription>
                  Public agents can be discovered by other users on the platform.
                </FormDescription>
              </div>
            </FormItem>
          )}
        />

        <div className="flex justify-end pt-4">
          <Button 
            type="submit" 
            size="lg" 
            disabled={isSubmitting}
            className="w-full sm:w-auto min-w-[140px]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Agent"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
