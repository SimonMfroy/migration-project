import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";

const colorMap = {
  blue: {
    bg: 'bg-blue-50',
    icon: 'bg-blue-500',
    text: 'text-blue-700',
    ring: 'ring-blue-200'
  },
  green: {
    bg: 'bg-green-50',
    icon: 'bg-green-500',
    text: 'text-green-700',
    ring: 'ring-green-200'
  },
  purple: {
    bg: 'bg-purple-50',
    icon: 'bg-purple-500',
    text: 'text-purple-700',
    ring: 'ring-purple-200'
  },
  orange: {
    bg: 'bg-orange-50',
    icon: 'bg-orange-500',
    text: 'text-orange-700',
    ring: 'ring-orange-200'
  },
  red: {
    bg: 'bg-red-50',
    icon: 'bg-red-500',
    text: 'text-red-700',
    ring: 'ring-red-200'
  }
};

export default function StatsOverview({ stats }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => {
        const colors = colorMap[stat.color] || colorMap.blue;
        const Icon = stat.icon;
        
        return (
          <Card key={index} className="relative overflow-hidden border-0 shadow-sm bg-white/80 backdrop-blur-sm">
            <div className={`absolute top-0 right-0 w-24 h-24 ${colors.bg} rounded-full -translate-y-8 translate-x-8 opacity-60`} />
            <CardContent className="p-6 relative">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-600 mb-1">
                    {stat.title}
                  </p>
                  <p className="text-3xl font-bold text-slate-900 mb-1">
                    {stat.value}
                  </p>
                  {stat.subtitle && (
                    <p className="text-xs text-slate-500">
                      {stat.subtitle}
                    </p>
                  )}
                </div>
                <div className={`${colors.icon} p-3 rounded-xl shadow-sm`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              
              {stat.trend && (
                <div className="flex items-center mt-4 text-sm">
                  <TrendingUp className="w-4 h-4 mr-1 text-green-500" />
                  <span className="text-green-600 font-medium">{stat.trend}</span>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}