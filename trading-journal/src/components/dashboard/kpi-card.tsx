import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown } from "lucide-react";

interface KpiCardProps {
  title: string;
  value: string;
  change?: string;
  trend?: "up" | "down";
  className?: string;
}

export function KpiCard({
  title,
  value,
  change,
  trend,
  className,
}: KpiCardProps) {
  return (
    <div className={cn("glass-card p-6", className)}>
      <div className="flex flex-col space-y-2">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <div className="flex items-baseline justify-between">
          <h3 className="text-2xl font-bold tracking-tight font-mono">
            {value}
          </h3>
          {change && (
            <div
              className={cn(
                "flex items-center gap-1 text-sm font-medium",
                trend === "up" ? "text-pnl-positive" : "text-pnl-negative"
              )}
            >
              {trend === "up" ? (
                <TrendingUp className="h-4 w-4" />
              ) : (
                <TrendingDown className="h-4 w-4" />
              )}
              <span>{change}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
