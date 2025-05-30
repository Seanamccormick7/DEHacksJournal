"use server";

import { createClient } from "@/app/utils/supabase/server";
import Papa from "papaparse";

interface CsvRow {
  Date: string;
  Ticker: string;
  EntryTime: string;
  ExitTime: string;
  Position: "Long" | "Short";
  Quantity: string; // PapaParse typically reads numbers as strings initially
  EntryPrice: string;
  ExitPrice: string;
  GrossPnL: string;
  Commission: string;
  NetPnL: string;
  "IV(%)": string; // Key exactly as in CSV
  PE: string;
}

// Define the type for the data we\'ll insert into Supabase
// This should align with your new Supabase \'trades\' table structure
interface TradeInsertData {
  user_id: string;
  trade_date: string; // YYYY-MM-DD
  ticker: string;
  entry_time?: string | null; // HH:MM or null
  exit_time?: string | null; // HH:MM or null
  position?: "Long" | "Short" | null;
  qty?: number | null;
  entry_px?: number | null;
  exit_px?: number | null;
  gross_pnl?: number | null;
  commission?: number | null;
  net_pnl?: number | null;
  iv_pct?: number | null;
  pe_ratio?: number | null;
  // strategy_id, context, emotion will be null by default on CSV import
}

export async function importCsvData(
  csvString: string
): Promise<{ success?: string; error?: string; importedCount?: number }> {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    console.error("Error fetching user for CSV import:", userError);
    return { error: "User not found. Please log in again." };
  }

  try {
    const parsedData = Papa.parse<CsvRow>(csvString, {
      header: true, // Use the first row as header keys
      skipEmptyLines: true,
      dynamicTyping: false, // Keep as strings initially for more control
    });

    if (parsedData.errors.length > 0) {
      console.error("CSV parsing errors:", parsedData.errors);
      return {
        error: `CSV Parsing Error: ${parsedData.errors
          .map((e) => e.message)
          .join(", ")} on row(s) ${parsedData.errors
          .map((e) => e.row)
          .join(", ")}`,
      };
    }

    if (!parsedData.data || parsedData.data.length === 0) {
      return { error: "No data found in CSV file or CSV is empty." };
    }

    // Validate headers
    const expectedHeaders = [
      "Date",
      "Ticker",
      "EntryTime",
      "ExitTime",
      "Position",
      "Quantity",
      "EntryPrice",
      "ExitPrice",
      "GrossPnL",
      "Commission",
      "NetPnL",
      "IV(%)",
      "PE",
    ];
    const actualHeaders = parsedData.meta.fields;
    if (
      !actualHeaders ||
      !expectedHeaders.every((header) => actualHeaders.includes(header))
    ) {
      const missingHeaders = expectedHeaders.filter(
        (h) => !actualHeaders?.includes(h)
      );
      return {
        error: `Missing expected CSV headers: ${missingHeaders.join(
          ", "
        )}. Found: ${actualHeaders?.join(", ")}`,
      };
    }

    const tradesToInsert: TradeInsertData[] = parsedData.data
      .map((row) => {
        // Basic check for essential data, e.g., Date and Ticker
        if (!row.Date || !row.Ticker) {
          // This row might be problematic or an empty parsed line if not skipped by skipEmptyLines properly
          // Depending on strictness, you might throw an error or log and skip
          console.warn("Skipping row due to missing Date or Ticker:", row);
          return null;
        }

        return {
          user_id: user.id,
          trade_date: row.Date, // Assuming YYYY-MM-DD format from CSV
          ticker: row.Ticker,
          entry_time: row.EntryTime || null,
          exit_time: row.ExitTime || null,
          position: row.Position || null,
          qty: row.Quantity ? parseFloat(row.Quantity) : null,
          entry_px: row.EntryPrice ? parseFloat(row.EntryPrice) : null,
          exit_px: row.ExitPrice ? parseFloat(row.ExitPrice) : null,
          gross_pnl: row.GrossPnL ? parseFloat(row.GrossPnL) : null,
          commission: row.Commission ? parseFloat(row.Commission) : null,
          net_pnl: row.NetPnL ? parseFloat(row.NetPnL) : null,
          iv_pct: row["IV(%)"] ? parseFloat(row["IV(%)"]) : null, // Accessing "IV(%)" correctly
          pe_ratio: row.PE ? parseFloat(row.PE) : null,
        };
      })
      .filter((trade) => trade !== null) as TradeInsertData[]; // Filter out any nulls from skipped rows

    if (tradesToInsert.length === 0) {
      return {
        error:
          "No valid trades to import after parsing. Please check CSV content and format.",
      };
    }

    const { error: insertError, count } = await supabase
      .from("trades")
      .insert(tradesToInsert)
      .select();

    if (insertError) {
      console.error("Supabase insert error:", insertError);
      return {
        error: `Failed to insert trades into database: ${insertError.message}`,
      };
    }

    return {
      success: `Successfully imported ${
        count ?? tradesToInsert.length
      } trades.`,
      importedCount: count ?? tradesToInsert.length,
    };
  } catch (e: unknown) {
    console.error("Unexpected error during CSV import:", e);
    let message = "An unexpected error occurred.";
    if (e instanceof Error) {
      message = e.message;
    }
    return { error: message };
  }
}
