"use client";

import { Plus, Search, Loader2 } from "lucide-react";
import { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation"; // Added for navigation
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClient } from "@/app/utils/supabase/client"; // Client-side Supabase
import { updateTradeDetails, TradeUpdateData } from "../import/actions"; // Re-use action from import
import { TradeDetailsModal } from "@/components/modals/TradeDetailsModal"; // Import the modal
import {
  FilterPopover,
  ActiveFilters,
} from "@/components/journal/FilterPopover"; // Import FilterPopover

// Define the structure for trades that are displayed and edited
interface JournalTrade {
  id: number;
  Date: string;
  Ticker: string;
  Position?: "Long" | "Short" | null;
  Quantity?: number | null;
  EntryPrice?: number | null;
  ExitPrice?: number | null;
  NetPnL?: number | null;
  emotion?: string | null;
  market_sentiment?: string | null;
  strategy?: string | null;
  context?: string | null;
  // Add any other fields you expect from your 'trades' table
  created_at?: string;
  user_id?: string;
  "IV(%)"?: number | null;
  PE?: number | null;
  Commission?: number | null;
  GrossPnL?: number | null;
  EntryTime?: string | null;
  ExitTime?: string | null;
  strategy_id?: string | null; // if you have this
}

const initialActiveFilters: ActiveFilters = {
  position: null,
  emotion: null,
  market_sentiment: null,
};

export default function JournalPage() {
  const [trades, setTrades] = useState<JournalTrade[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(""); // State for search query
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(""); // State for debounced search query
  const [activeFilters, setActiveFilters] =
    useState<ActiveFilters>(initialActiveFilters); // State for active filters
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [isUpdating, startUpdateTransition] = useTransition();
  const supabase = createClient();
  const router = useRouter(); // Initialize router
  const [selectedTrade, setSelectedTrade] = useState<JournalTrade | null>(null); // State for selected trade

  // Debounce search query
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500); // 500ms debounce delay

    return () => {
      clearTimeout(handler);
    };
  }, [searchQuery]);

  useEffect(() => {
    const fetchTrades = async () => {
      setIsLoading(true);
      setFeedback(null);
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setFeedback({
          type: "error",
          message: "User not found. Please log in.",
        });
        setIsLoading(false);
        return;
      }

      let query = supabase.from("trades").select("*").eq("user_id", user.id);

      if (debouncedSearchQuery) {
        const searchTerm = `%${debouncedSearchQuery}%`;
        query = query.or(
          `Ticker.ilike.${searchTerm},strategy.ilike.${searchTerm},context.ilike.${searchTerm}`
        );
      }

      // Apply active filters
      if (activeFilters.position) {
        query = query.eq("Position", activeFilters.position);
      }
      if (activeFilters.emotion) {
        query = query.eq("emotion", activeFilters.emotion);
      }
      if (activeFilters.market_sentiment) {
        query = query.eq("market_sentiment", activeFilters.market_sentiment);
      }

      query = query.order("Date", { ascending: false });

      const { data, error } = await query;

      if (error) {
        console.error("Error fetching trades:", error);
        setFeedback({
          type: "error",
          message: `Failed to fetch trades: ${error.message}`,
        });
        setTrades([]);
      } else {
        // Ensure default empty strings for editable fields if they are null/undefined
        const formattedTrades = data.map((trade) => ({
          ...trade,
          emotion: trade.emotion || "",
          market_sentiment: trade.market_sentiment || "",
          strategy: trade.strategy || "",
          context: trade.context || "",
        }));
        setTrades(formattedTrades);
      }
      setIsLoading(false);
    };

    fetchTrades();
  }, [supabase, debouncedSearchQuery, activeFilters]); // Add activeFilters to dependencies

  const handleTradeDetailChange = (
    index: number,
    field: keyof JournalTrade,
    value: string | number | null | boolean
  ) => {
    const updatedTrades = trades.map((trade, i) => {
      if (i === index) {
        const newTrade = { ...trade };
        // Prevent modification of id, user_id, created_at
        if (field === "id" || field === "user_id" || field === "created_at") {
          // console.warn(`Attempted to modify a read-only field: ${field}`);
          return trade; // Return original trade if trying to modify these
        }

        if (
          field === "NetPnL" ||
          field === "Quantity" ||
          field === "EntryPrice" ||
          field === "ExitPrice" ||
          field === "PE" ||
          field === "IV(%)" ||
          field === "Commission" ||
          field === "GrossPnL"
        ) {
          newTrade[field] =
            typeof value === "string" && value.trim() !== ""
              ? parseFloat(value)
              : (value as number | null);
        } else if (field === "Position") {
          newTrade[field] = value as "Long" | "Short" | null;
        } else if (field === "Date" || field === "Ticker") {
          // Date and Ticker are non-nullable strings
          if (
            value === null ||
            value === undefined ||
            typeof value !== "string"
          ) {
            // console.warn(`Attempted to set non-nullable string field ${field} to invalid value`);
            return trade; // or handle error, or set to empty string if appropriate
          }
          newTrade[field] = value as string;
        } else if (
          field === "EntryTime" ||
          field === "ExitTime" ||
          field === "strategy_id"
        ) {
          // These are optional strings (string | null)
          newTrade[field] = value as string | null;
        } else {
          // emotion, market_sentiment, strategy, context (all string | null)
          newTrade[field] = value as string | null;
        }
        return newTrade;
      }
      return trade;
    });
    setTrades(updatedTrades);
  };

  const handleSubmitUpdates = () => {
    if (trades.length === 0) {
      setFeedback({ type: "error", message: "No trades to update." });
      return;
    }

    const tradesToUpdate: TradeUpdateData[] = trades.map((trade) => ({
      id: trade.id,
      emotion: trade.emotion || null,
      market_sentiment: trade.market_sentiment || null,
      strategy: trade.strategy || null,
      context: trade.context || null,
    }));

    setFeedback(null);
    startUpdateTransition(async () => {
      const result = await updateTradeDetails(tradesToUpdate);
      if (result.error) {
        setFeedback({ type: "error", message: result.error });
      } else if (result.success) {
        setFeedback({ type: "success", message: result.success });
        // Optionally re-fetch trades to confirm updates or rely on local state
      }
    });
  };

  const openModal = (trade: JournalTrade) => {
    setSelectedTrade(trade);
  };

  const closeModal = () => {
    setSelectedTrade(null);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleFilterChange = (
    filterType: keyof ActiveFilters,
    value: string | null
  ) => {
    // If shadcn select passes an empty string for clearing, convert to null for our state
    setActiveFilters((prev) => ({
      ...prev,
      [filterType]: value === "" ? null : value,
    }));
  };

  const handleResetFilters = () => {
    setActiveFilters(initialActiveFilters);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Trading Journal</h1>
        <Button onClick={() => router.push("/journal/new-trade")}>
          {" "}
          {/* TODO: Implement New Trade functionality */}
          <Plus className="mr-2 h-5 w-5" />
          New Trade
        </Button>
      </div>

      {/* Filters and Search - Consider making these functional */}
      <div className="glass-card p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search Ticker, Strategy, Context..."
              className="w-full pl-10 pr-4 py-2 bg-background border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
              value={searchQuery}
              onChange={handleSearchChange}
            />
          </div>
          <FilterPopover
            activeFilters={activeFilters}
            onFilterChange={handleFilterChange}
            onResetFilters={handleResetFilters}
          />
        </div>
      </div>

      {feedback && (
        <div
          className={`my-4 p-3 rounded-lg text-sm border ${
            feedback.type === "success"
              ? "bg-green-100/50 border-green-500/30 text-green-700"
              : "bg-destructive/10 border-destructive/20 text-destructive"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Trade Table */}
      <div className="glass-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center">
            <Loader2 className="h-12 w-12 mx-auto text-primary animate-spin mb-4" />
            <p>Loading trades...</p>
          </div>
        ) : trades.length === 0 && !feedback?.message.includes("Failed") ? (
          <div className="p-8 text-center">
            <p className="text-muted-foreground">
              No trades found. Add some via the Import page or the &quot;New
              Trade&quot; button.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Ticker</TableHead>
                  <TableHead>Side</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Entry</TableHead>
                  <TableHead className="text-right">Exit</TableHead>
                  <TableHead className="text-right">Net P&L</TableHead>
                  <TableHead className="w-[150px]">Emotion</TableHead>
                  <TableHead className="w-[180px]">Market Sentiment</TableHead>
                  <TableHead className="w-[200px]">Strategy</TableHead>
                  <TableHead className="w-[250px]">Context/Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trades.map((trade, index) => (
                  <TableRow
                    key={trade.id}
                    className="hover:bg-accent/50 transition-colors cursor-pointer"
                    onClick={() => openModal(trade)}
                  >
                    <TableCell>
                      {new Date(trade.Date).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="font-mono">{trade.Ticker}</TableCell>
                    <TableCell>
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          trade.Position === "Long"
                            ? "bg-green-500/20 text-green-400"
                            : trade.Position === "Short"
                            ? "bg-red-500/20 text-red-400"
                            : "bg-muted"
                        }`}
                      >
                        {trade.Position || "-"}
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {trade.Quantity?.toLocaleString() ?? "-"}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {trade.EntryPrice?.toFixed(2) ?? "-"}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {trade.ExitPrice?.toFixed(2) ?? "-"}
                    </TableCell>
                    <TableCell
                      className={`text-right font-mono font-medium ${
                        trade.NetPnL == null
                          ? ""
                          : trade.NetPnL >= 0
                          ? "text-pnl-positive"
                          : "text-pnl-negative"
                      }`}
                    >
                      {trade.NetPnL?.toFixed(2) ?? "-"}
                    </TableCell>
                    <TableCell>
                      <div onClick={(e) => e.stopPropagation()}>
                        <Select
                          value={trade.emotion || ""}
                          onValueChange={(value) =>
                            handleTradeDetailChange(index, "emotion", value)
                          }
                          disabled={isUpdating}
                        >
                          <SelectTrigger>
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
                            <SelectItem value="disciplined">
                              Disciplined
                            </SelectItem>
                            <SelectItem value="frustrated">
                              Frustrated
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div onClick={(e) => e.stopPropagation()}>
                        <Select
                          value={trade.market_sentiment || ""}
                          onValueChange={(value) =>
                            handleTradeDetailChange(
                              index,
                              "market_sentiment",
                              value
                            )
                          }
                          disabled={isUpdating}
                        >
                          <SelectTrigger>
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
                    </TableCell>
                    <TableCell>
                      <div onClick={(e) => e.stopPropagation()}>
                        <Input
                          type="text"
                          value={trade.strategy || ""}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            handleTradeDetailChange(
                              index,
                              "strategy",
                              e.target.value
                            )
                          }
                          placeholder="e.g., Breakout"
                          disabled={isUpdating}
                          className="w-full"
                        />
                      </div>
                    </TableCell>
                    <TableCell>
                      <div onClick={(e) => e.stopPropagation()}>
                        <Textarea
                          value={trade.context || ""}
                          onChange={(
                            e: React.ChangeEvent<HTMLTextAreaElement>
                          ) =>
                            handleTradeDetailChange(
                              index,
                              "context",
                              e.target.value
                            )
                          }
                          placeholder="Notes..."
                          disabled={isUpdating}
                          className="w-full"
                          rows={1}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {trades.length > 0 && (
              <div className="p-4 flex justify-end sticky bottom-0 bg-background/80 backdrop-blur-sm border-t border-border">
                <Button
                  onClick={handleSubmitUpdates}
                  disabled={isUpdating || isLoading}
                >
                  {isUpdating && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Save Changes
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
      {/* Modal Render */}
      <TradeDetailsModal trade={selectedTrade} onClose={closeModal} />
    </div>
  );
}
