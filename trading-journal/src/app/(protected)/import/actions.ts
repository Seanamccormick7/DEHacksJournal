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
  Date: string; // YYYY-MM-DD
  Ticker: string;
  EntryTime?: string | null; // HH:MM or null
  ExitTime?: string | null; // HH:MM or null
  Position?: "Long" | "Short" | null;
  Quantity?: number | null;
  EntryPrice?: number | null;
  ExitPrice?: number | null;
  GrossPnL?: number | null;
  Commission?: number | null;
  NetPnL?: number | null;
  "IV(%)"?: number | null;
  PE?: number | null;
  // strategy_id, context, emotion will be null by default on CSV import
  id?: number; // Add id to be returned for later update
}

export async function importCsvData(csvString: string): Promise<{
  success?: string;
  error?: string;
  importedCount?: number;
  importedTrades?: TradeInsertData[]; // Return imported trades
}> {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    console.error("Error fetching user for CSV import:", userError);
    return { error: "User not found. Please log in again." };
  }

  console.log("Attempting import for user ID:", user.id);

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
          Date: row.Date, // Assuming YYYY-MM-DD format from CSV
          Ticker: row.Ticker,
          EntryTime: row.EntryTime || null,
          ExitTime: row.ExitTime || null,
          Position: row.Position || null,
          Quantity: row.Quantity ? parseFloat(row.Quantity) : null,
          EntryPrice: row.EntryPrice ? parseFloat(row.EntryPrice) : null,
          ExitPrice: row.ExitPrice ? parseFloat(row.ExitPrice) : null,
          GrossPnL: row.GrossPnL ? parseFloat(row.GrossPnL) : null,
          Commission: row.Commission ? parseFloat(row.Commission) : null,
          NetPnL: row.NetPnL ? parseFloat(row.NetPnL) : null,
          "IV(%)": row["IV(%)"] ? parseFloat(row["IV(%)"]) : null, // Accessing "IV(%)" correctly
          PE: row.PE ? parseFloat(row.PE) : null,
        };
      })
      .filter((trade) => trade !== null) as TradeInsertData[]; // Filter out any nulls from skipped rows

    if (tradesToInsert.length === 0) {
      return {
        error:
          "No valid trades to import after parsing. Please check CSV content and format.",
      };
    }

    const {
      error: insertError,
      count,
      data: insertedData,
    } = await supabase.from("trades").insert(tradesToInsert).select();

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
      importedTrades: insertedData || undefined, // Return the inserted trades with their IDs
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

// New server action to update trade details
export interface TradeUpdateData {
  id: number;
  emotion?: string | null;
  market_sentiment?: string | null;
  strategy?: string | null; // Assuming strategy will be a text field for now
  context?: string | null;
}

export async function updateTradeDetails(
  tradesToUpdate: TradeUpdateData[]
): Promise<{ success?: string; error?: string; updatedCount?: number }> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { error: "User not found. Please log in again." };
  }

  let updatedCount = 0;
  const errors: string[] = [];

  for (const trade of tradesToUpdate) {
    const { id, ...updateData } = trade;
    if (Object.keys(updateData).length === 0) {
      // Skip if there's nothing to update for this trade
      continue;
    }
    const { error } = await supabase
      .from("trades")
      .update(updateData)
      .eq("id", id)
      .eq("user_id", user.id); // Ensure user can only update their own trades

    if (error) {
      console.error(`Error updating trade ID ${id}:`, error);
      errors.push(`Trade ID ${id}: ${error.message}`);
    } else {
      updatedCount++;
    }
  }

  if (errors.length > 0) {
    return {
      error: `Some trades could not be updated: ${errors.join("; ")}`,
      updatedCount,
    };
  }

  if (updatedCount === 0 && tradesToUpdate.length > 0) {
    return { error: "No trade details were provided to update." };
  }

  return {
    success: `Successfully updated ${updatedCount} trades.`,
    updatedCount,
  };
}
