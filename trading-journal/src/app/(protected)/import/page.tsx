"use client";

import { Upload, FileSpreadsheet, AlertCircle, Loader2 } from "lucide-react";
import { useState, useTransition, useRef } from "react";
import { importCsvData } from "./actions"; // Import the server action
import { Button } from "@/components/ui/button"; // Assuming you have a Button component

export default function ImportPage() {
  const [isDragging, setIsDragging] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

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
      startTransition(async () => {
        const result = await importCsvData(csvString);
        if (result.error) {
          setFeedback({ type: "error", message: result.error });
        } else if (result.success) {
          setFeedback({
            type: "success",
            message: `${result.success} (Imported ${
              result.importedCount || 0
            } trades)`,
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
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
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
    </div>
  );
}
