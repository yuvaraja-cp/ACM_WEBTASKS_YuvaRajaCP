const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
const ITEMS_URL = `${API_BASE}/api/items`;

function normalizeItem(row) {
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    category: row.category,
    location: row.location || 'Unassigned',
    quantity: Number(row.quantity),
    reorderLevel: Number(row.reorder_level ?? row.reorderLevel ?? 0),
    unitPrice: Number(row.unit_price ?? row.unitPrice ?? 0),
  };
}

async function parseResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }
  return data;
}

export async function fetchItems() {
  const res = await fetch(ITEMS_URL);
  const rows = await parseResponse(res);
  return rows.map(normalizeItem);
}

export async function createItem(payload) {
  const res = await fetch(ITEMS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const row = await parseResponse(res);
  return normalizeItem(row);
}

export async function updateItem(id, payload) {
  const res = await fetch(`${ITEMS_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const row = await parseResponse(res);
  return normalizeItem(row);
}

export async function deleteItem(id) {
  const res = await fetch(`${ITEMS_URL}/${id}`, {
    method: 'DELETE',
  });
  return parseResponse(res);
}