import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  subtitle: ReactNode;
  progressValue?: number;
  progressMax?: number;
  progressColor?: string;
}

const StatChart = ({ value, max, color }: { value: number; max: number; color: string }) => {
  const percentage = max > 0 ? (value / max) * 100 : 0;
  return (
    <div className="w-full bg-muted rounded-full h-2 mt-2">
      <div 
        className={`h-2 rounded-full ${color}`} 
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};

export const StatCard = ({ title, value, icon, subtitle, progressValue, progressMax, progressColor }: StatCardProps) => {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {progressValue !== undefined && progressMax !== undefined && progressColor && (
          <StatChart value={progressValue} max={progressMax} color={progressColor} />
        )}
        <p className="text-xs text-muted-foreground mt-2">{subtitle}</p>
      </CardContent>
    </Card>
  );
};
