import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  TextField,
  Box,
  Typography,
  Avatar
} from '@mui/material';
import { getIconByName, commonCategoryIcons } from '../../utils/iconHelper';

export default function IconPicker({ open, onClose, onSelect, selectedIcon, color = '#757575' }) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredIcons = commonCategoryIcons.filter(iconName =>
    iconName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelect = (iconName) => {
    onSelect(iconName);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Seleccionar Icono</DialogTitle>
      <DialogContent>
        <TextField
          fullWidth
          label="Buscar icono"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ mb: 3 }}
          placeholder="Ej: restaurant, car, shopping..."
        />

        <Grid container spacing={2}>
          {filteredIcons.map((iconName) => {
            const IconComponent = getIconByName(iconName);
            const isSelected = selectedIcon === iconName;

            return (
              <Grid item xs={3} sm={2} md={1.5} key={iconName}>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    cursor: 'pointer',
                    p: 1,
                    borderRadius: 1,
                    border: isSelected ? `2px solid ${color}` : '2px solid transparent',
                    bgcolor: isSelected ? `${color}10` : 'transparent',
                    '&:hover': {
                      bgcolor: `${color}20`,
                    },
                    transition: 'all 0.2s'
                  }}
                  onClick={() => handleSelect(iconName)}
                >
                  <Avatar
                    sx={{
                      bgcolor: color,
                      width: 40,
                      height: 40,
                      mb: 0.5
                    }}
                  >
                    <IconComponent sx={{ fontSize: 24, color: 'white' }} />
                  </Avatar>
                  <Typography
                    variant="caption"
                    sx={{
                      fontSize: '0.65rem',
                      textAlign: 'center',
                      wordBreak: 'break-word'
                    }}
                  >
                    {iconName.replace(/([A-Z])/g, ' $1').trim()}
                  </Typography>
                </Box>
              </Grid>
            );
          })}
        </Grid>

        {filteredIcons.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography color="text.secondary">
              No se encontraron iconos con &quot;{searchTerm}&quot;
            </Typography>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
      </DialogActions>
    </Dialog>
  );
}
