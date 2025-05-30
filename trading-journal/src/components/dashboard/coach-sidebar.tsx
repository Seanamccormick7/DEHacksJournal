"use client";

import { Lightbulb, TrendingUp, AlertCircle } from "lucide-react";

const tips = [
  {
    icon: Lightbulb,
    type: "insight",
    message: "Your best performance is during the first 2 hours of market open",
  },
  {
    icon: TrendingUp,
    type: "positive",
    message: "Win rate has improved by 5% this week",
  },
  {
    icon: AlertCircle,
    type: "warning",
    message: "Consider reducing position size after 3 consecutive losses",
  },
];

export function CoachSidebar() {
  return (
    <div className="space-y-4">
      {tips.map((tip, index) => {
        const Icon = tip.icon;
        return (
          <div
            key={index}
            className="p-4 rounded-lg bg-background/50 border border-border/50 space-y-2"
          >
            <div className="flex items-start gap-3">
              <div
                className={`p-2 rounded-lg ${
                  tip.type === "positive"
                    ? "bg-pnl-positive text-green-600"
                    : tip.type === "warning"
                    ? "bg-pnl-negative text-red-600"
                    : "bg-primary/10 text-primary"
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <p className="text-sm text-muted-foreground flex-1">
                {tip.message}
              </p>
            </div>
          </div>
        );
      })}

      <div className="pt-4">
        <button className="w-full py-2 px-4 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors text-sm font-medium">
          Ask AI Coach
        </button>
      </div>
    </div>
  );
}
