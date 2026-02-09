import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ScoreChartProps {
  data: any[];
}

export function ScoreChart({ data }: ScoreChartProps) {
  return (
    <Card className="col-span-1 lg:col-span-2 border-none shadow-md">
      <CardHeader>
        <CardTitle className="text-lg font-display text-foreground">Performance Distribution</CardTitle>
      </CardHeader>
      <CardContent className="pl-2">
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
              <XAxis 
                dataKey="name" 
                stroke="#888888" 
                fontSize={12} 
                tickLine={false} 
                axisLine={false}
                tickFormatter={(value) => value.split(' ')[0]} // Show first name only
              />
              <YAxis 
                stroke="#888888" 
                fontSize={12} 
                tickLine={false} 
                axisLine={false}
                tickFormatter={(value) => `${value}`}
              />
              <Tooltip
                cursor={{ fill: 'transparent' }}
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))', 
                  borderRadius: '8px', 
                  border: '1px solid hsl(var(--border))',
                  boxShadow: 'var(--shadow-lg)'
                }}
              />
              <Bar 
                dataKey="crisisScore" 
                fill="hsl(var(--primary))" 
                radius={[4, 4, 0, 0]} 
                maxBarSize={40}
                name="Crisis Mgmt"
              />
              <Bar 
                dataKey="sustainabilityScore" 
                fill="hsl(var(--accent))" 
                radius={[4, 4, 0, 0]} 
                maxBarSize={40}
                name="Sustainability"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
