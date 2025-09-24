import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";

const colorMap = {
  blue: {
    iconBg: "bg-blue-100",
    iconText: "text-blue-600",
    border: "border-blue-500",
  },
  green: {
    iconBg: "bg-green-100",
    iconText: "text-green-600",
    border: "border-green-500",
  },
  purple: {
    iconBg: "bg-purple-100",
    iconText: "text-purple-600",
    border: "border-purple-500",
  },
  orange: {
    iconBg: "bg-orange-100",
    iconText: "text-orange-600",
    border: "border-orange-500",
  }
};

export default function StatsCard({ title, value, icon: Icon, color = "blue", description }) {
  const colors = colorMap[color] || colorMap.blue;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={`relative overflow-hidden border-l-4 ${colors.border} shadow-sm bg-white hover:shadow-lg transition-shadow duration-300`}>
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium text-slate-500">{title}</p>
              <p className="text-3xl font-bold text-slate-800">{value}</p>
              <p className="text-xs text-slate-400">{description}</p>
            </div>
            <div className={`p-3 rounded-full ${colors.iconBg}`}>
              <Icon className={`w-6 h-6 ${colors.iconText}`} />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}