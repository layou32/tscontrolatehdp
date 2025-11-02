import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  LinearProgress,
  Box,
  IconButton,
  Chip,
  Alert
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import WarningIcon from '@mui/icons-material/Warning';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { formatCurrency } from '../../utils/formatters';
import { budgetsService } from '../../services/budgets.service';

export default function BudgetCard({ budget, userId, onEdit, onDelete }) {
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProgress = async () => {
      setLoading(true);
      const progressData = await budgetsService.getBudgetProgress(budget, userId);
      setProgress(progressData);
      setLoading(false);
    };

    loadProgress();
  }, [budget, userId]);

  if (loading || !progress) {
    return (
      <Card>
        <CardContent>
          <Typography>Cargando...</Typography>
        </CardContent>
      </Card>
    );
  }

  const getProgressColor = () => {
    if (progress.isExceeded) return 'error';
    if (progress.isWarning) return 'warning';
    return 'success';
  };

  const getPeriodLabel = (period) => {
    const labels = {
      daily: 'Diario',
      weekly: 'Semanal',
      monthly: 'Mensual',
      yearly: 'Anual'
    };
    return labels[period] || period;
  };

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box>
            <Typography variant="h6" fontWeight="600">
              {budget.categoryName}
            </Typography>
            <Chip
              label={getPeriodLabel(budget.period)}
              size="small"
              sx={{ mt: 0.5 }}
            />
          </Box>
          <Box>
            <IconButton size="small" onClick={() => onEdit(budget)}>
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton size="small" color="error" onClick={() => onDelete(budget.id)}>
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>

        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Gastado
            </Typography>
            <Typography variant="body2" fontWeight="600">
              {formatCurrency(progress.spent)} / {formatCurrency(budget.amount)}
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={progress.percentage}
            color={getProgressColor()}
            sx={{ height: 8, borderRadius: 4 }}
          />
          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
            {progress.percentage.toFixed(1)}% utilizado
          </Typography>
        </Box>

        {progress.isExceeded && (
          <Alert severity="error" icon={<WarningIcon />} sx={{ mb: 2 }}>
            ¡Has excedido tu presupuesto por {formatCurrency(Math.abs(progress.remaining))}!
          </Alert>
        )}

        {!progress.isExceeded && progress.isWarning && (
          <Alert severity="warning" icon={<WarningIcon />} sx={{ mb: 2 }}>
            Estás cerca del límite. Quedan {formatCurrency(progress.remaining)}
          </Alert>
        )}

        {!progress.isExceeded && !progress.isWarning && (
          <Alert severity="success" icon={<CheckCircleIcon />} sx={{ mb: 2 }}>
            Vas muy bien. Quedan {formatCurrency(progress.remaining)}
          </Alert>
        )}

        {/* Predictive Alert */}
        {progress.willExceed && !progress.isExceeded && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            <Typography variant="caption" fontWeight="600">
              Alerta Predictiva
            </Typography>
            <Typography variant="caption" display="block">
              A este ritmo (${progress.dailyBurnRate.toFixed(2)}/día), excederás tu presupuesto
              {progress.daysUntilExceeded !== null && progress.daysUntilExceeded > 0 && (
                <> en {progress.daysUntilExceeded} días</>
              )}
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block">
              Proyección: {formatCurrency(progress.projectedTotal)} al final del período
            </Typography>
          </Alert>
        )}

        <Box sx={{ pt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography variant="caption" color="text.secondary" display="block">
            Día {progress.daysElapsed} de {progress.daysInPeriod}
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            Gasto diario promedio: {formatCurrency(progress.dailyBurnRate)}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}
