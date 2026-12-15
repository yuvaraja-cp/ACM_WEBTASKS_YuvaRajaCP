import { useMemo } from 'react';

export default function DashboardSummary({ items }) {
  const stats = useMemo(() => {
    const totalSkus = items.length;
    const totalUnits = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    const lowOrOutCount = items.filter(
      (item) => Number(item.quantity) <= Number(item.reorderLevel)
    ).length;
    const totalValue = items.reduce(
      (sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0),
      0
    );

    return { totalSkus, totalUnits, lowOrOutCount, totalValue };
  }, [items]);

  return (
    <section className="stats-grid" aria-label="Inventory summary">
      <div className="stat-card">
        <span className="stat-label">Total SKUs</span>
        <strong className="stat-value">{stats.totalSkus}</strong>
      </div>
      <div className="stat-card">
        <span className="stat-label">Total Units</span>
        <strong className="stat-value">{stats.totalUnits}</strong>
      </div>
      <div className="stat-card">
        <span className="stat-label">Low / Out of Stock</span>
        <strong className="stat-value warn-text">{stats.lowOrOutCount}</strong>
      </div>
      <div className="stat-card">
        <span className="stat-label">Inventory Value</span>
        <strong className="stat-value">₹{stats.totalValue.toLocaleString('en-IN')}</strong>
      </div>
    </section>
  );
}