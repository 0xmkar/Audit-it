import React from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { SeverityDistribution, BugSeverity } from '../../types';
import { BUG_SEVERITY_LABELS, BUG_SEVERITY_COLORS } from '../../utils/constants';

interface SeverityChartProps {
    distribution: SeverityDistribution;
    variant?: 'bar' | 'pie';
    className?: string;
}

export function SeverityChart({ distribution, variant = 'bar', className }: SeverityChartProps) {
    // Prepare data for charts
    const data = Object.entries(distribution).map(([severity, count]) => ({
        name: BUG_SEVERITY_LABELS[severity as BugSeverity],
        value: count,
        color: BUG_SEVERITY_COLORS[severity as BugSeverity],
    }));

    if (variant === 'pie') {
        return (
            <div className={className}>
                <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) =>
                                percent && percent > 0 ? `${name}: ${(percent * 100).toFixed(0)}%` : ''
                            }
                            outerRadius={100}
                            fill="#8884d8"
                            dataKey="value"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        );
    }

    return (
        <div className={className}>
            <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="name" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#1f2937',
                            border: '1px solid #374151',
                            borderRadius: '0.5rem',
                            color: '#f3f4f6'
                        }}
                    />
                    <Legend />
                    <Bar dataKey="value" name="Bug Count">
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
