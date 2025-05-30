"use client";

import { Upload, FileSpreadsheet, AlertCircle } from "lucide-react";
import { useState } from "react";

export default function ImportPage() {
  const [isDragging, setIsDragging] = useState(false);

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
    // Handle file drop
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Import Trades</h1>
        <p className="text-muted-foreground mt-2">
          Import your trading history from CSV files or connect your broker
        </p>
      </div>

      {/* CSV Upload */}
      <div className="glass-card p-8">
        <h2 className="text-xl font-semibold mb-6">CSV Import</h2>

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
            isDragging ? "border-primary bg-primary/5" : "border-border"
          }`}
        >
          <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-lg font-medium mb-2">Drop your CSV file here</p>
          <p className="text-sm text-muted-foreground mb-4">or</p>
          <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
            Browse Files
          </button>
        </div>

        <div className="mt-6 p-4 bg-muted/50 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
            <div className="text-sm text-muted-foreground">
              <p className="font-medium mb-1">CSV Format Requirements:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>
                  Date, Ticker, Side (Buy/Sell), Quantity, Entry Price, Exit
                  Price
                </li>
                <li>Optional: Strategy, Notes, Commission</li>
                <li>Supported formats: .csv, .xlsx</li>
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
