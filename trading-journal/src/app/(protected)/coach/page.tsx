"use client";

import { Send, Brain, TrendingUp, Target, Calendar } from "lucide-react";
import { useState } from "react";

const insights = [
  {
    icon: TrendingUp,
    title: "Performance Pattern Detected",
    content:
      "Your win rate increases by 23% when you trade in the first 90 minutes of market open. Consider focusing your trading during this time window.",
    date: "Today",
  },
  {
    icon: Target,
    title: "Risk Management Alert",
    content:
      "You've been increasing position sizes after wins. This could lead to giving back profits. Maintain consistent position sizing.",
    date: "Yesterday",
  },
  {
    icon: Calendar,
    title: "Weekly Summary",
    content:
      "This week: 12 trades, 67% win rate, +$2,340 P&L. Best day was Tuesday with 4 winning trades. No trades on Thursday showed good discipline.",
    date: "3 days ago",
  },
];

export default function CoachPage() {
  const [message, setMessage] = useState("");

  return (
    <div className="container mx-auto p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">AI Trading Coach</h1>
          <p className="text-muted-foreground mt-2">
            Get personalized insights and guidance to improve your trading
          </p>
        </div>

        {/* Insights Feed */}
        <div className="space-y-4">
          {insights.map((insight, index) => {
            const Icon = insight.icon;
            return (
              <div key={index} className="glass-card p-6">
                <div className="flex gap-4">
                  <div className="p-3 rounded-lg bg-primary/10 text-primary h-fit">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-lg">{insight.title}</h3>
                      <span className="text-sm text-muted-foreground">
                        {insight.date}
                      </span>
                    </div>
                    <p className="text-muted-foreground">{insight.content}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Chat Interface */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Brain className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold">Ask Your Coach</h2>
          </div>

          <div className="space-y-4">
            {/* Sample conversation */}
            <div className="space-y-4 mb-6">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-medium">You</span>
                </div>
                <div className="flex-1 p-3 rounded-lg bg-muted/50">
                  <p className="text-sm">
                    How can I improve my risk management?
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                  <Brain className="h-4 w-4 text-primary-foreground" />
                </div>
                <div className="flex-1 p-3 rounded-lg bg-primary/10">
                  <p className="text-sm">
                    Based on your trading history, here are key areas to focus
                    on:
                  </p>
                  <ul className="list-disc list-inside mt-2 space-y-1 text-sm text-muted-foreground">
                    <li>
                      Set a maximum daily loss limit of 2% of your account
                    </li>
                    <li>
                      Use consistent position sizing (1-2% risk per trade)
                    </li>
                    <li>Always set stop losses before entering trades</li>
                    <li>
                      Consider reducing position size after 2 consecutive losses
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask me anything about your trading..."
                className="flex-1 px-4 py-2 bg-background border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
                <Send className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
