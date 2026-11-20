import React, { useState, useMemo } from 'react';
import {
  Package,
  Search,
  Plus,
  AlertTriangle,
  CheckCircle,
  X,
  Info,
  LayoutGrid,
  List,
  Sparkles,
  FlaskConical,
  Pill,
  Droplets,
} from 'lucide-react';
import { InventoryItem } from '../types/qrma';
import { sampleInventory } from '../data/mockData';
import { useToast } from './FeedbackSystem';

export const InventoryView: React.FC = () => {
  const [inventory, setInventory] = useState<InventoryItem[]>(sampleInventory);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [displayMode, setDisplayMode] = useState<'catalogue' | 'table'>('catalogue');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { showToast } = useToast();

  // New Item Form State
  const [itemName, setItemName] = useState('Cellular Energy CoQ10 100mg');
  const [category, setCategory] = useState<
    'Supplements' | 'Detox Herbal' | 'Vitamins' | 'Minerals' | 'Medical Supplies'
  >('Supplements');
  const [sku, setSKU] = useState('SKU-108');
  const [stock, setStock] = useState(50);
  const [price, setPrice] = useState(1250);
  const [unit, setUnit] = useState('bottles');

  const filteredInventory = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inventory.filter((item) => {
      const matchesSearch =
        !q || item.name.toLowerCase().includes(q) || item.sku.toLowerCase().includes(q);
      const matchesCat = categoryFilter === 'All' || item.category === categoryFilter;
      return matchesSearch && matchesCat;
    });
  }, [inventory, search, categoryFilter]);

  const handleRestock = (id: string) => {
    const target = inventory.find((i) => i.id === id);
    setInventory((prev) =>
      prev.map((item) => (item.id === id ? { ...item, stock: item.stock + 20 } : item))
    );
    if (target) {
      showToast(
        `Restocked ${target.name}`,
        `Added +20 ${target.unit} (New stock: ${target.stock + 20} ${target.unit}).`,
        'success'
      );
    }
  };

  const handleAddInventoryItem = (e: React.FormEvent) => {
    e.preventDefault();
    const nextIdx = inventory.length + 109;
    const newItem: InventoryItem = {
      id: `inv-${Date.now()}`,
      sku: sku.trim() || `SKU-${nextIdx}`,
      name: itemName.trim(),
      category,
      stock: Number(stock),
      unit: unit.trim() || 'bottles',
      price: Number(price),
      reorderLevel: 15,
    };
    setInventory((prev) => [newItem, ...prev]);
    setSKU(`SKU-${nextIdx + 1}`);
    setIsModalOpen(false);
    showToast(
      'Formulation Added to Catalogue',
      `${newItem.name} (${newItem.sku}) added with ${newItem.stock} ${newItem.unit}.`,
      'success'
    );
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'Detox Herbal':
        return <Droplets className="w-7 h-7 text-[#008631]" />;
      case 'Minerals':
        return <FlaskConical className="w-7 h-7 text-[#00ab41]" />;
      case 'Vitamins':
        return <Sparkles className="w-7 h-7 text-[#00c04b]" />;
      default:
        return <Pill className="w-7 h-7 text-[#008631]" />;
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#008631]">
            Naturopathic Formulary
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-0.5">
            Catalogue & Inventory
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
            Manage herbal supplements, trace minerals, detox formulations, and QRMA consumables.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* View Mode Switcher */}
          <div className="bg-white p-1 rounded-xl flex items-center gap-1 shadow-2xs">
            <button
              onClick={() => setDisplayMode('catalogue')}
              className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                displayMode === 'catalogue'
                  ? 'bg-[#cefad0]/70 text-[#008631]'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
              title="Catalogue Cards"
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="hidden sm:inline">Catalogue</span>
            </button>
            <button
              onClick={() => setDisplayMode('table')}
              className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                displayMode === 'table'
                  ? 'bg-[#cefad0]/70 text-[#008631]'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
              title="Inventory Table"
            >
              <List className="w-4 h-4" />
              <span className="hidden sm:inline">Table</span>
            </button>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-[#008631] hover:bg-[#00ab41] text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" /> Add Formulation
          </button>
        </div>
      </div>

      {/* Inventory Filters */}
      <div className="bento-card p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            type="text"
            placeholder="Search SKU or formulation name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-[#f3f6f4] rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#00ab41]"
          />
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold overflow-x-auto pb-1 md:pb-0">
          {['All', 'Detox Herbal', 'Supplements', 'Minerals', 'Vitamins', 'Medical Supplies'].map(
            (cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-1.5 rounded-xl whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  categoryFilter === cat
                    ? 'bg-[#008631] text-white shadow-2xs'
                    : 'bg-[#f3f6f4] text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            )
          )}
        </div>
      </div>

      {/* Reference 1 Inspired Catalogue Card Grid */}
      {displayMode === 'catalogue' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredInventory.length === 0 ? (
            <div className="col-span-full bento-card p-10 text-center text-slate-500 text-sm">
              No formulations match your search criteria.
            </div>
          ) : (
            filteredInventory.map((item) => {
              const isLowStock = item.stock <= item.reorderLevel;
              return (
                <div
                  key={item.id}
                  className="bento-card p-5 flex flex-col items-center text-center relative group hover:-translate-y-0.5 transition-all"
                >
                  {/* Top-Right Info Icon (Reference 1 Catalogue Motif) */}
                  <button
                    onClick={() =>
                      showToast(
                        `${item.name} (${item.sku})`,
                        `Category: ${item.category} • Reorder threshold: ${item.reorderLevel} ${item.unit}.`,
                        'info'
                      )
                    }
                    className="absolute top-4 right-4 text-slate-300 hover:text-[#008631] transition-colors cursor-pointer"
                    title="Formulation details"
                  >
                    <Info className="w-4 h-4" />
                  </button>

                  {/* Product Visual Vessel */}
                  <div className="w-16 h-20 rounded-2xl bg-gradient-to-b from-[#f3f6f4] to-[#cefad0]/50 flex flex-col items-center justify-center my-3 shadow-inner">
                    {getCategoryIcon(item.category)}
                  </div>

                  {/* Subtle Potency Dots (Reference 1 Rating Stars Motif) */}
                  <div className="flex items-center gap-1 my-1.5">
                    {[1, 2, 3, 4, 5].map((dot) => (
                      <span
                        key={dot}
                        className={`w-1.5 h-1.5 rounded-full ${
                          isLowStock && dot > 2 ? 'bg-amber-300' : 'bg-[#00c04b]'
                        }`}
                      />
                    ))}
                  </div>

                  <h3 className="text-sm font-bold text-[#008631] line-clamp-1 mt-1">
                    {item.name}
                  </h3>
                  <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                    {item.category} • <span className="font-mono tabular-nums">{item.sku}</span>
                  </p>

                  {/* Stock & Price Row */}
                  <div className="w-full flex items-center justify-between text-xs pt-3 mt-3 border-t border-slate-100">
                    <span
                      className={`font-mono tabular-nums font-bold ${
                        isLowStock ? 'text-rose-600' : 'text-slate-700'
                      }`}
                    >
                      {item.stock} {item.unit}
                    </span>
                    <span className="font-mono tabular-nums font-bold text-[#008631]">
                      ₱{item.price.toLocaleString()}
                    </span>
                  </div>

                  {/* Full-width Action Button (Reference 1 "Stock" Button) */}
                  <button
                    onClick={() => handleRestock(item.id)}
                    className="w-full mt-4 py-2 rounded-xl bg-[#008631] hover:bg-[#00ab41] text-white text-xs font-semibold transition-colors shadow-2xs cursor-pointer"
                  >
                    + Stock 20 {item.unit}
                  </button>
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* Clean Borderless Table View */
        <div className="bento-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f3f6f4] text-slate-500 text-[11px] font-bold">
                <tr>
                  <th className="py-3.5 px-5">SKU</th>
                  <th className="py-3.5 px-5">Product Formulation</th>
                  <th className="py-3.5 px-5">Category</th>
                  <th className="py-3.5 px-5">Current Stock</th>
                  <th className="py-3.5 px-5">Unit Price</th>
                  <th className="py-3.5 px-5">Stock Status</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredInventory.map((item) => {
                  const isLowStock = item.stock <= item.reorderLevel;
                  return (
                    <tr key={item.id} className="hover:bg-[#f3f6f4]/60 transition-colors">
                      <td className="py-4 px-5 font-mono tabular-nums text-slate-500 font-bold">
                        {item.sku}
                      </td>
                      <td className="py-4 px-5 font-bold text-slate-900">{item.name}</td>
                      <td className="py-4 px-5 text-slate-600">{item.category}</td>
                      <td className="py-4 px-5 font-mono tabular-nums font-bold text-slate-800">
                        {item.stock}{' '}
                        <span className="text-[11px] font-sans text-slate-400 font-normal">
                          {item.unit}
                        </span>
                      </td>
                      <td className="py-4 px-5 font-mono tabular-nums font-bold text-[#008631]">
                        ₱{item.price.toLocaleString()}
                      </td>
                      <td className="py-4 px-5">
                        {isLowStock ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-xl whitespace-nowrap">
                            <AlertTriangle className="w-3 h-3 text-rose-600" /> Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#008631] bg-[#cefad0]/60 px-2.5 py-1 rounded-xl whitespace-nowrap">
                            <CheckCircle className="w-3 h-3 text-[#008631]" /> In Stock
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        <button
                          onClick={() => handleRestock(item.id)}
                          className="px-3.5 py-1.5 bg-[#f3f6f4] hover:bg-[#cefad0]/60 text-[#008631] rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                        >
                          + Restock 20
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal for Adding Inventory Item */}
      {isModalOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Package className="w-5 h-5 text-[#008631]" /> Add Catalogue Item
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddInventoryItem} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Product Formulation Name *
                </label>
                <input
                  type="text"
                  required
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  className="w-full p-2.5 bg-[#f3f6f4] rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-[#00ab41]"
                  placeholder="e.g. Magnesium Glycinate 400mg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">SKU Code</label>
                  <input
                    type="text"
                    required
                    value={sku}
                    onChange={(e) => setSKU(e.target.value)}
                    className="w-full p-2.5 bg-[#f3f6f4] rounded-xl font-medium font-mono focus:outline-none focus:ring-2 focus:ring-[#00ab41]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(
                        e.target.value as
                          | 'Supplements'
                          | 'Detox Herbal'
                          | 'Vitamins'
                          | 'Minerals'
                          | 'Medical Supplies'
                      )
                    }
                    className="w-full p-2.5 bg-[#f3f6f4] rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-[#00ab41]"
                  >
                    <option value="Supplements">Supplements</option>
                    <option value="Detox Herbal">Detox Herbal</option>
                    <option value="Minerals">Minerals</option>
                    <option value="Vitamins">Vitamins</option>
                    <option value="Medical Supplies">Medical Supplies</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Initial Stock</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={stock}
                    onChange={(e) => setStock(Number(e.target.value))}
                    className="w-full p-2.5 bg-[#f3f6f4] rounded-xl font-medium font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#00ab41]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Unit</label>
                  <input
                    type="text"
                    required
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full p-2.5 bg-[#f3f6f4] rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-[#00ab41]"
                    placeholder="bottles, pcs"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Price (₱)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full p-2.5 bg-[#f3f6f4] rounded-xl font-medium font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#00ab41]"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-[#f3f6f4] hover:bg-slate-200 text-slate-700 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#008631] hover:bg-[#00ab41] text-white rounded-xl shadow-xs cursor-pointer"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
