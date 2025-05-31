"use client";

import { Upload, FileSpreadsheet, AlertCircle, Loader2 } from "lucide-react";
import { useState, useTransition, useRef } from "react";
import { importCsvData, updateTradeDetails, TradeUpdateData } from "./actions"; // Import the server action
import { Button } from "@/components/ui/button"; // Assuming you have a Button component
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"; // Assuming you have Table components
import { Input } from "@/components/ui/input"; // Assuming you have an Input component
import { Textarea } from "@/components/ui/textarea"; // Assuming you have a Textarea component
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"; // Assuming you have Select components

// Define the structure for trades that are displayed and edited
interface EditableTrade {
  id: number;
  Date: string;
  Ticker: string;
  Position?: "Long" | "Short" | null;
  NetPnL?: number | null;
  emotion?: string | null;
  market_sentiment?: string | null;
  strategy?: string | null;
  context?: string | null;
}

export default function ImportPage() {
  const [isDragging, setIsDragging] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isUpdating, startUpdateTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [tradesForReview, setTradesForReview] = useState<EditableTrade[]>([]);

  const processFile = async (file: File) => {
    if (!file) {
      setFeedback({ type: "error", message: "No file selected." });
      return;
    }
    if (file.type !== "text/csv" && !file.name.toLowerCase().endsWith(".csv")) {
      setFeedback({
        type: "error",
        message: "Invalid file type. Please upload a CSV file.",
      });
      return;
    }

    setFeedback(null); // Clear previous feedback

    const reader = new FileReader();
    reader.onload = (event) => {
      const csvString = event.target?.result as string;
      if (!csvString) {
        setFeedback({ type: "error", message: "Could not read file content." });
        return;
      }
      setTradesForReview([]); // Clear previous trades
      startTransition(async () => {
        const result = await importCsvData(csvString);
        if (result.error) {
          setFeedback({ type: "error", message: result.error });
        } else if (result.success && result.importedTrades) {
          setFeedback({
            type: "success",
            message: `${result.success} (Imported ${
              result.importedCount || 0
            } trades). Please review and add missing details below.`,
          });
          // Map imported trades to EditableTrade, ensuring id is present
          const editableTrades = result.importedTrades
            .filter((trade) => trade.id !== undefined) // Ensure id is present
            .map((trade) => ({
              id: trade.id!,
              Date: trade.Date,
              Ticker: trade.Ticker,
              Position: trade.Position,
              NetPnL: trade.NetPnL,
              emotion: "", // Initialize with empty strings or defaults
              market_sentiment: "",
              strategy: "",
              context: "",
            }));
          setTradesForReview(editableTrades);
        } else if (result.success) {
          // Should not happen if importedTrades is always returned on success, but as a fallback:
          setFeedback({
            type: "success",
            message: `${result.success} (Imported ${
              result.importedCount || 0
            } trades). No trades returned for review.`,
          });
        }
      });
    };
    reader.onerror = () => {
      setFeedback({ type: "error", message: "Error reading file." });
    };
    reader.readAsText(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
    setTradesForReview([]); // Clear trades when a new file is selected
    setFeedback(null); // Clear feedback
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setTradesForReview([]); // Clear trades when a new file is selected
      setFeedback(null); // Clear feedback
      processFile(e.target.files[0]);
    }
  };

  const handleTradeDetailChange = (
    index: number,
    field: keyof EditableTrade,
    value: string | number | null | boolean // Added boolean for potential future use with e.g. checkboxes
  ) => {
    const updatedTrades = tradesForReview.map((trade, i) => {
      if (i === index) {
        // Create a new object for the updated trade to ensure immutability
        const newTrade = { ...trade };
        // Type-safe assignment for fields
        if (field === "id") {
          // id is always a number and non-null based on prior logic
          newTrade[field] =
            typeof value === "string" ? parseInt(value, 10) : (value as number);
        } else if (field === "NetPnL") {
          newTrade[field] =
            typeof value === "string"
              ? parseFloat(value)
              : (value as number | null);
        } else if (field === "Position") {
          newTrade[field] = value as "Long" | "Short" | null;
        } else if (field === "Date" || field === "Ticker") {
          // Date and Ticker are always strings and non-null
          newTrade[field] = value as string;
        } else {
          // These fields expect string or null (emotion, market_sentiment, strategy, context)
          newTrade[field] = value as string | null;
        }
        return newTrade;
      }
      return trade;
    });
    setTradesForReview(updatedTrades);
  };

  const handleSubmitUpdates = () => {
    if (tradesForReview.length === 0) {
      setFeedback({ type: "error", message: "No trades to update." });
      return;
    }

    const tradesToUpdate: TradeUpdateData[] = tradesForReview.map((trade) => ({
      id: trade.id,
      emotion: trade.emotion || null,
      market_sentiment: trade.market_sentiment || null,
      strategy: trade.strategy || null,
      context: trade.context || null,
    }));

    startUpdateTransition(async () => {
      const result = await updateTradeDetails(tradesToUpdate);
      if (result.error) {
        setFeedback({ type: "error", message: result.error });
      } else if (result.success) {
        setFeedback({ type: "success", message: result.success });
        setTradesForReview([]); // Clear the table after successful update
      }
    });
  };

  const csvHeaders =
    "Date, Ticker, EntryTime, ExitTime, Position, Quantity, EntryPrice, ExitPrice, GrossPnL, Commission, NetPnL, IV(%), PE";

  return (
    <div className="container mx-auto p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Import Trades</h1>
        <p className="text-muted-foreground mt-2">
          Import your trading history from CSV files.
        </p>
      </div>

      {/* CSV Upload */}
      <div className="glass-card p-8">
        <h2 className="text-xl font-semibold mb-6">CSV Import</h2>

        {feedback && (
          <div
            className={`mb-4 p-3 rounded-lg text-sm border ${
              feedback.type === "success"
                ? "bg-green-100/50 border-green-500/30 text-green-700"
                : "bg-destructive/10 border-destructive/20 text-destructive"
            }`}
          >
            {feedback.message}
          </div>
        )}

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
            isDragging ? "border-primary bg-primary/5" : "border-border"
          } ${isPending ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {isPending ? (
            <div className="flex flex-col items-center justify-center">
              <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
              <p className="text-lg font-medium">Processing CSV...</p>
            </div>
          ) : (
            <>
              <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-lg font-medium mb-2">
                Drop your CSV file here
              </p>
              <p className="text-sm text-muted-foreground mb-4">or</p>
              <Button onClick={handleBrowseClick} disabled={isPending}>
                Browse Files
              </Button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileInputChange}
                accept=".csv"
                className="hidden"
                disabled={isPending}
              />
            </>
          )}
        </div>

        <div className="mt-6 p-4 bg-muted/50 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
            <div className="text-sm text-muted-foreground">
              <p className="font-medium mb-1">CSV Format Requirements:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>
                  Header row must contain:{" "}
                  <code className="text-xs bg-black/10 p-1 rounded">
                    {csvHeaders}
                  </code>
                </li>
                <li>Date format: YYYY-MM-DD (e.g., 2025-05-06)</li>
                <li>Time format: HH:MM (e.g., 07:45)</li>
                <li>Position: Long or Short</li>
                <li>
                  Ensure numeric fields (Quantity, Prices, PnL, etc.) are valid
                  numbers.
                </li>
                <li>Supported formats: .csv</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Broker Connections */}
      <div className="glass-card p-8">
        <h2 className="text-xl font-semibold mb-6">Broker Connections</h2>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            { name: "Interactive Brokers", status: "available" },
            { name: "TD Ameritrade", status: "coming-soon" },
            { name: "E*TRADE", status: "coming-soon" },
            { name: "Robinhood", status: "coming-soon" },
            { name: "Alpaca", status: "available" },
            { name: "TradeStation", status: "coming-soon" },
          ].map((broker) => (
            <div
              key={broker.name}
              className={`p-4 rounded-lg border ${
                broker.status === "available"
                  ? "border-border hover:border-primary cursor-pointer"
                  : "border-border/50 opacity-50 cursor-not-allowed"
              } transition-colors`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileSpreadsheet className="h-8 w-8 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{broker.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {broker.status === "available"
                        ? "Click to connect"
                        : "Coming soon"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trades Review Table */}
      {tradesForReview.length > 0 && (
        <div className="glass-card p-8 mt-8">
          <h2 className="text-xl font-semibold mb-6">Review and Add Details</h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Ticker</TableHead>
                <TableHead>Position</TableHead>
                <TableHead>Net P&L</TableHead>
                <TableHead className="w-[120px]">Emotion</TableHead>
                <TableHead className="w-[150px]">Market Sentiment</TableHead>
                <TableHead className="w-[200px]">Strategy</TableHead>
                <TableHead className="w-[250px]">Context/Notes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tradesForReview.map((trade, index) => (
                <TableRow key={trade.id}>
                  <TableCell>{trade.Date}</TableCell>
                  <TableCell>{trade.Ticker}</TableCell>
                  <TableCell>{trade.Position}</TableCell>
                  <TableCell>{trade.NetPnL?.toFixed(2)}</TableCell>
                  <TableCell>
                    <Select
                      value={trade.emotion || ""}
                      onValueChange={(value: string) =>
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
                        <SelectItem value="disciplined">Disciplined</SelectItem>
                        <SelectItem value="frustrated">Frustrated</SelectItem>
                        {/* Add more emotions as needed */}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Select
                      value={trade.market_sentiment || ""}
                      onValueChange={(value: string) =>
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
                        {/* Add more sentiments as needed */}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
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
                      placeholder="e.g., Breakout, Mean Reversion"
                      disabled={isUpdating}
                      className="w-full"
                    />
                  </TableCell>
                  <TableCell>
                    <Textarea
                      value={trade.context || ""}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                        handleTradeDetailChange(
                          index,
                          "context",
                          e.target.value
                        )
                      }
                      placeholder="e.g., News event, technical setup"
                      disabled={isUpdating}
                      className="w-full"
                      rows={2}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="mt-6 flex justify-end">
            <Button
              onClick={handleSubmitUpdates}
              disabled={isUpdating || isPending}
            >
              {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Submit Updates
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
