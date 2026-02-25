/**
 * TARGETED INVENTORY ITEM SERVICE (DYNAMICAL API)
 * 
 * ARCHITECTURAL ROLE:
 * This file handles mutations focusing on specific medical supplies. 
 * It uses the 'id' parameter from the URL path (/api/inventory/[id]) to 
 * map incoming requests to specific rows in the SQL database.
 * 
 * CONSUMERS (SERVICES CONNECTED):
 * 1. InventoryManager.vue: Triggers PUT (update) when a nurse edits quantity or name.
 * 2. InventoryManager.vue: Triggers DELETE when an item is decommissioned or removed.
 */

import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';

/**
 * UPDATE SPECIFIC ITEM (MUTATION SERVICE)
 * Query: UPDATE InventoryItem ... WHERE id = ?
 * 
 * CRITICAL CONNECTION:
 * When this query executes, the 'lastUpdated' column is refreshed to the 
 * current system time. This change propagates back to the Dashboard (/) 
 * via the 'Recent Updates' counter and the global sort order.
 */
export const PUT: APIRoute = async ({ params, request }) => {
    const { id } = params;
    if (!id) return new Response(null, { status: 400 });

    try {
        const data = await request.json();

        const updateSql = `
      UPDATE InventoryItem 
      SET name = ?, category = ?, quantity = ?, unit = ?, lastUpdated = ? 
      WHERE id = ?
    `;

        db.run(updateSql, [
            data.name,
            data.category,
            parseInt(data.quantity),
            data.unit,
            new Date().toISOString(),
            id
        ]);

        // REFRESH CHECK: Fetch the updated state to provide the UI with the final server-side data.
        const updatedItem = db.query('SELECT * FROM InventoryItem WHERE id = ?').get(id);

        if (!updatedItem) {
            return new Response(JSON.stringify({ error: 'Item not found in database' }), { status: 404 });
        }

        return new Response(JSON.stringify(updatedItem), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });
    } catch (error) {
        console.error('[API/PUT] Update Error for ID ' + id, error);
        return new Response(JSON.stringify({ error: 'Failed to modify existing inventory record' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }
};

/**
 * DELETE SPECIFIC ITEM (DESTRUCTION SERVICE)
 * Query: DELETE FROM InventoryItem WHERE id = ?
 * 
 * RISK WARNING:
 * This command is final at the database level. The InventoryManager.vue 
 * component implements a browser 'confirm()' dialogue to prevent 
 * accidental execution by medical staff.
 */
export const DELETE: APIRoute = async ({ params }) => {
    const { id } = params;
    if (!id) return new Response(null, { status: 400 });

    try {
        const deleteSql = 'DELETE FROM InventoryItem WHERE id = ?';
        db.run(deleteSql, [id]);

        return new Response(null, { status: 204 });
    } catch (error) {
        console.error('[API/DELETE] Deletion Error for ID ' + id, error);
        return new Response(JSON.stringify({ error: 'Failed to remove item from the nurseflow.db audit trail' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }
};
