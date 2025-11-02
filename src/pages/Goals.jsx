import { useState, useEffect } from 'react';
import { Box, Typography, Button, Grid, Alert, Tabs, Tab } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useAuth } from '../context/AuthContext';
import { goalsService } from '../services/goals.service';
import GoalForm from '../components/goals/GoalForm';
import GoalCard from '../components/goals/GoalCard';

export default function Goals() {
  const { currentUser } = useAuth();
  const [goals, setGoals] = useState([]);
  const [filteredGoals, setFilteredGoals] = useState([]);
  const [selectedTab, setSelectedTab] = useState(0); // 0: active, 1: completed
  const [formOpen, setFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;

    setLoading(true);
    const unsubscribe = goalsService.subscribeToGoals(
      currentUser.uid,
      (data) => {
        setGoals(data);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  useEffect(() => {
    // Filter goals based on selected tab
    if (selectedTab === 0) {
      setFilteredGoals(goals.filter(goal => !goal.isCompleted));
    } else {
      setFilteredGoals(goals.filter(goal => goal.isCompleted));
    }
  }, [goals, selectedTab]);

  const handleOpenForm = () => {
    setEditingGoal(null);
    setFormOpen(true);
  };

  const handleEditGoal = (goal) => {
    setEditingGoal(goal);
    setFormOpen(true);
  };

  const handleDeleteGoal = async (goalId) => {
    if (window.confirm('¿Estás seguro de eliminar este objetivo?')) {
      try {
        await goalsService.deleteGoal(goalId);
      } catch (error) {
        console.error('Error deleting goal:', error);
        alert('Error al eliminar el objetivo');
      }
    }
  };

  const handleSubmitForm = async (formData) => {
    try {
      if (editingGoal) {
        await goalsService.updateGoal(editingGoal.id, formData);
      } else {
        await goalsService.addGoal(currentUser.uid, formData);
      }
      setFormOpen(false);
      setEditingGoal(null);
    } catch (error) {
      console.error('Error saving goal:', error);
      alert('Error al guardar el objetivo');
    }
  };

  const activeGoals = goals.filter(g => !g.isCompleted);
  const completedGoals = goals.filter(g => g.isCompleted);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">
          Objetivos de Ahorro
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenForm}
          size="large"
        >
          Crear Objetivo
        </Button>
      </Box>

      <Alert severity="info" sx={{ mb: 3 }}>
        Define tus metas de ahorro y da seguimiento a tu progreso. Agrega contribuciones regularmente para alcanzar tus objetivos.
      </Alert>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={selectedTab} onChange={(e, newValue) => setSelectedTab(newValue)}>
          <Tab label={`Activos (${activeGoals.length})`} />
          <Tab label={`Completados (${completedGoals.length})`} />
        </Tabs>
      </Box>

      {loading ? (
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <Typography color="text.secondary">Cargando objetivos...</Typography>
        </Box>
      ) : filteredGoals.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            {selectedTab === 0 ? 'No tienes objetivos activos' : 'No has completado ningún objetivo aún'}
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            {selectedTab === 0
              ? 'Crea tu primer objetivo de ahorro para comenzar'
              : 'Los objetivos completados aparecerán aquí'}
          </Typography>
          {selectedTab === 0 && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleOpenForm}
            >
              Crear Primer Objetivo
            </Button>
          )}
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filteredGoals.map((goal) => (
            <Grid item xs={12} md={6} lg={4} key={goal.id}>
              <GoalCard
                goal={goal}
                onEdit={handleEditGoal}
                onDelete={handleDeleteGoal}
              />
            </Grid>
          ))}
        </Grid>
      )}

      <GoalForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingGoal(null);
        }}
        onSubmit={handleSubmitForm}
        initialData={editingGoal}
      />
    </Box>
  );
}
