"use client";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Filter } from "lucide-react";

export interface ActiveFilters {
  position: string | null;
  emotion: string | null;
  market_sentiment: string | null;
  // Add more filterable fields here as needed
}

interface FilterPopoverProps {
  activeFilters: ActiveFilters;
  onFilterChange: (
    filterType: keyof ActiveFilters,
    value: string | null
  ) => void;
  onResetFilters: () => void;
  // filterOptions prop is removed for now, as options are hardcoded
}

export function FilterPopover({
  activeFilters,
  onFilterChange,
  onResetFilters,
}: FilterPopoverProps) {
  const emotions = [
    "neutral",
    "greedy",
    "fearful",
    "hopeful",
    "regretful",
    "confident",
    "anxious",
    "disciplined",
    "frustrated",
  ];
  const marketSentiments = [
    "bullish",
    "bearish",
    "neutral",
    "ranging",
    "volatile",
  ];
  const positions = ["Long", "Short"];

  const activeFilterCount = Object.values(activeFilters).filter(Boolean).length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="relative">
          <Filter className="mr-2 h-4 w-4" />
          Filters
          {activeFilterCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs">
              {activeFilterCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-4 space-y-4">
        <div className="flex justify-between items-center mb-2">
          <h4 className="font-medium text-lg">Filter Trades</h4>
          <Button
            variant="ghost"
            size="sm"
            onClick={onResetFilters}
            disabled={activeFilterCount === 0}
          >
            Reset All
          </Button>
        </div>

        <div className="space-y-3">
          <div>
            <Label htmlFor="filter-position" className="mb-1 block">
              Position
            </Label>
            <Select
              value={activeFilters.position || undefined}
              onValueChange={(value) => onFilterChange("position", value)}
            >
              <SelectTrigger id="filter-position">
                <SelectValue placeholder="Any Position" />
              </SelectTrigger>
              <SelectContent>
                {positions.map((pos) => (
                  <SelectItem key={pos} value={pos}>
                    {pos}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="filter-emotion" className="mb-1 block">
              Emotion
            </Label>
            <Select
              value={activeFilters.emotion || undefined}
              onValueChange={(value) => onFilterChange("emotion", value)}
            >
              <SelectTrigger id="filter-emotion">
                <SelectValue placeholder="Any Emotion" />
              </SelectTrigger>
              <SelectContent>
                {emotions.map((emo) => (
                  <SelectItem key={emo} value={emo}>
                    {emo.charAt(0).toUpperCase() + emo.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="filter-market_sentiment" className="mb-1 block">
              Market Sentiment
            </Label>
            <Select
              value={activeFilters.market_sentiment || undefined}
              onValueChange={(value) =>
                onFilterChange("market_sentiment", value)
              }
            >
              <SelectTrigger id="filter-market_sentiment">
                <SelectValue placeholder="Any Sentiment" />
              </SelectTrigger>
              <SelectContent>
                {marketSentiments.map((sent) => (
                  <SelectItem key={sent} value={sent}>
                    {sent.charAt(0).toUpperCase() + sent.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        {/* Add a close button or rely on clicking outside */}
      </PopoverContent>
    </Popover>
  );
}
