import { useEffect, useMemo, useState } from 'react';
import { CATEGORIES } from './data/initialInventory';
import {
  createItem,
  deleteItem,
  fetchItems,
  updateItem,
} from './api/itemsApi';
import DashboardSummary from './components/DashboardSummary';
import FilterBar from './components/FilterBar';
import InventoryTable from './components/InventoryTable';
import ItemFormModal from './components/ItemFormModal';

function getItemStatus(item) {
  const qty = Number(item.quantity);
  const threshold = Number(item.reorderLevel);
  if (qty <= 0) return 'OUT_OF_STOCK';
  if (qty <= threshold) return 'LOW_STOCK';
  return 'IN_STOCK';
}

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [feedback, setFeedback] = useState(null);

  function notify(message, type = 'success') {
    setFeedback({ message, type });
  }

  async function loadInventory() {
    try {
      setLoading(true);
      const data = await fetchItems();
      setItems(data);
    } catch (err) {
      notify(err.message || 'Could not connect to backend server.', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInventory();
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        (item.location && item.location.toLowerCase().includes(q));

      const matchesCategory =
        selectedCategory === 'ALL' || item.category === selectedCategory;

      const matchesStatus =
        statusFilter === 'ALL' || getItemStatus(item) === statusFilter;

      return matchesQuery && matchesCategory && matchesStatus;
    });
  }, [items, searchQuery, selectedCategory, statusFilter]);

  function handleOpenAddModal() {
    setEditingItem(null);
    setIsModalOpen(true);
  }

  function handleOpenEditModal(item) {
    setEditingItem(item);
    setIsModalOpen(true);
  }

  function handleCloseModal() {
    setIsModalOpen(false);
    setEditingItem(null);
  }

  async function handleSaveItem(payload) {
    try {
      if (editingItem) {
        const updated = await updateItem(editingItem.id, payload);
        setItems((prev) =>
          prev.map((item) => (item.id === editingItem.id ? updated : item))
        );
        notify(`Updated "${updated.name}" (${updated.sku}).`);
      } else {
        const created = await createItem(payload);
        setItems((prev) => [created, ...prev]);
        notify(`Added "${created.name}" (${created.sku}) to database.`);
      }
      handleCloseModal();
    } catch (err) {
      notify(err.message || 'Failed to save item.', 'error');
    }
  }

  async function handleAdjustQuantity(id, delta) {
    const target = items.find((item) => item.id === id);
    if (!target) return;
    const nextQty = Math.max(0, Number(target.quantity) + delta);

    try {
      const updated = await updateItem(id, {
        ...target,
        quantity: nextQty,
      });
      setItems((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
    } catch (err) {
      notify(err.message || 'Failed to update stock quantity.', 'error');
    }
  }

  async function handleDeleteItem(item) {
    const confirmed = window.confirm(
      `Delete "${item.name}" (${item.sku}) from database?`
    );
    if (!confirmed) return;

    try {
      await deleteItem(item.id);
      setItems((prev) => prev.filter((entry) => entry.id !== item.id));
      notify(`Removed "${item.name}" (${item.sku}).`, 'info');
    } catch (err) {
      notify(err.message || 'Failed to delete item.', 'error');
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>Stock Room Manager</h1>
          <p className="subtitle">
            Track stock levels, reorder alerts, and storage locations
          </p>
        </div>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={loadInventory}
        >
          Refresh Stock
        </button>
      </header>

      {feedback && (
        <div className={`alert alert-${feedback.type}`} role="status">
          <span>{feedback.message}</span>
          <button
            type="button"
            className="alert-close"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      )}

      <main className="main-content">
        <DashboardSummary items={items} />

        <FilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          categories={CATEGORIES}
          onOpenAddModal={handleOpenAddModal}
        />

        {loading ? (
          <div className="empty-state">
            <p>Loading inventory from database...</p>
          </div>
        ) : (
          <InventoryTable
            items={filteredItems}
            onAdjustQuantity={handleAdjustQuantity}
            onEdit={handleOpenEditModal}
            onDelete={handleDeleteItem}
          />
        )}
      </main>

      <ItemFormModal
        isOpen={isModalOpen}
        editingItem={editingItem}
        categories={CATEGORIES}
        onClose={handleCloseModal}
        onSave={handleSaveItem}
      />
    </div>
  );
}