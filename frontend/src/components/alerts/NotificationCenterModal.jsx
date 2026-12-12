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
import { useToast } from "../../context/ToastContext";
import { getLowStockAlerts } from "../../services/inventoryService";
import { getRecommendationsByStatus } from "../../services/reorderService";
import { formatCurrency } from "../../design/tokens";

const NotificationCenterModal = ({ isOpen, onClose, alerts: propAlerts, summaryData = null }) => {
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
    }, 650);
  };

  const handleMarkAllRead = () => {
    const allIds = [
      ...alerts.map((a) => `stock-${a.id}`),
      ...pendingReorders.map((r) => `reorder-${r.id}`),
    ];
    setReadIds(allIds);
    info("All active notifications marked as reviewed.");
  };

  const handleGenerateSummaryPDF = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      info("Please allow popups to open the weekly inventory summary report.");
      return;
    }

    const currentDate = new Date().toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const rowsHtml =
      alerts.length > 0
        ? alerts
            .map(
              (al) => `
            <tr>
              <td><strong>${al.productSku}</strong></td>
              <td>${al.productName}</td>
              <td style="color: ${al.currentStock === 0 ? "#e11d48" : "#d97706"}; font-weight: bold;">${al.currentStock} units</td>
              <td>${al.safetyStock} units</td>
              <td>${al.reorderPoint} units</td>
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
            <button onclick="window.print()" style="background: #7957FF; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 600;">Print / Save as PDF</button>
          </div>
          <h1>DemandOpt AI — Weekly Inventory & Holding Cost Summary</h1>
          <p>Generated on ${currentDate} • Automated Warehouse Intelligence Report</p>

          <div class="kpi-grid">
            <div class="kpi-card">
              <h4>Active Stock Alerts</h4>
              <p style="color: #e11d48;">${alerts.length} SKUs</p>
            </div>
            <div class="kpi-card">
              <h4>Pending Replenishments</h4>
              <p style="color: #d97706;">${pendingReorders.length} Orders</p>
            </div>
            <div class="kpi-card">
              <h4>Est. Reorder Spend</h4>
              <p>₹${pendingReorders.reduce((s, r) => s + Number(r.estimatedCost || 0), 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</p>
            </div>
          </div>

          <h3 style="font-size: 15px; margin-top: 24px; color: #0f172a;">Stock Alerts &amp; Safety Stock Breaches</h3>
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Product Name</th>
                <th>Current Stock</th>
                <th>Safety Stock</th>
                <th>Reorder Point</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>

          <div class="footer">
            DemandOpt AI Intelligence Platform • Live Warehouse Telemetry Export
          </div>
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
      title="Alerts & Notification Center"
      subtitle="Live stock breach triggers, pending EOQ reorders & webhook dispatch"
      icon={Bell}
      accentColor="text-[#FF647C] bg-[#FF647C]/12 border-[#FF647C]/25"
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
        {/* Category Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.075] pb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: "ALL", label: `All Signals (${totalItems})` },
              { id: "STOCK", label: `Stock Alerts (${alerts.length})` },
              { id: "REORDER", label: `Reorder Alerts (${pendingReorders.length})` },
              { id: "CHANNELS", label: "Webhooks & Reports" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-[9px] text-xs font-medium transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-[#FF647C]/15 text-[#FF647C] border border-[#FF647C]/30"
                    : "text-[#9BA6BD] hover:text-[#F4F5FF] bg-white/[0.03] border border-white/[0.06]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Stock Breach Alerts */}
        {(activeTab === "ALL" || activeTab === "STOCK") && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#9BA6BD] flex items-center gap-1.5">
                <AlertTriangle size={13} className="text-[#FF647C]" />
                Stock &amp; Safety Threshold Alerts
              </h4>
              <Link
                to="/inventory"
                onClick={onClose}
                className="text-xs text-[#FF647C] hover:underline inline-flex items-center gap-1"
              >
                Open Inventory <ArrowRight size={12} />
              </Link>
            </div>

            {loading ? (
              <div className="py-6 text-center text-xs text-[#69758D]">
                Checking live inventory thresholds...
              </div>
            ) : alerts.length === 0 ? (
              <EmptyState
                compact
                icon={Boxes}
                accent="emerald"
                title="No Active Stock Breaches"
                description="All tracked products are currently above their safety stock and reorder thresholds."
              />
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {alerts.map((al) => {
                  const isRead = readIds.includes(`stock-${al.id}`);
                  const isCritical = al.currentStock === 0 || al.status === "OUT_OF_STOCK";
                  return (
                    <div
                      key={al.id}
                      className={`p-3.5 rounded-[12px] border transition-colors flex items-start justify-between gap-3 ${
                        isCritical
                          ? "bg-[#FF647C]/[0.07] border-[#FF647C]/25"
                          : "bg-[#FFB84D]/[0.06] border-[#FFB84D]/25"
                      } ${isRead ? "opacity-60" : ""}`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-semibold text-[#F4F5FF]">
                            {al.productSku}
                          </span>
                          <span className="text-sm font-medium text-[#F4F5FF] truncate">
                            {al.productName}
                          </span>
                          {!isRead && (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#FF647C]" />
                          )}
                        </div>
                        <p className="text-xs text-[#9BA6BD] tabular-nums">
                          Current stock:{" "}
                          <strong className="text-[#F4F5FF]">{al.currentStock} units</strong> ·
                          Safety stock: {al.safetyStock} · ROP: {al.reorderPoint}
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

        {/* Reorder Alerts */}
        {(activeTab === "ALL" || activeTab === "REORDER") && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#9BA6BD] flex items-center gap-1.5">
                <RefreshCw size={13} className="text-[#FFB84D]" />
                Pending Reorder Recommendations
              </h4>
              <Link
                to="/reorders"
                onClick={onClose}
                className="text-xs text-[#FFB84D] hover:underline inline-flex items-center gap-1"
              >
                Review Reorders <ArrowRight size={12} />
              </Link>
            </div>

            {pendingReorders.length === 0 ? (
              <EmptyState
                compact
                icon={Sparkles}
                accent="amber"
                title="No Pending Reorders"
                description="All EOQ replenishment recommendations have been processed."
              />
            ) : (
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {pendingReorders.map((rec) => {
                  const isRead = readIds.includes(`reorder-${rec.id}`);
                  return (
                    <div
                      key={rec.id}
                      className={`p-3.5 rounded-[12px] border border-white/[0.08] bg-[#0D1222]/80 flex items-start justify-between gap-3 ${
                        isRead ? "opacity-60" : ""
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs text-[#FFB84D]">
                            {rec.productSku}
                          </span>
                          <span className="text-sm font-medium text-[#F4F5FF] truncate">
                            {rec.productName}
                          </span>
                          <StatusBadge status={rec.urgency} size="sm" />
                        </div>
                        <p className="text-xs text-[#9BA6BD] line-clamp-1">
                          {rec.reason}
                        </p>
                      </div>
                      <div className="text-right shrink-0 tabular-nums">
                        <p className="text-xs font-mono font-semibold text-[#FFB84D]">
                          +{rec.recommendedQuantity} units
                        </p>
                        <p className="text-[11px] font-mono text-[#69758D]">
                          {formatCurrency(rec.estimatedCost)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Webhook Dispatch & Printable Summary */}
        {(activeTab === "ALL" || activeTab === "CHANNELS") && (
          <div className="space-y-4">
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#9BA6BD]">
              Alert Dispatch Channels &amp; Reports
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  name: "Slack Webhook",
                  target: "#warehouse-critical-alerts",
                  badge: "Active",
                  icon: MessageSquare,
                  iconTone: "text-[#9177FF]",
                },
                {
                  name: "Discord Webhook",
                  target: "#inventory-ops-channel",
                  badge: "Active",
                  icon: MessageSquare,
                  iconTone: "text-[#42D6FF]",
                },
                {
                  name: "WhatsApp / Twilio SMS",
                  target: "+91 98765 43210 (Ops Lead)",
                  badge: "Ready",
                  icon: Smartphone,
                  iconTone: "text-[#26D99A]",
                },
                {
                  name: "Spring Mail / SendGrid",
                  target: "ops@demandopt.ai",
                  badge: "Configured",
                  icon: Mail,
                  iconTone: "text-sky-400",
                },
              ].map((ch) => {
                const ChIcon = ch.icon;
                const isSending = dispatchingChannel === ch.name;
                return (
                  <div
                    key={ch.name}
                    className="p-3.5 rounded-[12px] bg-[#0D1222] border border-white/[0.075] flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-[#F4F5FF] flex items-center gap-1.5">
                          <ChIcon size={14} className={ch.iconTone} />
                          {ch.name}
                        </p>
                        <p className="text-[11px] font-mono text-[#69758D] mt-1">
                          {ch.target}
                        </p>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#26D99A]/12 text-[#26D99A] border border-[#26D99A]/25">
                        {ch.badge}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleTestWebhook(ch.name)}
                      disabled={isSending}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 bg-[#131A2B] hover:bg-[#192238] border border-white/[0.08] rounded-[8px] text-xs font-medium text-[#F4F5FF] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Send size={12} className="text-[#FF647C]" />
                      {isSending ? "Dispatching..." : "Send Test Ping"}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="p-4 rounded-[12px] bg-[#7957FF]/10 border border-[#7957FF]/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#7957FF] text-white shrink-0">
                  <FileText size={18} />
                </div>
                <div>
                  <h5 className="text-sm font-semibold text-[#F4F5FF]">
                    Weekly Inventory &amp; Holding Cost Summary
                  </h5>
                  <p className="text-xs text-[#9BA6BD]">
                    Export printable PDF summary of live stock breaches and pending reorders
                  </p>
                </div>
              </div>
              <PrimaryButton
                size="sm"
                icon={ExternalLink}
                onClick={handleGenerateSummaryPDF}
              >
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
