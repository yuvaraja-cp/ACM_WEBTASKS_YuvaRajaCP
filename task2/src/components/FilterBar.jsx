export default function FilterBar({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  statusFilter,
  onStatusChange,
  categories,
  onOpenAddModal,
}) {
  return (
    <section className="toolbar" aria-label="Search and filter inventory">
      <input
        type="text"
        className="input search-input"
        placeholder="Search by item name, SKU, or rack/bin..."
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
      />

      <select
        className="select"
        value={selectedCategory}
        onChange={(e) => onCategoryChange(e.target.value)}
        aria-label="Filter by category"
      >
        <option value="ALL">All Categories</option>
        {categories.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>

      <select
        className="select"
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value)}
        aria-label="Filter by stock status"
      >
        <option value="ALL">All Statuses</option>
        <option value="IN_STOCK">In Stock</option>
        <option value="LOW_STOCK">Low Stock</option>
        <option value="OUT_OF_STOCK">Out of Stock</option>
      </select>

      <button type="button" className="btn btn-primary" onClick={onOpenAddModal}>
        + Add Item
      </button>
    </section>
  );
}