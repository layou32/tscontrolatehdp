import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  Alert,
  List,
  ListItem,
  ListItemText
} from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import WarningIcon from '@mui/icons-material/Warning';
import InfoIcon from '@mui/icons-material/Info';
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { expensesService } from '../services/expenses.service';
import { budgetsService } from '../services/budgets.service';
import { analyticsService } from '../services/analytics.service';
import { formatCurrency } from '../utils/formatters';
import ExportButton from '../components/common/ExportButton';

const COLORS = ['#4F46E5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

export default function Reports() {
  const { currentUser } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState({
    trends: [],
    prediction: {},
    categoryAnalysis: {},
    burnRate: {},
    comparative: {},
    anomalies: [],
    dailyPattern: {}
  });

  useEffect(() => {
    if (!currentUser) return;

    const unsubscribeExpenses = expensesService.subscribeToExpenses(
      currentUser.uid,
      null,
      (data) => {
        setExpenses(data);
      }
    );

    const unsubscribeBudgets = budgetsService.subscribeToBudgets(
      currentUser.uid,
      null,
      (data) => {
        setBudgets(data);
      }
    );

    return () => {
      unsubscribeExpenses();
      unsubscribeBudgets();
    };
  }, [currentUser]);

  useEffect(() => {
    if (expenses.length === 0) {
      setLoading(false);
      return;
    }

    // Calculate all analytics
    const trends = analyticsService.getSpendingTrends(expenses, 6);
    const prediction = analyticsService.predictNextMonthSpending(expenses);
    const categoryAnalysis = analyticsService.getCategoryAnalysis(expenses, 1);
    const burnRate = analyticsService.calculateBurnRate(expenses, budgets);
    const comparative = analyticsService.getComparativeAnalysis(expenses);
    const anomalies = analyticsService.detectAnomalies(expenses);
    const dailyPattern = analyticsService.getDailyPattern(expenses, 30);

    setAnalytics({
      trends,
      prediction,
      categoryAnalysis,
      burnRate,
      comparative,
      anomalies,
      dailyPattern
    });

    setLoading(false);
  }, [expenses, budgets]);

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>Cargando reportes...</Typography>
        <LinearProgress sx={{ mt: 2 }} />
      </Box>
    );
  }

  if (expenses.length === 0) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          Reportes Avanzados
        </Typography>
        <Alert severity="info" sx={{ mt: 3 }}>
          No hay suficientes datos para generar reportes. Comienza registrando tus gastos.
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">
          Reportes Avanzados
        </Typography>
        <ExportButton
          data={expenses}
          filename="reporte_completo"
          variant="contained"
        />
      </Box>

      {/* Comparative Analysis */}
      {analytics.comparative && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Análisis Comparativo
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Card variant="outlined">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Mes Actual
                  </Typography>
                  <Typography variant="h4" fontWeight="bold">
                    {formatCurrency(analytics.comparative.current?.total || 0)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {analytics.comparative.current?.count || 0} transacciones
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card variant="outlined">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Mes Anterior
                  </Typography>
                  <Typography variant="h4" fontWeight="bold">
                    {formatCurrency(analytics.comparative.previous?.total || 0)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {analytics.comparative.previous?.count || 0} transacciones
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card variant="outlined">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Cambio
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {analytics.comparative.changeDirection === 'increase' ? (
                      <TrendingUpIcon color="error" fontSize="large" />
                    ) : (
                      <TrendingDownIcon color="success" fontSize="large" />
                    )}
                    <Typography variant="h4" fontWeight="bold" color={
                      analytics.comparative.changeDirection === 'increase' ? 'error.main' : 'success.main'
                    }>
                      {analytics.comparative.change}%
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {analytics.comparative.message}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Paper>
      )}

      {/* Spending Trends */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          Tendencia de Gastos (Últimos 6 Meses)
        </Typography>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={analytics.trends}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="monthShort" />
            <YAxis />
            <RechartsTooltip formatter={(value) => formatCurrency(value)} />
            <Legend />
            <Line type="monotone" dataKey="total" stroke="#4F46E5" strokeWidth={2} name="Gasto Total" />
            <Line type="monotone" dataKey="average" stroke="#10b981" strokeWidth={2} name="Promedio por Transacción" />
          </LineChart>
        </ResponsiveContainer>
      </Paper>

      {/* Prediction */}
      {analytics.prediction.predicted > 0 && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Predicción para el Próximo Mes
          </Typography>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography variant="h3" fontWeight="bold" color="primary">
                  {formatCurrency(analytics.prediction.predicted)}
                </Typography>
                <Chip
                  label={`Confianza: ${analytics.prediction.confidence}`}
                  color={
                    analytics.prediction.confidence === 'high' ? 'success' :
                    analytics.prediction.confidence === 'medium' ? 'warning' : 'error'
                  }
                />
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Alert severity="info" icon={<InfoIcon />}>
                {analytics.prediction.message}
              </Alert>
            </Grid>
          </Grid>
        </Paper>
      )}

      {/* Category Analysis */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          Análisis por Categoría
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics.categoryAnalysis.categories}
                  dataKey="total"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={(entry) => `${entry.name}: ${entry.percentage.toFixed(1)}%`}
                >
                  {analytics.categoryAnalysis.categories.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip formatter={(value) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          </Grid>
          <Grid item xs={12} md={6}>
            <List>
              {analytics.categoryAnalysis.categories.slice(0, 5).map((cat, index) => (
                <ListItem key={index} divider>
                  <ListItemText
                    primary={cat.name}
                    secondary={`${cat.count} transacciones • Promedio: ${formatCurrency(cat.average)}`}
                  />
                  <Box sx={{ textAlign: 'right', minWidth: 100 }}>
                    <Typography variant="h6" fontWeight="bold">
                      {formatCurrency(cat.total)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {cat.percentage.toFixed(1)}%
                    </Typography>
                  </Box>
                </ListItem>
              ))}
            </List>
          </Grid>
        </Grid>
      </Paper>

      {/* Burn Rate Analysis */}
      {analytics.burnRate.byCategory && analytics.burnRate.byCategory.length > 0 && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Análisis de Tasa de Quemado (Burn Rate)
          </Typography>
          <Alert severity="info" sx={{ mb: 2 }}>
            Tasa de gasto diaria: {formatCurrency(analytics.burnRate.overall?.dailyBurnRate || 0)} por día
          </Alert>
          <List>
            {analytics.burnRate.byCategory.map((cat, index) => (
              <ListItem key={index} divider>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography fontWeight="bold">{cat.category}</Typography>
                      {cat.status === 'exceeded' && <Chip label="Excedido" color="error" size="small" />}
                      {cat.status === 'danger' && <Chip label="Peligro" color="error" size="small" />}
                      {cat.status === 'warning' && <Chip label="Alerta" color="warning" size="small" />}
                      {cat.status === 'ok' && <Chip label="OK" color="success" size="small" />}
                    </Box>
                  }
                  secondary={
                    <Box sx={{ mt: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Gastado: {formatCurrency(cat.spent)} de {formatCurrency(cat.budget)} •
                        Proyección: {formatCurrency(cat.projectedTotal)}
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={Math.min((cat.spent / cat.budget) * 100, 100)}
                        sx={{
                          mt: 1,
                          height: 8,
                          borderRadius: 1,
                          bgcolor: 'grey.200',
                          '& .MuiLinearProgress-bar': {
                            bgcolor: cat.status === 'ok' ? 'success.main' :
                                    cat.status === 'warning' ? 'warning.main' : 'error.main'
                          }
                        }}
                      />
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
        </Paper>
      )}

      {/* Anomalies */}
      {analytics.anomalies.length > 0 && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <WarningIcon color="warning" />
            Gastos Inusuales Detectados
          </Typography>
          <Alert severity="warning" sx={{ mb: 2 }}>
            Se detectaron {analytics.anomalies.length} gastos significativamente diferentes a tu patrón habitual.
          </Alert>
          <List>
            {analytics.anomalies.slice(0, 5).map((anomaly, index) => (
              <ListItem key={index} divider>
                <ListItemText
                  primary={anomaly.description}
                  secondary={`${anomaly.category} • ${anomaly.deviation}% por encima de tu promedio`}
                />
                <Typography variant="h6" fontWeight="bold" color="error">
                  {formatCurrency(anomaly.amount)}
                </Typography>
              </ListItem>
            ))}
          </List>
        </Paper>
      )}
    </Box>
  );
}
