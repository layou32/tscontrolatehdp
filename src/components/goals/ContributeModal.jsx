import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box
} from '@mui/material';

export default function ContributeModal({ open, onClose, onSubmit, goalName }) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(parseFloat(amount), note);
    setAmount('');
    setNote('');
  };

  const handleClose = () => {
    setAmount('');
    setNote('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle>
        Agregar Contribución
      </DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          <Box sx={{ mb: 2 }}>
            <TextField
              fullWidth
              label="Monto"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              inputProps={{ step: '0.01', min: '0.01' }}
              helperText={`Contribución para: ${goalName}`}
              autoFocus
            />
          </Box>
          <TextField
            fullWidth
            label="Nota (Opcional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            multiline
            rows={2}
            placeholder="Agrega una nota sobre esta contribución..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancelar</Button>
          <Button type="submit" variant="contained">
            Agregar
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
