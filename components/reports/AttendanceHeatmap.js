import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "lucide-react";
import { format, eachDayOfInterval, startOfMonth, endOfMonth, getDay } from "date-fns";

export default function AttendanceHeatmap({ data }) {
  const currentMonth = new Date();
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getIntensity = (date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    const dayRecords = data.filter(record => record.attendance_date === dateStr);
    if (dayRecords.length === 0) return 0;
    
    const presentCount = dayRecords.filter(r => r.status === "present").length;
    const rate = (presentCount / dayRecords.length) * 100;
    
    if (rate >= 90) return 4;
    if (rate >= 75) return 3;
    if (rate >= 50) return 2;
    if (rate >= 25) return 1;
    return 0;
  };

  const getIntensityColor = (intensity) => {
    const colors = [
      "bg-slate-100",
      "bg-green-200",
      "bg-green-300",
      "bg-green-400",
      "bg-green-500"
    ];
    return colors[intensity];
  };

  // Create calendar grid
  const calendarGrid = [];
  const firstDayOfWeek = getDay(monthStart);
  
  // Add empty cells for days before the month starts
  for (let i = 0; i < firstDayOfWeek; i++) {
    calendarGrid.push(null);
  }
  
  // Add all days of the month
  daysInMonth.forEach(date => {
    calendarGrid.push(date);
  });

  return (
    <Card className="bg-white/90 backdrop-blur-sm shadow-xl border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-green-600" />
          Monthly Attendance Heatmap - {format(currentMonth, "MMMM yyyy")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Calendar Header */}
          <div className="grid grid-cols-7 gap-1 text-center text-sm font-medium text-slate-600">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
              <div key={day} className="p-2">{day}</div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarGrid.map((date, index) => (
              <div key={index} className="aspect-square">
                {date ? (
                  <div
                    className={`w-full h-full rounded-lg flex items-center justify-center text-sm font-medium hover:scale-110 transition-transform cursor-pointer ${
                      getIntensityColor(getIntensity(date))
                    } ${getIntensity(date) > 2 ? 'text-white' : 'text-slate-700'}`}
                    title={`${format(date, "MMM dd")}: ${getIntensity(date) === 0 ? 'No data' : 'Attendance recorded'}`}
                  >
                    {format(date, "d")}
                  </div>
                ) : (
                  <div />
                )}
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="flex items-center justify-center gap-4 text-sm text-slate-600">
            <span>Less</span>
            <div className="flex gap-1">
              {[0, 1, 2, 3, 4].map(intensity => (
                <div
                  key={intensity}
                  className={`w-3 h-3 rounded ${getIntensityColor(intensity)}`}
                />
              ))}
            </div>
            <span>More</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}