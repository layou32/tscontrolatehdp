import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Box, Typography } from '@mui/material';
import { formatCurrency } from '../../utils/formatters';

const COLORS = ['#FF6B6B', '#4ECDC4', '#A8E6CF', '#FFD93D', '#95E1D3', '#F38181', '#AA96DA', '#FCBAD3'];

export default function CategoryPieChart({ byCategory }) {
  if (!byCategory || Object.keys(byCategory).length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography color="text.secondary">
          No hay datos de categorías para mostrar
        </Typography>
      </Box>
    );
  }

  // Convert byCategory object to array for recharts
  const data = Object.entries(byCategory).map(([name, data]) => ({
    name,
    value: data.total,
    count: data.count
  })).sort((a, b) => b.value - a.value);

  const CustomTooltip = ({ active, payload }) => {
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
          <Typography variant="body2" fontWeight="600">
            {payload[0].name}
          </Typography>
          <Typography variant="body2" color="primary">
            {formatCurrency(payload[0].value)}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {payload[0].payload.count} transacciones
          </Typography>
        </Box>
      );
    }
    return null;
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom fontWeight="600">
        Gastos por Categoría
      </Typography>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </Box>
  );
}
