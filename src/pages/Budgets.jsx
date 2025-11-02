import { useState, useEffect } from 'react';
import { Box, Typography, Button, Grid, Alert } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useAuth } from '../context/AuthContext';
import { budgetsService } from '../services/budgets.service';
import BudgetForm from '../components/budgets/BudgetForm';
import BudgetCard from '../components/budgets/BudgetCard';

export default function Budgets() {
  const { currentUser } = useAuth();
  const [budgets, setBudgets] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;

    setLoading(true);
    const unsubscribe = budgetsService.subscribeToBudgets(
      currentUser.uid,
      null,
      (data) => {
        setBudgets(data);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  const handleOpenForm = () => {
    setEditingBudget(null);
    setFormOpen(true);
  };

  const handleEditBudget = (budget) => {
    setEditingBudget(budget);
    setFormOpen(true);
  };

  const handleDeleteBudget = async (budgetId) => {
    if (window.confirm('¿Estás seguro de eliminar este presupuesto?')) {
      try {
        await budgetsService.deleteBudget(budgetId);
      } catch (error) {
        console.error('Error deleting budget:', error);
        alert('Error al eliminar el presupuesto');
      }
    }
  };

  const handleSubmitForm = async (formData) => {
    try {
      if (editingBudget) {
        await budgetsService.updateBudget(editingBudget.id, formData);
      } else {
        await budgetsService.addBudget(currentUser.uid, formData);
      }
      setFormOpen(false);
      setEditingBudget(null);
    } catch (error) {
      console.error('Error saving budget:', error);
      alert('Error al guardar el presupuesto');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">
          Presupuestos
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenForm}
          size="large"
        >
          Crear Presupuesto
        </Button>
      </Box>

      <Alert severity="info" sx={{ mb: 3 }}>
        Los presupuestos te ayudan a controlar tus gastos por categoría. Recibirás alertas predictivas cuando estés cerca de exceder el límite.
      </Alert>

      {loading ? (
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <Typography color="text.secondary">Cargando presupuestos...</Typography>
        </Box>
      ) : budgets.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No tienes presupuestos creados
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Crea tu primer presupuesto para comenzar a controlar tus gastos
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenForm}
          >
            Crear Primer Presupuesto
          </Button>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {budgets.map((budget) => (
            <Grid item xs={12} md={6} lg={4} key={budget.id}>
              <BudgetCard
                budget={budget}
                userId={currentUser.uid}
                onEdit={handleEditBudget}
                onDelete={handleDeleteBudget}
              />
            </Grid>
          ))}
        </Grid>
      )}

      <BudgetForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingBudget(null);
        }}
        onSubmit={handleSubmitForm}
        initialData={editingBudget}
      />
    </Box>
  );
}
