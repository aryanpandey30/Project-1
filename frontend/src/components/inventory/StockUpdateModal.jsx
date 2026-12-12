import React, { useState, useEffect } from "react";
import { Boxes, Save } from "lucide-react";
import Modal from "../ui/Modal";
import InputField from "../common/InputField";
import SelectField from "../common/SelectField";
import StatusBadge from "../ui/StatusBadge";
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
      accentColor="text-[#26D99A] bg-[#26D99A]/12 border-[#26D99A]/25"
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
        <div className="p-3.5 rounded-[12px] bg-[#0D1222] border border-white/[0.075] flex items-center justify-between gap-3">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-[#69758D] block">
              Current Stock
            </span>
            <span className="text-lg font-mono font-semibold text-[#F4F5FF] tabular-nums">
              {item.currentStock} units
            </span>
          </div>
          <div className="text-right">
            <span className="text-[11px] uppercase tracking-wider text-[#69758D] block mb-1">
              Projected
            </span>
            <span className="text-sm font-mono font-semibold text-[#26D99A] tabular-nums">
              {projectedStock} units
            </span>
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
