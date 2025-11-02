import { useState, useEffect, useMemo } from 'react';
import { Box, Grid, Paper, Typography, Card, CardContent, Button } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { expensesService } from '../services/expenses.service';
import { formatCurrency } from '../utils/formatters';
import { startOfMonth, endOfMonth } from 'date-fns';
import { buildExpenseStats } from '../utils/expenseStats';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import AddIcon from '@mui/icons-material/Add';
import CategoryPieChart from '../components/dashboard/CategoryPieChart';
import ExpenseLineChart from '../components/dashboard/ExpenseLineChart';
import MonthlyComparisonChart from '../components/dashboard/MonthlyComparisonChart';

export default function Dashboard() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;

    // Suscribirse a gastos en tiempo real
    const unsubscribe = expensesService.subscribeToExpenses(
      currentUser.uid,
      null,
      (data) => {
        setExpenses(data);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  const { monthlyStats, overallStats } = useMemo(() => {
    const now = new Date();
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);

    return {
      monthlyStats: buildExpenseStats(expenses, monthStart, monthEnd),
      overallStats: buildExpenseStats(expenses)
    };
  }, [expenses]);

  if (loading) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography>Cargando...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">
          Dashboard
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/expenses')}
          size="large"
        >
          Agregar Gasto
        </Button>
      </Box>

      <Grid container spacing={3}>
        {/* Balance Cards */}
        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <TrendingUpIcon sx={{ color: 'success.main', mr: 1 }} />
                <Typography color="text.secondary" variant="body2">
                  Ingresos del Mes
                </Typography>
              </Box>
              <Typography variant="h4" fontWeight="bold" color="success.main">
                {formatCurrency(monthlyStats?.totalIncome || 0)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <TrendingDownIcon sx={{ color: 'error.main', mr: 1 }} />
                <Typography color="text.secondary" variant="body2">
                  Gastos del Mes
                </Typography>
              </Box>
              <Typography variant="h4" fontWeight="bold" color="error.main">
                {formatCurrency(monthlyStats?.totalExpenses || 0)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <AccountBalanceWalletIcon sx={{ color: 'primary.main', mr: 1 }} />
                <Typography color="text.secondary" variant="body2">
                  Balance Acumulado
                </Typography>
              </Box>
              <Typography
                variant="h4"
                fontWeight="bold"
                color={overallStats?.balance >= 0 ? 'success.main' : 'error.main'}
              >
                {formatCurrency(overallStats?.balance || 0)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Expenses */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom fontWeight="600">
              Transacciones Recientes
            </Typography>
            {expenses.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography color="text.secondary">
                  No hay transacciones registradas
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => navigate('/expenses')}
                  sx={{ mt: 2 }}
                >
                  Agregar Primer Gasto
                </Button>
              </Box>
            ) : (
              <Box>
                {expenses.slice(0, 5).map((expense) => (
                  <Box
                    key={expense.id}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      py: 2,
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                    }}
                  >
                    <Box>
                      <Typography fontWeight="600">{expense.description}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {expense.category}
                      </Typography>
                    </Box>
                    <Typography
                      fontWeight="bold"
                      color={expense.type === 'income' ? 'success.main' : 'error.main'}
                    >
                      {expense.type === 'income' ? '+' : '-'}
                      {formatCurrency(expense.amount)}
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Charts */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <ExpenseLineChart expenses={expenses} />
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <CategoryPieChart byCategory={monthlyStats?.byCategory} />
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <MonthlyComparisonChart expenses={expenses} />
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
