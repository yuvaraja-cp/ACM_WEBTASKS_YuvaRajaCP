function getStatusBadge(quantity, reorderLevel) {
  const qty = Number(quantity);
  const threshold = Number(reorderLevel);
  if (qty <= 0) {
    return { label: 'Out of Stock', className: 'badge badge-danger' };
  }
  if (qty <= threshold) {
    return { label: 'Low Stock', className: 'badge badge-warning' };
  }
  return { label: 'In Stock', className: 'badge badge-success' };
}

export default function InventoryTable({
  items,
  onAdjustQuantity,
  onEdit,
  onDelete,
}) {
  if (items.length === 0) {
    return (
      <div className="empty-state">
        <p>No inventory items match your current search or filter.</p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="inventory-table">
        <thead>
          <tr>
            <th>SKU</th>
            <th>Item Name</th>
            <th>Category</th>
            <th>Location</th>
            <th>Stock Qty</th>
            <th>Unit Price</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const status = getStatusBadge(item.quantity, item.reorderLevel);
            return (
              <tr key={item.id}>
                <td className="mono">{item.sku}</td>
                <td className="item-name">{item.name}</td>
                <td>{item.category}</td>
                <td>{item.location}</td>
                <td>
                  <div className="qty-controls">
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => onAdjustQuantity(item.id, -1)}
                      disabled={Number(item.quantity) <= 0}
                      aria-label={`Decrease quantity of ${item.name}`}
                    >
                      −
                    </button>
                    <span className="qty-number">{item.quantity}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => onAdjustQuantity(item.id, 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                    >
                      +
                    </button>
                  </div>
                </td>
                <td>₹{Number(item.unitPrice).toLocaleString('en-IN')}</td>
                <td>
                  <span className={status.className}>{status.label}</span>
                </td>
                <td>
                  <div className="row-actions">
                    <button
                      type="button"
                      className="btn btn-small btn-secondary"
                      onClick={() => onEdit(item)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-small btn-danger"
                      onClick={() => onDelete(item)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}