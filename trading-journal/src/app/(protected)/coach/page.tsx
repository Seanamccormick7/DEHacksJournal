"use client";

import { Brain, Loader2, AlertTriangle, Send, User, Bot } from "lucide-react";
import { useState, useTransition, useRef, useEffect } from "react";
import { getCoachingInsights, getCoachChatResponse } from "./actions"; // Import the server action
import { Button } from "@/components/ui/button";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export default function CoachPage() {
  const [message, setMessage] = useState("");
  const [insights, setInsights] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isInsightsPending, startInsightsTransition] = useTransition();

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatPending, startChatTransition] = useTransition();
  const [chatError, setChatError] = useState<string | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages]);

  const handleGetInsights = () => {
    startInsightsTransition(async () => {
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

  const handleSendMessage = () => {
    if (!message.trim()) return;

    const newMessage: ChatMessage = { role: "user", content: message };
    setChatMessages((prevMessages) => [...prevMessages, newMessage]);
    setMessage("");
    setChatError(null);

    startChatTransition(async () => {
      const historyForAI = chatMessages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));
      const result = await getCoachChatResponse(message, historyForAI);
      if (result.error) {
        setChatError(result.error);
        // Optionally, add the error as a system message to chat or revert user message
      } else if (result.data) {
        const aiMessage: ChatMessage = {
          role: "assistant",
          content: result.data,
        };
        setChatMessages((prevMessages) => [...prevMessages, aiMessage]);
      }
    });
  };

  return (
    <div className="container mx-auto p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            AI Trading Coach
          </h1>
          <p className="text-muted-foreground mt-2">
            Get personalized insights and guidance based on your trading history
            and through interactive chat.
          </p>
        </div>

        {/* Action Button and Insights Display */}
        <div className="glass-card p-6 space-y-4">
          <Button
            onClick={handleGetInsights}
            disabled={isInsightsPending}
            className="w-full sm:w-auto"
          >
            {isInsightsPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating Overview...
              </>
            ) : (
              "Get General Overview"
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

        {/* Chat Interface */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Brain className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold">Ask Your Coach</h2>
          </div>

          {/* Chat Messages Display */}
          <div
            ref={chatContainerRef}
            className="h-64 overflow-y-auto space-y-4 mb-4 p-4 border rounded-lg bg-background/50"
          >
            {chatMessages.length === 0 && (
              <p className="text-muted-foreground text-center">
                No messages yet. Ask a question below!
              </p>
            )}
            {chatMessages.map((msg, index) => (
              <div
                key={index}
                className={`flex items-start gap-3 ${
                  msg.role === "user" ? "justify-end" : ""
                }`}
              >
                {msg.role === "assistant" && (
                  <Bot className="h-6 w-6 text-primary flex-shrink-0" />
                )}
                <div
                  className={`max-w-[70%] p-3 rounded-lg ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                </div>
                {msg.role === "user" && (
                  <User className="h-6 w-6 text-muted-foreground flex-shrink-0" />
                )}
              </div>
            ))}
            {isChatPending && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Coach is thinking...</span>
              </div>
            )}
          </div>

          {/* Chat Input */}
          <div className="space-y-2">
            <div className="flex gap-2 items-center">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={(e) =>
                  e.key === "Enter" && !isChatPending && handleSendMessage()
                }
                placeholder="Ask a follow-up question..."
                className="flex-1 px-4 py-2 bg-background border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
                disabled={isChatPending}
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={handleSendMessage}
                disabled={isChatPending || !message.trim()}
              >
                {isChatPending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Send className="h-5 w-5" />
                )}
              </Button>
            </div>
            {chatError && (
              <div className="bg-destructive/10 border border-destructive/20 text-destructive rounded-lg p-2 text-xs flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                <p>{chatError}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
