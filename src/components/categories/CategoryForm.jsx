import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Box,
  Avatar,
  Chip,
  Typography
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import IconPicker from './IconPicker';
import ColorPicker from '../common/ColorPicker';
import { getIconByName } from '../../utils/iconHelper';

export default function CategoryForm({ open, onClose, onSubmit, initialData = null }) {
  const [formData, setFormData] = useState({
    name: '',
    icon: 'Category',
    color: '#757575',
    type: 'expense',
    subcategories: []
  });
  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const [newSubcategory, setNewSubcategory] = useState('');

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        icon: initialData.icon || 'Category',
        color: initialData.color || '#757575',
        type: initialData.type || 'expense',
        subcategories: initialData.subcategories || []
      });
    } else {
      setFormData({
        name: '',
        icon: 'Category',
        color: '#757575',
        type: 'expense',
        subcategories: []
      });
    }
  }, [initialData, open]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAddSubcategory = () => {
    if (newSubcategory.trim()) {
      setFormData(prev => ({
        ...prev,
        subcategories: [...prev.subcategories, { id: Date.now().toString(), name: newSubcategory.trim() }]
      }));
      setNewSubcategory('');
    }
  };

  const handleRemoveSubcategory = (id) => {
    setFormData(prev => ({
      ...prev,
      subcategories: prev.subcategories.filter(sub => sub.id !== id)
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const IconComponent = getIconByName(formData.icon);

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          {initialData ? 'Editar Categoría' : 'Nueva Categoría'}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {/* Icon and Color Preview */}
              <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                <Avatar
                  sx={{
                    bgcolor: formData.color,
                    width: 80,
                    height: 80,
                    cursor: 'pointer'
                  }}
                  onClick={() => setIconPickerOpen(true)}
                >
                  <IconComponent sx={{ fontSize: 48, color: 'white' }} />
                </Avatar>
              </Box>

              {/* Icon Selection */}
              <Button
                variant="outlined"
                onClick={() => setIconPickerOpen(true)}
                startIcon={<IconComponent />}
              >
                Seleccionar Icono
              </Button>

              {/* Color Selection */}
              <ColorPicker
                selected={formData.color}
                onSelect={(color) => handleChange('color', color)}
              />

              {/* Name */}
              <TextField
                label="Nombre de la Categoría"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                required
                fullWidth
              />

              {/* Type */}
              <TextField
                select
                label="Tipo"
                value={formData.type}
                onChange={(e) => handleChange('type', e.target.value)}
                required
                fullWidth
              >
                <MenuItem value="expense">Gasto</MenuItem>
                <MenuItem value="income">Ingreso</MenuItem>
                <MenuItem value="both">Ambos</MenuItem>
              </TextField>

              {/* Subcategories */}
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  Subcategorías (Opcional)
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                  <TextField
                    size="small"
                    fullWidth
                    placeholder="Nueva subcategoría"
                    value={newSubcategory}
                    onChange={(e) => setNewSubcategory(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSubcategory();
                      }
                    }}
                  />
                  <Button
                    variant="outlined"
                    onClick={handleAddSubcategory}
                    startIcon={<AddIcon />}
                  >
                    Agregar
                  </Button>
                </Box>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {formData.subcategories.map((sub) => (
                    <Chip
                      key={sub.id}
                      label={sub.name}
                      onDelete={() => handleRemoveSubcategory(sub.id)}
                      deleteIcon={<DeleteIcon />}
                    />
                  ))}
                </Box>
              </Box>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={onClose}>Cancelar</Button>
            <Button type="submit" variant="contained">
              {initialData ? 'Guardar Cambios' : 'Crear Categoría'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <IconPicker
        open={iconPickerOpen}
        onClose={() => setIconPickerOpen(false)}
        onSelect={(icon) => handleChange('icon', icon)}
        selectedIcon={formData.icon}
        color={formData.color}
      />
    </>
  );
}
