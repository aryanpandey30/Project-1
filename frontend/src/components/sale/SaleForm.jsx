import React, { useState, useEffect } from "react";
import { Plus, Trash2, ShoppingCart, CheckCircle2 } from "lucide-react";
import InputField from "../common/InputField";
import SelectField from "../common/SelectField";
import { PrimaryButton, SecondaryButton, IconButton } from "../ui/Button";
import { Money } from "../ui/Display";
import { getAllProducts } from "../../services/productService";
import { formatInputDate } from "../../lib/format";

const SaleForm = ({ onSubmit, loading = false }) => {
  const [saleDate, setSaleDate] = useState(() => formatInputDate(new Date()));
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState([
    { productId: "", quantity: 1, unitPrice: 0, maxStock: 0 },
  ]);
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const data = await getAllProducts();
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load products", err);
    }
  };

  const handleProductChange = (index, productId) => {
    const selected = products.find((p) => String(p.id) === String(productId));
    const newItems = [...items];
    newItems[index] = {
      productId: Number(productId),
      quantity: 1,
      unitPrice: selected ? Number(selected.unitPrice) : 0,
      maxStock: selected ? Number(selected.currentStock) : 0,
    };
    setItems(newItems);
  };

  const handleQuantityChange = (index, qty) => {
    const newItems = [...items];
    newItems[index].quantity = Number(qty);
    setItems(newItems);
  };

  const addItemRow = () => {
    setItems([...items, { productId: "", quantity: 1, unitPrice: 0, maxStock: 0 }]);
  };

  const removeItemRow = (index) => {
    if (items.length === 1) return;
    setItems(items.filter((_, idx) => idx !== index));
  };

  const calculateTotal = () => {
    return items.reduce((acc, it) => acc + it.unitPrice * (it.quantity || 0), 0);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    for (const it of items) {
      if (!it.productId) {
        setError("Please select a product for all line items");
        return;
      }
      if (!it.quantity || it.quantity < 1) {
        setError("Quantity must be at least 1");
        return;
      }
      if (it.quantity > it.maxStock) {
        setError(`Quantity (${it.quantity}) exceeds available stock (${it.maxStock})`);
        return;
      }
    }

    onSubmit({
      saleDate,
      notes,
      items: items.map((it) => ({
        productId: it.productId,
        quantity: it.quantity,
        unitPrice: it.unitPrice,
      })),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[14px] surface-raised p-6 sm:p-7 max-w-3xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <InputField
          label="Transaction Date"
          type="date"
          value={saleDate}
          onChange={(e) => setSaleDate(e.target.value)}
          required
        />
        <InputField
          label="Reference / Customer Notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="e.g. Retail POS Walk-in, Client order..."
        />
      </div>

      <div className="border-t border-[var(--border-subtle)] pt-5 mb-5">
        <div className="flex justify-between items-center mb-3.5">
          <h4 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <ShoppingCart size={15} strokeWidth={1.5} className="text-[var(--status-overstock)]" />
            Order Line Items
          </h4>
          <SecondaryButton size="sm" icon={Plus} onClick={addItemRow}>
            Add Item
          </SecondaryButton>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-[10px] bg-rose-400/10 border border-rose-400/30 text-[var(--status-critical)] text-xs font-medium">
            {error}
          </div>
        )}

        <div className="space-y-3">
          {items.map((row, idx) => (
            <div
              key={idx}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-3.5 rounded-[10px] bg-[var(--bg-base)] border border-[var(--border-subtle)]"
            >
              <div className="flex-1 min-w-0">
                <SelectField
                  name={`prod-${idx}`}
                  value={row.productId}
                  onChange={(e) => handleProductChange(idx, e.target.value)}
                  options={products.map((p) => ({
                    value: p.id,
                    label: `${p.sku} - ${p.name} (Stock: ${p.currentStock})`,
                  }))}
                  placeholder="Select Product..."
                  className="mb-0"
                />
              </div>

              <div className="w-full sm:w-24">
                <InputField
                  name={`qty-${idx}`}
                  type="number"
                  min="1"
                  max={row.maxStock || 9999}
                  value={row.quantity}
                  onChange={(e) => handleQuantityChange(idx, e.target.value)}
                  placeholder="Qty"
                  className="mb-0"
                />
              </div>

              <div className="w-full sm:w-28 text-right num-table font-semibold text-[var(--text-primary)]">
                <Money value={row.unitPrice * (row.quantity || 0)} />
              </div>

              <IconButton
                size="sm"
                variant="danger"
                title="Remove row"
                onClick={() => removeItemRow(idx)}
                disabled={items.length === 1}
              >
                <Trash2 size={14} strokeWidth={1.5} />
              </IconButton>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-[var(--border-subtle)] pt-5 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
          <span className="micro-label block">Order Grand Total</span>
          <Money
            value={calculateTotal()}
            className="text-[28px] sm:text-[32px] leading-[36px] font-semibold tracking-[-0.02em] text-[var(--accent-ink)]"
          />
        </div>

        <PrimaryButton type="submit" loading={loading} icon={CheckCircle2}>
          {loading ? "Recording..." : "Complete & Deduct Stock"}
        </PrimaryButton>
      </div>
    </form>
  );
};

export default SaleForm;
