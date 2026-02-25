/**
 * INVENTORY COLLECTION SERVICE (API)
 * 
 * ARCHITECTURAL ROLE:
 * This file serves as the gateway for the primary inventory list. 
 * It acts as the bridge between the 'InventoryItem' SQL table and the 
 * Vue-based frontend components.
 * 
 * CONSUMERS (SERVICES CONNECTED):
 * 1. InventoryManager.vue: Calls GET to populate the main table on /inventory
 * 2. DashboardSummary.vue: Calls GET to calculate metrics (Low Stock, Total Items) on /
 * 3. InventoryForm.vue: Indirectly triggers POST through child-parent empathy signals for new items.
 */

import type { APIRoute } from 'astro';
import { db } from '../../lib/db';

/**
 * FETCH ALL ITEMS (READ SERVICE)
 * Query: SELECT ... FROM InventoryItem
 * 
 * Performance Note: We sort by lastUpdated so medical staff see the 
 * most recent activity at the top of their dashboard.
 */
export const GET: APIRoute = async () => {
    try {
        const sql = 'SELECT * FROM InventoryItem ORDER BY lastUpdated DESC';
        const items = db.query(sql).all();

        return new Response(JSON.stringify(items), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });
    } catch (error) {
        console.error('[API/GET] Database Error:', error);
        return new Response(JSON.stringify({ error: 'Failed to fetch inventory from nurseflow.db' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }
};

/**
 * CREATE NEW ITEM (WRITE SERVICE)
 * Query: INSERT INTO InventoryItem ...
 * 
 * DATA FLOW:
 * 1. Vue Frontend sends Raw JSON (name, category, quantity, unit)
 * 2. This service generates a Unique ID (UUID)
 * 3. Data is persisted to nurseflow.db via raw SQL
 * 4. The updated state is returned to the UI for immediate list synchronization
 */
export const POST: APIRoute = async ({ request }) => {
    try {
        const data = await request.json();
        const id = crypto.randomUUID(); // Connection: Replaces Prisma's internal cuid()

        const insertSql = `
      INSERT INTO InventoryItem (id, name, category, quantity, unit, lastUpdated) 
      VALUES (?, ?, ?, ?, ?, ?)
    `;

        db.run(insertSql, [
            id,
            data.name,
            data.category,
            parseInt(data.quantity),
            data.unit,
            new Date().toISOString()
        ]);

        // CROSS-VERIFICATION: Immediate read back from the DB to ensure data integrity
        const newItem = db.query('SELECT * FROM InventoryItem WHERE id = ?').get(id);

        return new Response(JSON.stringify(newItem), {
            status: 201,
            headers: { 'Content-Type': 'application/json' },
        });
    } catch (error) {
        console.error('[API/POST] Database Insertion Error:', error);
        return new Response(JSON.stringify({ error: 'Failed to record entry in medical supply table' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }
};
