import React, { useState, useEffect } from "react";
import { Boxes, Save } from "lucide-react";
import Modal from "../ui/Modal";
import InputField from "../common/InputField";
import SelectField from "../common/SelectField";
import StatusBadge from "../ui/StatusBadge";
import { Units } from "../ui/Display";
import { PrimaryButton, SecondaryButton } from "../ui/Button";

const StockUpdateModal = ({ item, isOpen, onClose, onSave }) => {
  const [adjustmentType, setAdjustmentType] = useState("RESTOCK");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setAdjustmentType("RESTOCK");
      setQuantity("");
      setReason("");
      setError("");
    }
  }, [isOpen, item]);

  if (!item) return null;

  const qtyNum = Number(quantity || 0);
  const delta = adjustmentType === "DAMAGE" ? -qtyNum : qtyNum;
  const projectedStock = Math.max(0, Number(item.currentStock || 0) + (qtyNum > 0 ? delta : 0));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!qtyNum || qtyNum <= 0) {
      setError("Please enter a valid positive quantity");
      return;
    }

    try {
      setSaving(true);
      await onSave({
        productId: item.productId,
        quantityChange: delta,
        adjustmentType,
        reason,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Adjust Inventory Stock"
      subtitle={`${item.productSku} · ${item.productName}`}
      icon={Boxes}
      accentColor="text-[var(--status-healthy)] bg-emerald-400/12 border-emerald-400/30"
      maxWidth="max-w-md"
      footer={
        <>
          <SecondaryButton size="sm" onClick={onClose} disabled={saving}>
            Cancel
          </SecondaryButton>
          <PrimaryButton
            size="sm"
            variant="emerald"
            icon={Save}
            loading={saving}
            onClick={handleSubmit}
          >
            Apply Adjustment
          </PrimaryButton>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3.5 rounded-[10px] surface-raised flex items-center justify-between gap-3">
          <div>
            <span className="micro-label block">Current Stock</span>
            <Units
              value={item.currentStock}
              className="text-lg font-semibold text-[var(--text-primary)]"
            />
          </div>
          <div className="text-right">
            <span className="micro-label block mb-0.5">Projected</span>
            <Units
              value={projectedStock}
              className="text-sm font-semibold text-[var(--status-healthy)]"
            />
          </div>
          <StatusBadge status={item.status} size="sm" />
        </div>

        <SelectField
          label="Adjustment Type"
          value={adjustmentType}
          onChange={(e) => setAdjustmentType(e.target.value)}
          options={[
            { value: "RESTOCK", label: "Restock / Received Purchase Order (+)" },
            { value: "RETURN", label: "Customer Return (+)" },
            { value: "DAMAGE", label: "Damaged / Scrapped / Expired (-)" },
            { value: "INVENTORY_COUNT", label: "Physical Count Adjustment (+)" },
          ]}
        />

        <InputField
          label="Quantity"
          type="number"
          min="1"
          value={quantity}
          onChange={(e) => {
            setQuantity(e.target.value);
            setError("");
          }}
          placeholder="e.g. 25"
          required
          error={error}
        />

        <InputField
          label="Reason / Reference Note"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="e.g. PO-8493 delivered, physical audit..."
          className="mb-0"
        />
      </form>
    </Modal>
  );
};

export default StockUpdateModal;
