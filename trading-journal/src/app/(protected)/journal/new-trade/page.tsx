"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClient } from "@/app/utils/supabase/client";
import { Loader2 } from "lucide-react";

// Matches the JournalTrade interface but all fields are optional for creation
// and id, user_id, created_at are omitted as they'll be set by the backend/db.
interface NewTradeData {
  Date: string; // Keep Date required
  Ticker: string; // Keep Ticker required
  Position?: "Long" | "Short" | null;
  Quantity?: number | null;
  EntryPrice?: number | null;
  ExitPrice?: number | null;
  NetPnL?: number | null;
  emotion?: string | null;
  market_sentiment?: string | null;
  strategy?: string | null;
  context?: string | null;
  "IV(%)"?: number | null;
  PE?: number | null;
  Commission?: number | null;
  GrossPnL?: number | null;
  EntryTime?: string | null;
  ExitTime?: string | null;
  // strategy_id?: string | null;
}

const initialTradeState: NewTradeData = {
  Date: new Date().toISOString().split("T")[0], // Default to today
  Ticker: "",
  Position: null,
  Quantity: null,
  EntryPrice: null,
  ExitPrice: null,
  NetPnL: null,
  emotion: "",
  market_sentiment: "",
  strategy: "",
  context: "",
  "IV(%)": null,
  PE: null,
  Commission: null,
  GrossPnL: null,
  EntryTime: "",
  ExitTime: "",
};

export default function NewTradePage() {
  const [trade, setTrade] = useState<NewTradeData>(initialTradeState);
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const router = useRouter();
  const supabase = createClient();

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setTrade((prev) => {
      const updatedTrade = { ...prev };
      const key = name as keyof NewTradeData;

      if (
        key === "Quantity" ||
        key === "EntryPrice" ||
        key === "ExitPrice" ||
        key === "NetPnL" ||
        key === "IV(%)" ||
        key === "PE" ||
        key === "Commission" ||
        key === "GrossPnL"
      ) {
        updatedTrade[key] = value === "" ? null : parseFloat(value);
      } else if (key === "Position") {
        updatedTrade[key] = value === "" ? null : (value as "Long" | "Short");
      } else {
        // For string | null types like Ticker, Date (though Date is handled by input type), emotion, etc.
        updatedTrade[key] =
          value === "" &&
          (key === "emotion" ||
            key === "market_sentiment" ||
            key === "strategy" ||
            key === "context" ||
            key === "EntryTime" ||
            key === "ExitTime")
            ? ""
            : value;
      }
      return updatedTrade;
    });
  };

  const handleSelectChange = (name: keyof NewTradeData, value: string) => {
    setTrade((prev) => ({
      ...prev,
      [name]: value === "" ? null : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!trade.Date || !trade.Ticker) {
      setFeedback({
        type: "error",
        message: "Date and Ticker are required.",
      });
      return;
    }

    startTransition(async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setFeedback({ type: "error", message: "User not authenticated." });
        return;
      }

      const tradeToInsert = {
        ...trade,
        user_id: user.id,
        created_at: new Date().toISOString(),
      };

      const { error } = await supabase.from("trades").insert([tradeToInsert]);

      if (error) {
        setFeedback({
          type: "error",
          message: `Failed to add trade: ${error.message}`,
        });
      } else {
        setFeedback({
          type: "success",
          message: "Trade added successfully! Redirecting...",
        });
        setTrade(initialTradeState); // Reset form
        setTimeout(() => router.push("/journal"), 1500);
      }
    });
  };

  const gridItemClass = "flex flex-col gap-1.5";

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Add New Trade</h1>
        <Button variant="outline" onClick={() => router.back()}>
          Back to Journal
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="glass-card p-8 space-y-6">
        {feedback && (
          <div
            className={`p-3 rounded-lg text-sm border ${
              feedback.type === "success"
                ? "bg-green-100/50 border-green-500/30 text-green-700"
                : "bg-destructive/10 border-destructive/20 text-destructive"
            }`}
          >
            {feedback.message}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className={gridItemClass}>
            <label htmlFor="Date" className="text-sm font-medium">
              Date <span className="text-destructive">*</span>
            </label>
            <Input
              type="date"
              id="Date"
              name="Date"
              value={trade.Date}
              onChange={handleChange}
              required
            />
          </div>

          <div className={gridItemClass}>
            <label htmlFor="Ticker" className="text-sm font-medium">
              Ticker <span className="text-destructive">*</span>
            </label>
            <Input
              type="text"
              id="Ticker"
              name="Ticker"
              value={trade.Ticker}
              onChange={handleChange}
              placeholder="e.g., AAPL"
              required
            />
          </div>

          <div className={gridItemClass}>
            <label htmlFor="Position" className="text-sm font-medium">
              Position (Long/Short)
            </label>
            <Select
              name="Position"
              value={trade.Position || ""}
              onValueChange={(value) => handleSelectChange("Position", value)}
            >
              <SelectTrigger id="Position">
                <SelectValue placeholder="Select..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Long">Long</SelectItem>
                <SelectItem value="Short">Short</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className={gridItemClass}>
            <label htmlFor="Quantity" className="text-sm font-medium">
              Quantity
            </label>
            <Input
              type="number"
              id="Quantity"
              name="Quantity"
              value={trade.Quantity === null ? "" : trade.Quantity}
              onChange={handleChange}
              placeholder="e.g., 100"
              step="any"
            />
          </div>

          <div className={gridItemClass}>
            <label htmlFor="EntryPrice" className="text-sm font-medium">
              Entry Price
            </label>
            <Input
              type="number"
              id="EntryPrice"
              name="EntryPrice"
              value={trade.EntryPrice === null ? "" : trade.EntryPrice}
              onChange={handleChange}
              placeholder="e.g., 150.25"
              step="any"
            />
          </div>

          <div className={gridItemClass}>
            <label htmlFor="ExitPrice" className="text-sm font-medium">
              Exit Price
            </label>
            <Input
              type="number"
              id="ExitPrice"
              name="ExitPrice"
              value={trade.ExitPrice === null ? "" : trade.ExitPrice}
              onChange={handleChange}
              placeholder="e.g., 155.75"
              step="any"
            />
          </div>

          <div className={gridItemClass}>
            <label htmlFor="EntryTime" className="text-sm font-medium">
              Entry Time
            </label>
            <Input
              type="time"
              id="EntryTime"
              name="EntryTime"
              value={trade.EntryTime || ""}
              onChange={handleChange}
            />
          </div>

          <div className={gridItemClass}>
            <label htmlFor="ExitTime" className="text-sm font-medium">
              Exit Time
            </label>
            <Input
              type="time"
              id="ExitTime"
              name="ExitTime"
              value={trade.ExitTime || ""}
              onChange={handleChange}
            />
          </div>
        </div>

        <hr className="border-border/50" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className={gridItemClass}>
            <label htmlFor="emotion" className="text-sm font-medium">
              Emotion
            </label>
            <Select
              name="emotion"
              value={trade.emotion || ""}
              onValueChange={(value) => handleSelectChange("emotion", value)}
            >
              <SelectTrigger id="emotion">
                <SelectValue placeholder="Select..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="neutral">Neutral</SelectItem>
                <SelectItem value="greedy">Greedy</SelectItem>
                <SelectItem value="fearful">Fearful</SelectItem>
                <SelectItem value="hopeful">Hopeful</SelectItem>
                <SelectItem value="regretful">Regretful</SelectItem>
                <SelectItem value="confident">Confident</SelectItem>
                <SelectItem value="anxious">Anxious</SelectItem>
                <SelectItem value="disciplined">Disciplined</SelectItem>
                <SelectItem value="frustrated">Frustrated</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className={gridItemClass}>
            <label htmlFor="market_sentiment" className="text-sm font-medium">
              Market Sentiment
            </label>
            <Select
              name="market_sentiment"
              value={trade.market_sentiment || ""}
              onValueChange={(value) =>
                handleSelectChange("market_sentiment", value)
              }
            >
              <SelectTrigger id="market_sentiment">
                <SelectValue placeholder="Select..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bullish">Bullish</SelectItem>
                <SelectItem value="bearish">Bearish</SelectItem>
                <SelectItem value="neutral">Neutral</SelectItem>
                <SelectItem value="ranging">Ranging</SelectItem>
                <SelectItem value="volatile">Volatile</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className={`${gridItemClass} md:col-span-2`}>
            <label htmlFor="strategy" className="text-sm font-medium">
              Strategy
            </label>
            <Input
              type="text"
              id="strategy"
              name="strategy"
              value={trade.strategy || ""}
              onChange={handleChange}
              placeholder="e.g., Mean Reversion, Breakout"
            />
          </div>

          <div className={`${gridItemClass} md:col-span-2`}>
            <label htmlFor="context" className="text-sm font-medium">
              Context/Notes
            </label>
            <Textarea
              id="context"
              name="context"
              value={trade.context || ""}
              onChange={handleChange}
              placeholder="Detailed notes about the trade, setup, execution, lessons learned..."
              rows={4}
            />
          </div>
        </div>

        <hr className="border-border/50" />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className={gridItemClass}>
            <label htmlFor="GrossPnL" className="text-sm font-medium">
              Gross P&L
            </label>
            <Input
              type="number"
              id="GrossPnL"
              name="GrossPnL"
              value={trade.GrossPnL === null ? "" : trade.GrossPnL}
              onChange={handleChange}
              placeholder="e.g., 150.75"
              step="any"
            />
          </div>
          <div className={gridItemClass}>
            <label htmlFor="Commission" className="text-sm font-medium">
              Commission
            </label>
            <Input
              type="number"
              id="Commission"
              name="Commission"
              value={trade.Commission === null ? "" : trade.Commission}
              onChange={handleChange}
              placeholder="e.g., 5.50"
              step="any"
            />
          </div>
          <div className={gridItemClass}>
            <label htmlFor="NetPnL" className="text-sm font-medium">
              Net P&L
            </label>
            <Input
              type="number"
              id="NetPnL"
              name="NetPnL"
              value={trade.NetPnL === null ? "" : trade.NetPnL}
              onChange={handleChange}
              placeholder="e.g., 145.25"
              step="any"
            />
          </div>
          <div className={gridItemClass}>
            <label htmlFor="IV(%)" className="text-sm font-medium">
              IV (%)
            </label>
            <Input
              type="number"
              id="IV(%)"
              name="IV(%)"
              value={trade["IV(%)"] === null ? "" : trade["IV(%)"]}
              onChange={handleChange}
              placeholder="e.g., 33.5"
              step="any"
            />
          </div>
          <div className={gridItemClass}>
            <label htmlFor="PE" className="text-sm font-medium">
              P/E Ratio
            </label>
            <Input
              type="number"
              id="PE"
              name="PE"
              value={trade.PE === null ? "" : trade.PE}
              onChange={handleChange}
              placeholder="e.g., 25"
              step="any"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/journal")}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Add Trade
          </Button>
        </div>
      </form>
    </div>
  );
}
