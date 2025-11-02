import { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  LinearProgress,
  Box,
  IconButton,
  Chip,
  Button,
  CircularProgress
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { goalsService } from '../../services/goals.service';
import ContributeModal from './ContributeModal';

export default function GoalCard({ goal, onEdit, onDelete }) {
  const [contributeOpen, setContributeOpen] = useState(false);

  const progress = goalsService.calculateProgress(goal);

  const handleContribute = async (amount, note) => {
    try {
      await goalsService.addContribution(goal.id, amount, note);
      setContributeOpen(false);
    } catch (error) {
      console.error('Error adding contribution:', error);
      alert('Error al agregar contribución');
    }
  };

  const getDeadlineColor = () => {
    if (!progress.daysToDeadline) return 'default';
    if (progress.daysToDeadline < 0) return 'error';
    if (progress.daysToDeadline < 7) return 'warning';
    return 'default';
  };

  return (
    <>
      <Card sx={{ height: '100%', position: 'relative' }}>
        <CardContent>
          {progress.isCompleted && (
            <Box
              sx={{
                position: 'absolute',
                top: 8,
                right: 8,
                bgcolor: 'success.main',
                borderRadius: '50%',
                p: 0.5
              }}
            >
              <CheckCircleIcon sx={{ color: 'white', fontSize: 28 }} />
            </Box>
          )}

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box sx={{ flex: 1, pr: 2 }}>
              <Typography variant="h6" fontWeight="600" gutterBottom>
                {goal.name}
              </Typography>
              {goal.description && (
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  {goal.description}
                </Typography>
              )}
            </Box>
            {!progress.isCompleted && (
              <Box>
                <IconButton size="small" onClick={() => onEdit(goal)}>
                  <EditIcon fontSize="small" />
                </IconButton>
                <IconButton size="small" color="error" onClick={() => onDelete(goal.id)}>
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Box>
            )}
          </Box>

          {/* Progress Circle */}
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 3 }}>
            <Box sx={{ position: 'relative', display: 'inline-flex' }}>
              <CircularProgress
                variant="determinate"
                value={progress.percentage}
                size={120}
                thickness={6}
                sx={{
                  color: progress.isCompleted ? 'success.main' : 'primary.main'
                }}
              />
              <Box
                sx={{
                  top: 0,
                  left: 0,
                  bottom: 0,
                  right: 0,
                  position: 'absolute',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'column'
                }}
              >
                <Typography variant="h5" fontWeight="bold">
                  {progress.percentage.toFixed(0)}%
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  completado
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Amount Progress */}
          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Ahorrado
              </Typography>
              <Typography variant="body2" fontWeight="600">
                {formatCurrency(progress.currentAmount)}
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={progress.percentage}
              sx={{
                height: 8,
                borderRadius: 4,
                bgcolor: 'grey.200',
                '& .MuiLinearProgress-bar': {
                  bgcolor: progress.isCompleted ? 'success.main' : 'primary.main'
                }
              }}
            />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
              <Typography variant="caption" color="text.secondary">
                $0
              </Typography>
              <Typography variant="caption" fontWeight="600">
                {formatCurrency(progress.targetAmount)}
              </Typography>
            </Box>
          </Box>

          {!progress.isCompleted && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Faltan: <strong>{formatCurrency(progress.remaining)}</strong>
            </Typography>
          )}

          {/* Deadline Info */}
          {goal.deadline && (
            <Box sx={{ mb: 2 }}>
              <Chip
                label={
                  progress.daysToDeadline !== null
                    ? progress.daysToDeadline >= 0
                      ? `${progress.daysToDeadline} días restantes`
                      : `Venció hace ${Math.abs(progress.daysToDeadline)} días`
                    : 'Sin fecha límite'
                }
                size="small"
                color={getDeadlineColor()}
              />
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                Fecha límite: {formatDate(goal.deadline)}
              </Typography>
            </Box>
          )}

          {/* Suggested Contribution */}
          {!progress.isCompleted && progress.suggestedContribution && progress.daysToDeadline > 0 && (
            <Box sx={{ bgcolor: 'info.light', p: 1.5, borderRadius: 1, mb: 2 }}>
              <Typography variant="caption" fontWeight="600" display="block">
                Sugerencia:
              </Typography>
              <Typography variant="caption">
                Ahorra {formatCurrency(progress.suggestedContribution)} por día para alcanzar tu objetivo a tiempo
              </Typography>
            </Box>
          )}

          {/* Contributions Count */}
          {goal.contributions && goal.contributions.length > 0 && (
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
              {goal.contributions.length} contribución{goal.contributions.length !== 1 ? 'es' : ''}
            </Typography>
          )}

          {/* Action Button */}
          {!progress.isCompleted && (
            <Button
              variant="contained"
              fullWidth
              startIcon={<AddIcon />}
              onClick={() => setContributeOpen(true)}
            >
              Agregar Contribución
            </Button>
          )}

          {progress.isCompleted && (
            <Chip
              label="¡Objetivo Alcanzado!"
              color="success"
              sx={{ width: '100%', fontWeight: 'bold' }}
            />
          )}
        </CardContent>
      </Card>

      <ContributeModal
        open={contributeOpen}
        onClose={() => setContributeOpen(false)}
        onSubmit={handleContribute}
        goalName={goal.name}
      />
    </>
  );
}
