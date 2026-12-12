import React from "react";
import MetricCard from "../ui/MetricCard";

const StatCard = ({ title, value, subtitle, icon, color = "indigo", trend }) => {
  const accentMap = {
    indigo: "violet",
    emerald: "emerald",
    amber: "amber",
    rose: "rose",
    blue: "blue",
    cyan: "cyan",
    sky: "sky",
  };

  return (
    <MetricCard
      title={title}
      value={value}
      subtitle={subtitle}
      icon={icon}
      accent={accentMap[color] || "violet"}
      trend={trend}
    />
  );
};

export default StatCard;
