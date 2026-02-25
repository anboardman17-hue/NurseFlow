/**
 * DATABASE CORE SERVICE: nurseflow.db initialization
 * 
 * ARCHITECTURAL ROLE:
 * This is the central persistence layer for the entire NurseFlow application. 
 * Every other service or API route that needs to read or write medical data
 * must import the 'db' instance from this file.
 * 
 * TECHNOLOGY:
 * We use 'bun:sqlite', which provides a synchronous, high-performance link
 * to our local SQLite database. This is ideal for medical edge-reporting where
 * low latency is critical.
 */

import { Database } from "bun:sqlite";

// 1. DATABASE FILE INITIALIZATION
// This command opens the 'nurseflow.db' file in the project root.
// The { create: true } flag ensures that if the file doesn't exist 
// (e.g., first run on a new station), it is created automatically.
export const db = new Database("nurseflow.db", { create: true });

// 2. SCHEMA DEFINITION (SQL DDL)
// This strictly defines the 'InventoryItem' table structure.
// CONNECTION POINT:
// - The Vue UI (InventoryManager.vue) expects objects to exactly match these keys.
// - The API routes (index.ts, [id].ts) use these column names in their SQL queries.
db.run(`
  CREATE TABLE IF NOT EXISTS InventoryItem (
    id TEXT PRIMARY KEY,                       -- Unique identifier (Generated as UUID in API)
    name TEXT NOT NULL,                        -- Human-readable name of medical supply
    category TEXT NOT NULL,                    -- Classification (e.g., PPE, Medication)
    quantity INTEGER NOT NULL,                 -- Current count (0+ required)
    unit TEXT NOT NULL,                        -- Measurement unit (e.g., 'boxes', 'vials')
    lastUpdated DATETIME DEFAULT CURRENT_TIMESTAMP -- Audit trail for standardized reporting
  )
`);
