import { useEffect, useMemo, useState } from 'react';
import { CATEGORIES, INITIAL_INVENTORY } from './data/initialInventory';
import DashboardSummary from './components/DashboardSummary';
import FilterBar from './components/FilterBar';
import InventoryTable from './components/InventoryTable';
import ItemFormModal from './components/ItemFormModal';

const STORAGE_KEY = 'stock_room_manager_items_v1';

function getItemStatus(item) {
  const qty = Number(item.quantity);
  const threshold = Number(item.reorderLevel);
  if (qty <= 0) return 'OUT_OF_STOCK';
  if (qty <= threshold) return 'LOW_STOCK';
  return 'IN_STOCK';
}

export default function App() {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_INVENTORY;
    } catch {
      return INITIAL_INVENTORY;
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors in restricted browser modes
    }
  }, [items]);

  function notify(message, type = 'success') {
    setFeedback({ message, type });
  }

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

  function handleSaveItem(payload) {
    if (editingItem) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingItem.id ? { ...item, ...payload } : item
        )
      );
      notify(`Updated "${payload.name}" (${payload.sku}).`);
    } else {
      const newItem = {
        id: `item-${Date.now()}`,
        ...payload,
      };
      setItems((prev) => [newItem, ...prev]);
      notify(`Added "${payload.name}" (${payload.sku}) to stock room.`);
    }
    handleCloseModal();
  }

  function handleAdjustQuantity(id, delta) {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextQty = Math.max(0, Number(item.quantity) + delta);
        return { ...item, quantity: nextQty };
      })
    );
  }

  function handleDeleteItem(item) {
    const confirmed = window.confirm(`Delete "${item.name}" (${item.sku}) from inventory?`);
    if (!confirmed) return;
    setItems((prev) => prev.filter((entry) => entry.id !== item.id));
    notify(`Removed "${item.name}" (${item.sku}).`, 'info');
  }

  function handleResetDemoData() {
    const confirmed = window.confirm('Reset inventory back to default sample items?');
    if (!confirmed) return;
    setItems(INITIAL_INVENTORY);
    notify('Restored sample stock room items.', 'info');
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>Stock Room Manager</h1>
          <p className="subtitle">Track stock levels, reorder alerts, and storage locations</p>
        </div>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={handleResetDemoData}
        >
          Reset Sample Data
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

        <InventoryTable
          items={filteredItems}
          onAdjustQuantity={handleAdjustQuantity}
          onEdit={handleOpenEditModal}
          onDelete={handleDeleteItem}
        />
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