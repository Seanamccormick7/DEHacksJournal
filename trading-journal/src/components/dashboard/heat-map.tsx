"use client";

interface HeatMapProps {
  type: "hour" | "weekday";
}

export function HeatMap({ type }: HeatMapProps) {
  return (
    <div className="h-[200px] w-full flex items-center justify-center border-2 border-dashed border-border/50 rounded-lg">
      <p className="text-muted-foreground">
        {type === "hour" ? "Hour" : "Weekday"} Heat Map - Coming Soon
      </p>
    </div>
  );
}
