import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Grid,
  Typography,
  Slider
} from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import { categoriesService } from '../../services/categories.service';

export default function BudgetForm({ open, onClose, onSubmit, initialData = null }) {
  const { currentUser } = useAuth();
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    categoryId: '',
    categoryName: '',
    amount: '',
    period: 'monthly',
    alertThreshold: 80
  });

  useEffect(() => {
    if (currentUser) {
      categoriesService.getAllCategories(currentUser.uid).then((cats) => {
        // Only expense categories
        const expenseCategories = cats.filter(c => c.type === 'expense' || c.type === 'both');
        setCategories(expenseCategories);
      });
    }
  }, [currentUser]);

  useEffect(() => {
    if (initialData) {
      setFormData({
        categoryId: initialData.categoryId || '',
        categoryName: initialData.categoryName || '',
        amount: initialData.amount || '',
        period: initialData.period || 'monthly',
        alertThreshold: initialData.alertThreshold || 80
      });
    } else {
      setFormData({
        categoryId: '',
        categoryName: '',
        amount: '',
        period: 'monthly',
        alertThreshold: 80
      });
    }
  }, [initialData, open]);

  const handleChange = (field, value) => {
    if (field === 'categoryId') {
      const selectedCategory = categories.find(c => c.id === value);
      setFormData(prev => ({
        ...prev,
        categoryId: value,
        categoryName: selectedCategory?.name || ''
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {initialData ? 'Editar Presupuesto' : 'Nuevo Presupuesto'}
      </DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                select
                fullWidth
                label="Categoría"
                value={formData.categoryId}
                onChange={(e) => handleChange('categoryId', e.target.value)}
                required
              >
                {categories.map((cat, index) => (
                  <MenuItem key={`budget-cat-${cat.id}-${index}`} value={cat.id}>
                    {cat.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Monto Límite"
                type="number"
                value={formData.amount}
                onChange={(e) => handleChange('amount', e.target.value)}
                required
                inputProps={{ step: '0.01', min: '0' }}
                helperText="Cantidad máxima a gastar en este período"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                select
                fullWidth
                label="Período"
                value={formData.period}
                onChange={(e) => handleChange('period', e.target.value)}
                required
              >
                <MenuItem value="daily">Diario</MenuItem>
                <MenuItem value="weekly">Semanal</MenuItem>
                <MenuItem value="monthly">Mensual</MenuItem>
                <MenuItem value="yearly">Anual</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <Typography gutterBottom>
                Umbral de Alerta: {formData.alertThreshold}%
              </Typography>
              <Slider
                value={formData.alertThreshold}
                onChange={(e, value) => handleChange('alertThreshold', value)}
                min={50}
                max={100}
                step={5}
                marks={[
                  { value: 50, label: '50%' },
                  { value: 75, label: '75%' },
                  { value: 100, label: '100%' }
                ]}
                valueLabelDisplay="auto"
              />
              <Typography variant="caption" color="text.secondary">
                Recibirás una alerta cuando alcances este porcentaje del presupuesto
              </Typography>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained">
            {initialData ? 'Guardar Cambios' : 'Crear Presupuesto'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
