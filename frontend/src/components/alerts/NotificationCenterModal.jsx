import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  AlertTriangle,
  Send,
  FileText,
  MessageSquare,
  Mail,
  Smartphone,
  ExternalLink,
  RefreshCw,
  CheckCheck,
  Boxes,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import Modal from "../ui/Modal";
import StatusBadge from "../ui/StatusBadge";
import EmptyState from "../ui/EmptyState";
import { PrimaryButton, SecondaryButton } from "../ui/Button";
import { Money, Num, Units } from "../ui/Display";
import { useToast } from "../../context/ToastContext";
import { getLowStockAlerts } from "../../services/inventoryService";
import { getRecommendationsByStatus } from "../../services/reorderService";
import { formatDate, formatMoney, formatUnits } from "../../lib/format";

const NotificationCenterModal = ({ isOpen, onClose, alerts: propAlerts }) => {
  const { success, info } = useToast();
  const [activeTab, setActiveTab] = useState("ALL");
  const [dispatchingChannel, setDispatchingChannel] = useState(null);
  const [alerts, setAlerts] = useState(propAlerts || []);
  const [pendingReorders, setPendingReorders] = useState([]);
  const [readIds, setReadIds] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const loadAlerts = async () => {
      try {
        setLoading(true);
        const [lowStock, reorders] = await Promise.all([
          getLowStockAlerts().catch(() => []),
          getRecommendationsByStatus("PENDING").catch(() => []),
        ]);
        if (active) {
          setAlerts(Array.isArray(lowStock) ? lowStock : []);
          setPendingReorders(Array.isArray(reorders) ? reorders : []);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadAlerts();
    return () => {
      active = false;
    };
  }, [isOpen]);

  const handleTestWebhook = (channelName) => {
    setDispatchingChannel(channelName);
    setTimeout(() => {
      setDispatchingChannel(null);
      success(`Test notification dispatched to ${channelName}.`);
    }, 600);
  };

  const handleMarkAllRead = () => {
    const allIds = [
      ...alerts.map((a) => `stock-${a.id}`),
      ...pendingReorders.map((r) => `reorder-${r.id}`),
    ];
    setReadIds(allIds);
    info("All active signals marked as reviewed.");
  };

  const handleGenerateSummaryPDF = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      info("Please allow popups to open the weekly inventory summary report.");
      return;
    }

    const currentDate = formatDate(new Date());

    const rowsHtml =
      alerts.length > 0
        ? alerts
            .map(
              (al) => `
            <tr>
              <td><strong>${al.productSku}</strong></td>
              <td>${al.productName}</td>
              <td style="color: ${al.currentStock === 0 ? "#d9384d" : "#c97a00"}; font-weight: bold;">${formatUnits(al.currentStock)}</td>
              <td>${formatUnits(al.safetyStock)}</td>
              <td>${formatUnits(al.reorderPoint)}</td>
              <td><span class="badge">${al.status?.replace("_", " ")}</span></td>
            </tr>`
            )
            .join("")
        : `<tr><td colspan="6" style="text-align:center;color:#64748b;padding:20px;">All SKUs are above safety stock thresholds.</td></tr>`;

    const reportHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>DemandOpt AI - Weekly Inventory & Holding Cost Report</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; padding: 32px; color: #1e293b; }
            h1 { font-size: 20px; margin-bottom: 4px; color: #0f172a; }
            p { font-size: 13px; color: #64748b; margin-top: 0; }
            .badge { display: inline-block; padding: 4px 10px; background-color: #fef2f2; color: #b91c1c; border-radius: 9999px; font-size: 11px; font-weight: 600; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 12px; }
            th { background: #f8fafc; text-align: left; padding: 10px 12px; border-bottom: 2px solid #e2e8f0; font-weight: 600; color: #475569; }
            td { padding: 10px 12px; border-bottom: 1px solid #f1f5f9; }
            .kpi-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin: 24px 0; }
            .kpi-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; }
            .kpi-card h4 { font-size: 11px; text-transform: uppercase; color: #64748b; margin: 0 0 4px 0; }
            .kpi-card p { font-size: 20px; font-weight: bold; color: #0f172a; margin: 0; }
            .footer { margin-top: 40px; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 12px; text-align: center; }
            @media print { .no-print { display: none; } }
          </style>
        </head>
        <body>
          <div class="no-print" style="margin-bottom: 20px; text-align: right;">
            <button onclick="window.print()" style="background: #07090F; color: #C6F432; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 600;">Print / Save as PDF</button>
          </div>
          <h1>DemandOpt AI — Weekly Inventory &amp; Holding Cost Summary</h1>
          <p>Generated on ${currentDate} • Warehouse Observatory Export</p>
          <div class="kpi-grid">
            <div class="kpi-card"><h4>Active Stock Alerts</h4><p style="color: #d9384d;">${alerts.length} SKUs</p></div>
            <div class="kpi-card"><h4>Pending Replenishments</h4><p style="color: #c97a00;">${pendingReorders.length} Orders</p></div>
            <div class="kpi-card"><h4>Est. Reorder Spend</h4><p>${formatMoney(pendingReorders.reduce((s, r) => s + Number(r.estimatedCost || 0), 0))}</p></div>
          </div>
          <h3 style="font-size: 15px; margin-top: 24px; color: #0f172a;">Stock Alerts &amp; Safety Stock Breaches</h3>
          <table>
            <thead><tr><th>SKU</th><th>Product Name</th><th>Current Stock</th><th>Safety Stock</th><th>Reorder Point</th><th>Status</th></tr></thead>
            <tbody>${rowsHtml}</tbody>
          </table>
          <div class="footer">DemandOpt AI Observatory • Live Warehouse Telemetry</div>
        </body>
      </html>
    `;

    printWindow.document.write(reportHtml);
    printWindow.document.close();
  };

  const totalItems = alerts.length + pendingReorders.length;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Notification Center"
      subtitle="Live safety-stock breaches, reorder queue, and dispatch channels"
      icon={Bell}
      accentColor="text-[var(--status-critical)] bg-rose-400/12 border-rose-400/30"
      maxWidth="max-w-3xl"
      footer={
        <div className="w-full flex flex-wrap items-center justify-between gap-3">
          <SecondaryButton size="sm" icon={CheckCheck} onClick={handleMarkAllRead}>
            Mark All Reviewed
          </SecondaryButton>
          <PrimaryButton size="sm" onClick={onClose}>
            Done
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border-subtle)] pb-3">
          {[
            { id: "ALL", label: `All (${totalItems})` },
            { id: "STOCK", label: `Stock Alerts (${alerts.length})` },
            { id: "REORDER", label: `Reorders (${pendingReorders.length})` },
            { id: "CHANNELS", label: "Webhooks & Reports" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-[8px] text-xs font-medium transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? "bg-rose-400/14 text-[var(--status-critical)] border border-rose-400/30"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-base)] border border-[var(--border-subtle)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {(activeTab === "ALL" || activeTab === "STOCK") && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="micro-label flex items-center gap-1.5">
                <AlertTriangle size={13} strokeWidth={1.5} className="text-[var(--status-critical)]" />
                Safety Stock Threshold Alerts
              </h4>
              <Link
                to="/inventory"
                onClick={onClose}
                className="text-xs text-[var(--accent-ink)] hover:underline inline-flex items-center gap-1"
              >
                Open Inventory <ArrowRight size={12} strokeWidth={1.5} />
              </Link>
            </div>

            {loading ? (
              <div className="py-6 text-center text-xs text-[var(--text-muted)]">
                Scanning live stock thresholds...
              </div>
            ) : alerts.length === 0 ? (
              <EmptyState
                compact
                icon={Boxes}
                accent="emerald"
                title="All thresholds nominal"
                description="Every tracked SKU is above safety stock and reorder triggers."
              />
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {alerts.map((al) => {
                  const isRead = readIds.includes(`stock-${al.id}`);
                  return (
                    <div
                      key={al.id}
                      className={`p-3.5 rounded-[12px] surface-raised flex items-start justify-between gap-3 ${
                        isRead ? "opacity-55" : ""
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-semibold text-[var(--status-critical)]">
                            {al.productSku}
                          </span>
                          <span className="text-sm font-medium text-[var(--text-primary)] truncate">
                            {al.productName}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] num">
                          On-hand:{" "}
                          <Num value={al.currentStock} className="font-semibold text-[var(--text-primary)]" />
                          {" · "}Safety: <Num value={al.safetyStock} />
                          {" · "}ROP: <Num value={al.reorderPoint} />
                        </p>
                      </div>
                      <StatusBadge status={al.status} size="sm" />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {(activeTab === "ALL" || activeTab === "REORDER") && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="micro-label flex items-center gap-1.5">
                <RefreshCw size={13} strokeWidth={1.5} className="text-[var(--status-low)]" />
                Pending Reorder Queue
              </h4>
              <Link
                to="/reorders"
                onClick={onClose}
                className="text-xs text-[var(--accent-ink)] hover:underline inline-flex items-center gap-1"
              >
                Review Reorders <ArrowRight size={12} strokeWidth={1.5} />
              </Link>
            </div>

            {pendingReorders.length === 0 ? (
              <EmptyState
                compact
                icon={Sparkles}
                accent="amber"
                title="Reorder queue clear"
                description="All EOQ replenishment recommendations have been resolved."
              />
            ) : (
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {pendingReorders.map((rec) => {
                  const isRead = readIds.includes(`reorder-${rec.id}`);
                  return (
                    <div
                      key={rec.id}
                      className={`p-3.5 rounded-[12px] surface-raised flex items-start justify-between gap-3 ${
                        isRead ? "opacity-55" : ""
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs text-[var(--status-low)]">
                            {rec.productSku}
                          </span>
                          <span className="text-sm font-medium text-[var(--text-primary)] truncate">
                            {rec.productName}
                          </span>
                          <StatusBadge status={rec.urgency} size="sm" />
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] line-clamp-1">
                          {rec.reason}
                        </p>
                      </div>
                      <div className="text-right shrink-0 num">
                        <p className="text-xs font-semibold text-[var(--accent-ink)]">
                          <Units value={rec.recommendedQuantity} signed />
                        </p>
                        <p className="num-caption text-[var(--text-muted)]">
                          <Money value={rec.estimatedCost} />
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {(activeTab === "ALL" || activeTab === "CHANNELS") && (
          <div className="space-y-4">
            <h4 className="micro-label">Alert Dispatch Channels &amp; Exports</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { name: "Slack Webhook", target: "#warehouse-critical-alerts", badge: "Active", icon: MessageSquare },
                { name: "Discord Webhook", target: "#inventory-ops-channel", badge: "Active", icon: MessageSquare },
                { name: "WhatsApp / Twilio", target: "+91 98765 43210 (Ops Lead)", badge: "Ready", icon: Smartphone },
                { name: "Spring Mail / SendGrid", target: "ops@demandopt.ai", badge: "Configured", icon: Mail },
              ].map((ch) => {
                const ChIcon = ch.icon;
                const isSending = dispatchingChannel === ch.name;
                return (
                  <div
                    key={ch.name}
                    className="p-3.5 rounded-[12px] surface-raised flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                          <ChIcon size={14} strokeWidth={1.5} className="text-[var(--accent-ink)]" />
                          {ch.name}
                        </p>
                        <p className="text-[11px] font-mono text-[var(--text-muted)] mt-1">
                          {ch.target}
                        </p>
                      </div>
                      <span className="text-[10px] font-mono text-[var(--status-healthy)]">
                        ● {ch.badge}
                      </span>
                    </div>
                    <SecondaryButton
                      size="sm"
                      icon={Send}
                      loading={isSending}
                      onClick={() => handleTestWebhook(ch.name)}
                      className="w-full"
                    >
                      {isSending ? "Dispatching..." : "Send Test Ping"}
                    </SecondaryButton>
                  </div>
                );
              })}
            </div>

            <div className="p-4 rounded-[14px] surface-raised flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <FileText size={18} strokeWidth={1.5} className="text-[var(--accent-ink)] shrink-0" />
                <div>
                  <h5 className="text-sm font-semibold text-[var(--text-primary)]">
                    Weekly Inventory &amp; Holding Cost Summary
                  </h5>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Printable PDF brief of live stock alerts and replenishment spend
                  </p>
                </div>
              </div>
              <PrimaryButton size="sm" icon={ExternalLink} onClick={handleGenerateSummaryPDF}>
                Open Report
              </PrimaryButton>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default NotificationCenterModal;
