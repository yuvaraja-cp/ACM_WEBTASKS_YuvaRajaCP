import { useEffect, useState } from 'react';

const EMPTY_FORM = {
  sku: '',
  name: '',
  category: 'Electronics',
  location: '',
  quantity: '0',
  reorderLevel: '5',
  unitPrice: '0',
};

export default function ItemFormModal({
  isOpen,
  editingItem,
  categories,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingItem) {
      setForm({
        sku: editingItem.sku,
        name: editingItem.name,
        category: editingItem.category,
        location: editingItem.location || '',
        quantity: String(editingItem.quantity),
        reorderLevel: String(editingItem.reorderLevel),
        unitPrice: String(editingItem.unitPrice),
      });
    } else {
      setForm({
        ...EMPTY_FORM,
        category: categories[0] || 'Electronics',
      });
    }
    setErrors({});
  }, [editingItem, categories, isOpen]);

  if (!isOpen) return null;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }

  function validate() {
    const nextErrors = {};
    if (!form.sku.trim()) nextErrors.sku = 'SKU code is required.';
    if (!form.name.trim()) nextErrors.name = 'Item name is required.';

    const qty = Number(form.quantity);
    if (form.quantity === '' || !Number.isInteger(qty) || qty < 0) {
      nextErrors.quantity = 'Quantity must be a whole number (0 or more).';
    }

    const reorder = Number(form.reorderLevel);
    if (form.reorderLevel === '' || !Number.isInteger(reorder) || reorder < 0) {
      nextErrors.reorderLevel = 'Reorder level must be a whole number (0 or more).';
    }

    const price = Number(form.unitPrice);
    if (form.unitPrice === '' || Number.isNaN(price) || price < 0) {
      nextErrors.unitPrice = 'Unit price must be 0 or greater.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    onSave({
      sku: form.sku.trim().toUpperCase(),
      name: form.name.trim(),
      category: form.category,
      location: form.location.trim() || 'Unassigned',
      quantity: Number(form.quantity),
      reorderLevel: Number(form.reorderLevel),
      unitPrice: Number(form.unitPrice),
    });
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-header">
          <h2>{editingItem ? 'Edit Inventory Item' : 'Add Inventory Item'}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="form-grid">
          <div className="form-field">
            <label htmlFor="sku">SKU Code *</label>
            <input
              id="sku"
              name="sku"
              type="text"
              className="input"
              placeholder="e.g. ELEC-105"
              value={form.sku}
              onChange={handleChange}
            />
            {errors.sku && <span className="error-text">{errors.sku}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="name">Item Name *</label>
            <input
              id="name"
              name="name"
              type="text"
              className="input"
              placeholder="e.g. ESP32 Dev Module"
              value={form.name}
              onChange={handleChange}
            />
            {errors.name && <span className="error-text">{errors.name}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              name="category"
              className="select"
              value={form.category}
              onChange={handleChange}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="location">Storage Location</label>
            <input
              id="location"
              name="location"
              type="text"
              className="input"
              placeholder="e.g. Rack A2"
              value={form.location}
              onChange={handleChange}
            />
          </div>

          <div className="form-field">
            <label htmlFor="quantity">Stock Quantity *</label>
            <input
              id="quantity"
              name="quantity"
              type="number"
              min="0"
              step="1"
              className="input"
              value={form.quantity}
              onChange={handleChange}
            />
            {errors.quantity && <span className="error-text">{errors.quantity}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="reorderLevel">Reorder Threshold *</label>
            <input
              id="reorderLevel"
              name="reorderLevel"
              type="number"
              min="0"
              step="1"
              className="input"
              value={form.reorderLevel}
              onChange={handleChange}
            />
            {errors.reorderLevel && <span className="error-text">{errors.reorderLevel}</span>}
          </div>

          <div className="form-field form-span-2">
            <label htmlFor="unitPrice">Unit Price (₹) *</label>
            <input
              id="unitPrice"
              name="unitPrice"
              type="number"
              min="0"
              step="0.01"
              className="input"
              value={form.unitPrice}
              onChange={handleChange}
            />
            {errors.unitPrice && <span className="error-text">{errors.unitPrice}</span>}
          </div>

          <div className="modal-actions form-span-2">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingItem ? 'Save Changes' : 'Create Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}