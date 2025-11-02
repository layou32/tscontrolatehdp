import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Box, Typography } from '@mui/material';
import { formatCurrency } from '../../utils/formatters';
import { startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { useMemo } from 'react';
import { buildExpenseStats } from '../../utils/expenseStats';

export default function MonthlyComparisonChart({ expenses = [] }) {
  const chartData = useMemo(() => {
    const now = new Date();
    const currentStart = startOfMonth(now);
    const currentEnd = endOfMonth(now);

    const prevMonth = subMonths(now, 1);
    const prevStart = startOfMonth(prevMonth);
    const prevEnd = endOfMonth(prevMonth);

    const currentStats = buildExpenseStats(expenses, currentStart, currentEnd);
    const prevStats = buildExpenseStats(expenses, prevStart, prevEnd);

    return [
      {
        name: 'Mes Anterior',
        Ingresos: prevStats.totalIncome || 0,
        Gastos: prevStats.totalExpenses || 0,
        Balance: prevStats.balance || 0
      },
      {
        name: 'Mes Actual',
        Ingresos: currentStats.totalIncome || 0,
        Gastos: currentStats.totalExpenses || 0,
        Balance: currentStats.balance || 0
      }
    ];
  }, [expenses]);

  const hasData = chartData.some(
    (item) => item.Ingresos > 0 || item.Gastos > 0 || item.Balance !== 0
  );

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <Box
          sx={{
            bgcolor: 'background.paper',
            p: 1.5,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
            boxShadow: 2
          }}
        >
          <Typography variant="body2" fontWeight="600" gutterBottom>
            {label}
          </Typography>
          {payload.map((entry, index) => (
            <Typography key={index} variant="body2" sx={{ color: entry.color }}>
              {entry.name}: {formatCurrency(entry.value)}
            </Typography>
          ))}
        </Box>
      );
    }
    return null;
  };

  if (!hasData) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography color="text.secondary">
          No hay datos suficientes para comparar los últimos meses
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h6" gutterBottom fontWeight="600">
        Comparación Mensual
      </Typography>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Bar dataKey="Ingresos" fill="#4CAF50" />
          <Bar dataKey="Gastos" fill="#f44336" />
          <Bar dataKey="Balance" fill="#2196F3" />
        </BarChart>
      </ResponsiveContainer>
    </Box>
  );
}
