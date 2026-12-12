import React, { useState, useEffect } from "react";
import InputField from "../common/InputField";
import SelectField from "../common/SelectField";
import { PrimaryButton } from "../ui/Button";
import { Save } from "lucide-react";
import { getAllCategories } from "../../services/categoryService";

const ProductForm = ({ initialData, onSubmit, isEdit = false, loading = false }) => {
  const [formData, setFormData] = useState({
    sku: "",
    name: "",
    description: "",
    categoryId: "",
    unitPrice: "",
    unitCost: "",
    leadTimeDays: 7,
    orderCost: 50.0,
    holdingCostRate: 0.2,
    initialStock: 0,
  });

  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchCategories();
    if (initialData) {
      setFormData({
        sku: initialData.sku || "",
        name: initialData.name || "",
        description: initialData.description || "",
        categoryId: initialData.category?.id || initialData.categoryId || "",
        unitPrice: initialData.unitPrice || "",
        unitCost: initialData.unitCost || "",
        leadTimeDays: initialData.leadTimeDays || 7,
        orderCost: initialData.orderCost || 50.0,
        holdingCostRate: initialData.holdingCostRate || 0.2,
        initialStock: initialData.currentStock || 0,
      });
    }
  }, [initialData]);

  const fetchCategories = async () => {
    try {
      const data = await getAllCategories();
      setCategories(data.map((c) => ({ value: c.id, label: c.name })));
    } catch (err) {
      console.error("Failed to load categories", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validate = () => {
    const errs = {};
    if (!formData.sku?.trim() && !isEdit) errs.sku = "SKU is required";
    if (!formData.name?.trim()) errs.name = "Product name is required";
    if (!formData.categoryId) errs.categoryId = "Category is required";
    if (!formData.unitPrice || Number(formData.unitPrice) <= 0)
      errs.unitPrice = "Valid price > 0 required";
    if (!formData.unitCost || Number(formData.unitCost) <= 0)
      errs.unitCost = "Valid cost > 0 required";
    if (!formData.leadTimeDays || Number(formData.leadTimeDays) < 1)
      errs.leadTimeDays = "Lead time min 1 day";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      ...formData,
      categoryId: Number(formData.categoryId),
      unitPrice: Number(formData.unitPrice),
      unitCost: Number(formData.unitCost),
      leadTimeDays: Number(formData.leadTimeDays),
      orderCost: Number(formData.orderCost),
      holdingCostRate: Number(formData.holdingCostRate),
      initialStock: Number(formData.initialStock || 0),
    };
    onSubmit(payload);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[14px] surface-raised p-6 sm:p-7 max-w-3xl"
    >
      <div className="mb-5 pb-4 border-b border-[var(--border-subtle)]">
        <h3 className="text-base font-semibold text-[var(--text-primary)]">
          {isEdit ? "Update SKU Parameters" : "Product & EOQ Specifications"}
        </h3>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Pricing, supplier lead time, and holding rate feed directly into EOQ calculations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
        {!isEdit && (
          <InputField
            label="Product SKU"
            name="sku"
            value={formData.sku}
            onChange={handleChange}
            placeholder="e.g. ELC-1001"
            required
            error={errors.sku}
          />
        )}
        <div className={isEdit ? "md:col-span-2" : ""}>
          <InputField
            label="Product Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Wireless Ergonomic Mouse"
            required
            error={errors.name}
          />
        </div>

        <SelectField
          label="Category"
          name="categoryId"
          value={formData.categoryId}
          onChange={handleChange}
          options={categories}
          required
          error={errors.categoryId}
        />

        <InputField
          label="Unit Selling Price (₹)"
          name="unitPrice"
          type="number"
          step="0.01"
          value={formData.unitPrice}
          onChange={handleChange}
          placeholder="0.00"
          required
          error={errors.unitPrice}
        />

        <InputField
          label="Unit Purchase Cost (₹)"
          name="unitCost"
          type="number"
          step="0.01"
          value={formData.unitCost}
          onChange={handleChange}
          placeholder="0.00"
          required
          error={errors.unitCost}
        />

        <InputField
          label="Supplier Lead Time (Days)"
          name="leadTimeDays"
          type="number"
          min="1"
          value={formData.leadTimeDays}
          onChange={handleChange}
          required
          error={errors.leadTimeDays}
        />

        <InputField
          label="Ordering / Setup Cost (₹)"
          name="orderCost"
          type="number"
          step="0.01"
          value={formData.orderCost}
          onChange={handleChange}
        />

        <InputField
          label="Holding Cost Rate (0.20 = 20%)"
          name="holdingCostRate"
          type="number"
          step="0.01"
          min="0"
          max="1"
          value={formData.holdingCostRate}
          onChange={handleChange}
        />

        {!isEdit && (
          <InputField
            label="Initial Stock Quantity"
            name="initialStock"
            type="number"
            min="0"
            value={formData.initialStock}
            onChange={handleChange}
          />
        )}
      </div>

      <div className="mt-1">
        <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)] mb-1.5">
          Description
        </label>
        <textarea
          name="description"
          rows={3}
          value={formData.description}
          onChange={handleChange}
          placeholder="Optional product specifications, hardware details, or supplier notes..."
          className="w-full px-3.5 py-2.5 bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded-[10px] text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.22)] focus:outline-none focus:border-[var(--accent-ink)] focus:ring-2 focus:ring-[var(--accent-soft)] transition-all"
        />
      </div>

      <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] flex justify-end">
        <PrimaryButton type="submit" loading={loading} icon={Save}>
          {loading ? "Saving..." : isEdit ? "Update Product" : "Create Product"}
        </PrimaryButton>
      </div>
    </form>
  );
};

export default ProductForm;
