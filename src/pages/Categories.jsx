import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Avatar,
  IconButton,
  Chip,
  Tabs,
  Tab,
  Alert
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useAuth } from '../context/AuthContext';
import { categoriesService } from '../services/categories.service';
import CategoryForm from '../components/categories/CategoryForm';
import { getIconByName } from '../utils/iconHelper';

export default function Categories() {
  const { currentUser } = useAuth();
  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [selectedTab, setSelectedTab] = useState(0); // 0: all, 1: expense, 2: income
  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;

    setLoading(true);
    const unsubscribe = categoriesService.subscribeToCategories(
      currentUser.uid,
      (data) => {
        setCategories(data);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  useEffect(() => {
    // Filter categories based on selected tab
    let filtered = categories;
    if (selectedTab === 1) {
      filtered = categories.filter(cat => cat.type === 'expense' || cat.type === 'both');
    } else if (selectedTab === 2) {
      filtered = categories.filter(cat => cat.type === 'income' || cat.type === 'both');
    }
    setFilteredCategories(filtered);
  }, [categories, selectedTab]);

  const handleOpenForm = () => {
    setEditingCategory(null);
    setFormOpen(true);
  };

  const handleEditCategory = (category) => {
    if (category.isDefault) {
      alert('No puedes editar categorías predeterminadas');
      return;
    }
    setEditingCategory(category);
    setFormOpen(true);
  };

  const handleDeleteCategory = async (category) => {
    if (category.isDefault) {
      alert('No puedes eliminar categorías predeterminadas');
      return;
    }

    if (window.confirm(`¿Estás seguro de eliminar la categoría "${category.name}"?`)) {
      try {
        await categoriesService.deleteCategory(currentUser.uid, category.id);
      } catch (error) {
        console.error('Error deleting category:', error);
        alert('Error al eliminar la categoría');
      }
    }
  };

  const handleSubmitForm = async (formData) => {
    try {
      if (editingCategory) {
        await categoriesService.updateCategory(currentUser.uid, editingCategory.id, formData);
      } else {
        await categoriesService.addCategory(currentUser.uid, formData);
      }
      setFormOpen(false);
      setEditingCategory(null);
    } catch (error) {
      console.error('Error saving category:', error);
      alert('Error al guardar la categoría');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">
          Catálogos de Categorías
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenForm}
          size="large"
        >
          Nueva Categoría
        </Button>
      </Box>

      <Alert severity="info" sx={{ mb: 3 }}>
        Las categorías predeterminadas no pueden ser editadas ni eliminadas. Puedes crear tus propias categorías personalizadas.
      </Alert>

      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={selectedTab}
          onChange={(e, newValue) => setSelectedTab(newValue)}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label="Todas" />
          <Tab label="Gastos" />
          <Tab label="Ingresos" />
        </Tabs>
      </Paper>

      {loading ? (
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <Typography color="text.secondary">Cargando categorías...</Typography>
        </Box>
      ) : (
        <Grid container spacing={2}>
          {filteredCategories.map((category, index) => {
            const IconComponent = getIconByName(category.icon);
            const isDefault = category.isDefault;
            // Create unique key combining isDefault flag with id to avoid duplicates
            const uniqueKey = isDefault ? `default-${category.id}` : `user-${category.id}-${index}`;

            return (
              <Grid item xs={12} sm={6} md={4} lg={3} key={uniqueKey}>
                <Card
                  sx={{
                    position: 'relative',
                    height: '100%',
                    border: isDefault ? 'none' : '2px solid',
                    borderColor: isDefault ? 'transparent' : 'primary.main',
                    '&:hover': {
                      boxShadow: 3
                    }
                  }}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                      <Avatar
                        sx={{
                          bgcolor: category.color,
                          width: 48,
                          height: 48
                        }}
                      >
                        <IconComponent sx={{ fontSize: 28, color: 'white' }} />
                      </Avatar>
                      {!isDefault && (
                        <Box>
                          <IconButton
                            size="small"
                            onClick={() => handleEditCategory(category)}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDeleteCategory(category)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      )}
                    </Box>

                    <Typography variant="h6" fontWeight="600" gutterBottom>
                      {category.name}
                    </Typography>

                    <Box sx={{ display: 'flex', gap: 0.5, mb: 1, flexWrap: 'wrap' }}>
                      <Chip
                        label={
                          category.type === 'expense'
                            ? 'Gasto'
                            : category.type === 'income'
                            ? 'Ingreso'
                            : 'Ambos'
                        }
                        size="small"
                        color={category.type === 'income' ? 'success' : 'default'}
                      />
                      {isDefault && (
                        <Chip label="Predeterminada" size="small" variant="outlined" />
                      )}
                    </Box>

                    {category.subcategories && category.subcategories.length > 0 && (
                      <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                          Subcategorías:
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {category.subcategories.slice(0, 3).map((sub, subIndex) => (
                            <Chip
                              key={`${uniqueKey}-sub-${sub.id}-${subIndex}`}
                              label={sub.name}
                              size="small"
                              variant="outlined"
                              sx={{ fontSize: '0.7rem' }}
                            />
                          ))}
                          {category.subcategories.length > 3 && (
                            <Chip
                              label={`+${category.subcategories.length - 3}`}
                              size="small"
                              variant="outlined"
                              sx={{ fontSize: '0.7rem' }}
                            />
                          )}
                        </Box>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {filteredCategories.length === 0 && !loading && (
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No hay categorías en esta sección
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenForm}
            sx={{ mt: 2 }}
          >
            Crear Primera Categoría
          </Button>
        </Box>
      )}

      <CategoryForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingCategory(null);
        }}
        onSubmit={handleSubmitForm}
        initialData={editingCategory}
      />
    </Box>
  );
}
