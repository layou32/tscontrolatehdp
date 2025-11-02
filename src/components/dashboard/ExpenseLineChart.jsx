import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { Box, Typography } from '@mui/material';
import { format, eachDayOfInterval, subDays, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { useMemo } from 'react';
import { formatCurrency } from '../../utils/formatters';
import { normalizeExpenseDate } from '../../utils/expenseStats';

export default function ExpenseLineChart({ expenses }) {
  const data = useMemo(() => {
    if (!expenses || expenses.length === 0) return [];

    const endDate = startOfDay(new Date());
    const startDate = subDays(endDate, 4);
    const dayRange = eachDayOfInterval({ start: startDate, end: endDate });

    const totalsByDay = dayRange.reduce((map, day) => {
      const dateKey = format(day, 'yyyy-MM-dd');
      map.set(dateKey, {
        date: day,
        ingresos: 0,
        gastos: 0
      });
      return map;
    }, new Map());

    expenses.forEach((expense) => {
      const expenseDate = normalizeExpenseDate(expense);
      if (!expenseDate) return;

      const normalizedDate = startOfDay(expenseDate);
      if (normalizedDate < startDate || normalizedDate > endDate) return;

      const amount = Number(expense.amount);
      if (Number.isNaN(amount)) return;

      const dateKey = format(normalizedDate, 'yyyy-MM-dd');
      const dayTotals = totalsByDay.get(dateKey);
      if (!dayTotals) return;

      if (expense.type === 'income') {
        dayTotals.ingresos += amount;
      } else {
        dayTotals.gastos += amount;
      }
    });

    const sortedDays = Array.from(totalsByDay.values());

    let cumulativeIncome = 0;
    let cumulativeExpense = 0;

    let lastBalance = 0;

    return sortedDays.map(({ date, ingresos, gastos }) => {
      cumulativeIncome += ingresos;
      cumulativeExpense += gastos;
      lastBalance = cumulativeIncome - cumulativeExpense;
      return {
        dateLabel: format(date, 'dd MMM', { locale: es }),
        balanceAcum: lastBalance
      };
    });
  }, [expenses]);

  if (!data || data.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography color="text.secondary">
          No hay transacciones para mostrar
        </Typography>
      </Box>
    );
  }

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
          <Typography variant="body2" sx={{ color: payload[0].color }}>
            Balance: {formatCurrency(payload[0].value)}
          </Typography>
        </Box>
      );
    }
    return null;
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom fontWeight="600">
        Balance Acumulado (Últimos 5 días)
      </Typography>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="dateLabel"
            tick={{ fontSize: 12 }}
            interval="preserveStartEnd"
          />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey="balanceAcum"
            stroke="#2196F3"
            strokeWidth={2}
            name="Balance"
            dot={{ r: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </Box>
  );
}
