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
          ? "text-[#FF647C] bg-[#FF647C]/12 border-[#FF647C]/25"
          : "text-[#FFB84D] bg-[#FFB84D]/12 border-[#FFB84D]/25"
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
      <p className="text-sm text-[#9BA6BD] leading-relaxed">{description}</p>
    </Modal>
  );
};

export default ConfirmDialog;
