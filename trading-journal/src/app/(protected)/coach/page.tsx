"use client";

import { Brain, Loader2, AlertTriangle, Sparkles } from "lucide-react";
import { useState, useTransition } from "react";
import { getCoachingInsights } from "./actions"; // Import the server action
import { Button } from "@/components/ui/button";

export default function CoachPage() {
  // const [message, setMessage] = useState(""); // Kept for future chat feature, but commented out for now
  const [insights, setInsights] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleGetInsights = () => {
    startTransition(async () => {
      setError(null);
      setInsights(null);
      const result = await getCoachingInsights();
      if (result.error) {
        setError(result.error);
      } else if (result.data) {
        setInsights(result.data);
      }
    });
  };

  return (
    <div className="container mx-auto p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Sparkles className="h-8 w-8 text-primary" /> AI Trading Coach
          </h1>
          <p className="text-muted-foreground mt-2">
            Get personalized insights and guidance based on your trading
            history.
          </p>
        </div>

        {/* Action Button and Insights Display */}
        <div className="glass-card p-6 space-y-4">
          <Button
            onClick={handleGetInsights}
            disabled={isPending}
            className="w-full sm:w-auto"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating Insights...
              </>
            ) : (
              "Get AI Coaching Insights"
            )}
          </Button>

          {error && (
            <div className="bg-destructive/10 border border-destructive/20 text-destructive rounded-lg p-3 text-sm flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              <p>{error}</p>
            </div>
          )}

          {insights && (
            <div className="pt-4">
              <h2 className="text-xl font-semibold mb-3 flex items-center gap-2">
                <Brain className="h-6 w-6 text-primary" /> Coach&apos;s Analysis
              </h2>
              <div className="prose prose-sm sm:prose-base max-w-none dark:prose-invert bg-muted/30 p-4 rounded-lg whitespace-pre-wrap font-mono">
                {insights}
              </div>
            </div>
          )}
        </div>

        {/* Chat Interface (Placeholder for future development) */}
        {/* 
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Brain className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold">Ask Your Coach</h2>
          </div>
          <div className="space-y-4">
            <div className="flex gap-2">
              <input
                type="text"
                // value={message} 
                // onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask a follow-up question..."
                className="flex-1 px-4 py-2 bg-background border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <Button variant="ghost" size="icon">
                <Send className="h-5 w-5" /> 
              </Button>
            </div>
          </div>
        </div> 
        */}
      </div>
    </div>
  );
}
