import React from "react";
import { AlertTriangle } from "lucide-react";
import Modal from "./Modal";
import { PrimaryButton, SecondaryButton } from "./Button";

const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Action",
  description = "Are you sure you want to proceed?",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  loading = false,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      icon={AlertTriangle}
      accentColor={
        variant === "danger"
          ? "text-[var(--status-critical)] bg-rose-400/12 border-rose-400/30"
          : "text-[var(--status-low)] bg-amber-400/12 border-amber-400/30"
      }
      maxWidth="max-w-md"
      footer={
        <>
          <SecondaryButton size="sm" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </SecondaryButton>
          <PrimaryButton
            size="sm"
            variant={variant === "danger" ? "danger" : "primary"}
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </PrimaryButton>
        </>
      }
    >
      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{description}</p>
    </Modal>
  );
};

export default ConfirmDialog;
