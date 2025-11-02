import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid
} from '@mui/material';

export default function GoalForm({ open, onClose, onSubmit, initialData = null }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    targetAmount: '',
    deadline: ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        description: initialData.description || '',
        targetAmount: initialData.targetAmount || '',
        deadline: initialData.deadline
          ? (initialData.deadline.toDate ? initialData.deadline.toDate().toISOString().split('T')[0] : initialData.deadline)
          : ''
      });
    } else {
      setFormData({
        name: '',
        description: '',
        targetAmount: '',
        deadline: ''
      });
    }
  }, [initialData, open]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {initialData ? 'Editar Objetivo' : 'Nuevo Objetivo de Ahorro'}
      </DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Nombre del Objetivo"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                required
                placeholder="Ej: Vacaciones, Nueva computadora, Fondo de emergencia"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Descripción (Opcional)"
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                multiline
                rows={2}
                placeholder="Describe tu objetivo..."
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Monto Objetivo"
                type="number"
                value={formData.targetAmount}
                onChange={(e) => handleChange('targetAmount', e.target.value)}
                required
                inputProps={{ step: '0.01', min: '0' }}
                helperText="¿Cuánto dinero necesitas ahorrar?"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Fecha Límite (Opcional)"
                type="date"
                value={formData.deadline}
                onChange={(e) => handleChange('deadline', e.target.value)}
                InputLabelProps={{ shrink: true }}
                helperText="¿Para cuándo necesitas alcanzar este objetivo?"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained">
            {initialData ? 'Guardar Cambios' : 'Crear Objetivo'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
