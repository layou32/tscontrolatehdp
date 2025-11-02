import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Box,
  Button,
  Typography,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Grid,
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Avatar,
  Tooltip,
  CircularProgress
} from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { expensesService } from '../services/expenses.service';
import { formatCurrency, formatDate } from '../utils/formatters';
import { categoriesService } from '../services/categories.service';
import { defaultCategories } from '../data/defaultCategories';
import { getIconByName } from '../utils/iconHelper';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import ReceiptScanner from '../components/expenses/ReceiptScanner';
import ExportButton from '../components/common/ExportButton';
import { aiService } from '../services/ai.service';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';

export default function Expenses() {
  const { currentUser } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState(defaultCategories);
  const [openDialog, setOpenDialog] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [formData, setFormData] = useState({
    amount: '',
    category: '',
    subcategory: '',
    description: '',
    type: 'expense',
    date: new Date().toISOString().split('T')[0]
  });
  const [editingId, setEditingId] = useState(null);
  const [suggestingCategory, setSuggestingCategory] = useState(false);
  const [categorySuggestion, setCategorySuggestion] = useState(null);

  useEffect(() => {
    if (!currentUser) return;

    const unsubscribeExpenses = expensesService.subscribeToExpenses(
      currentUser.uid,
      null,
      (data) => {
        setExpenses(data);
      }
    );

    const unsubscribeCategories = categoriesService.subscribeToCategories(
      currentUser.uid,
      (data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCategories(data);
        } else {
          setCategories(defaultCategories);
        }
      }
    );

    return () => {
      if (typeof unsubscribeExpenses === 'function') {
        unsubscribeExpenses();
      }
      if (typeof unsubscribeCategories === 'function') {
        unsubscribeCategories();
      }
    };
  }, [currentUser]);

  const handleOpenDialog = () => {
    setOpenDialog(true);
    setEditingId(null);
    setFormData({
      amount: '',
      category: '',
      subcategory: '',
      description: '',
      type: 'expense',
      date: new Date().toISOString().split('T')[0]
    });
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingId(null);
    setCategorySuggestion(null);
    setSuggestingCategory(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      if (name === 'type') {
        return {
          ...prev,
          type: value,
          category: '',
          subcategory: ''
        };
      }

      if (name === 'category') {
        return {
          ...prev,
          category: value,
          subcategory: ''
        };
      }

      return {
        ...prev,
        [name]: value
      };
    });

    // Auto-suggest category when description changes
    if (name === 'description' && value.length > 3 && !editingId) {
      debouncedSuggestCategory(e.target.value);
    }
  };

  // Debounced category suggestion
  const debouncedSuggestCategory = useCallback(
    debounce(async (description) => {
      if (!aiService.isAvailable() && description.length < 5) return;

      setSuggestingCategory(true);
      try {
        const suggestion = await aiService.suggestCategory(description);
        setCategorySuggestion(suggestion);
      } catch (error) {
        console.error('Error suggesting category:', error);
      } finally {
        setSuggestingCategory(false);
      }
    }, 1000),
    []
  );

  // Debounce helper
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  const applySuggestedCategory = () => {
    if (categorySuggestion) {
      setFormData(prev => ({
        ...prev,
        category: categorySuggestion.category,
        subcategory: ''
      }));
      setCategorySuggestion(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const expenseData = {
        ...formData,
        subcategory: formData.subcategory || null
      };

      if (editingId) {
        await expensesService.updateExpense(editingId, expenseData);
      } else {
        await expensesService.addExpense(currentUser.uid, null, expenseData);
      }
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving expense:', error);
    }
  };

  const handleScanReceipt = () => {
    setScannerOpen(true);
  };

  const handleDataExtracted = (data) => {
    // Auto-fill form with extracted data
    setFormData(prev => ({
      ...prev,
      amount: data.amount || prev.amount,
      date: data.date || prev.date,
      description: data.merchant || prev.description
    }));
    // Open the expense dialog
    setOpenDialog(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar este gasto?')) {
      try {
        await expensesService.deleteExpense(id);
      } catch (error) {
        console.error('Error deleting expense:', error);
      }
    }
  };

  const handleEdit = (expense) => {
    setEditingId(expense.id);
    setFormData({
      amount: expense.amount,
      category: expense.category,
      subcategory: expense.subcategory || '',
      description: expense.description,
      type: expense.type,
      date: expense.date.toDate ? expense.date.toDate().toISOString().split('T')[0] : expense.date
    });
    setOpenDialog(true);
  };

  const expenseCategories = useMemo(
    () => categories.filter(cat => cat.type === 'expense' || cat.type === 'both'),
    [categories]
  );
  const incomeCategories = useMemo(
    () => categories.filter(cat => cat.type === 'income' || cat.type === 'both'),
    [categories]
  );
  const availableCategories = formData.type === 'expense' ? expenseCategories : incomeCategories;
  const selectedCategory = useMemo(
    () => availableCategories.find(cat => cat.name === formData.category),
    [availableCategories, formData.category]
  );
  const availableSubcategories = useMemo(
    () => (selectedCategory?.subcategories || []).map((sub) => ({
      id: sub.id || sub.name,
      name: sub.name
    })),
    [selectedCategory]
  );

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">
          Gastos e Ingresos
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <ExportButton
            data={expenses}
            filename="gastos_ingresos"
            type="expenses"
            variant="outlined"
            size="large"
          />
          <Button
            variant="outlined"
            startIcon={<CameraAltIcon />}
            onClick={handleScanReceipt}
            size="large"
          >
            Escanear Ticket
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenDialog}
            size="large"
          >
            Agregar Transacción
          </Button>
        </Box>
      </Box>

      <Paper sx={{ p: 3 }}>
        {expenses.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 6 }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No hay transacciones registradas
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Comienza registrando tu primer gasto o ingreso
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleOpenDialog}
            >
              Agregar Primera Transacción
            </Button>
          </Box>
        ) : (
          <List>
            {expenses.map((expense) => (
              <ListItem
                key={expense.id}
                sx={{
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                  '&:last-child': { borderBottom: 'none' }
                }}
                secondaryAction={
                  <Box>
                    <IconButton onClick={() => handleEdit(expense)} size="small">
                      <EditIcon />
                    </IconButton>
                    <IconButton onClick={() => handleDelete(expense.id)} size="small" color="error">
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                }
              >
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography fontWeight="600">{expense.description}</Typography>
                      <Chip
                        label={expense.category}
                        size="small"
                        color={expense.type === 'income' ? 'success' : 'default'}
                      />
                    </Box>
                  }
                  secondary={`${formatDate(expense.date)}${
                    expense.subcategory ? ` · ${expense.subcategory}` : ''
                  }`}
                />
                <Typography
                  variant="h6"
                  fontWeight="bold"
                  color={expense.type === 'income' ? 'success.main' : 'error.main'}
                  sx={{ mr: 8 }}
                >
                  {expense.type === 'income' ? '+' : '-'}
                  {formatCurrency(expense.amount)}
                </Typography>
              </ListItem>
            ))}
          </List>
        )}
      </Paper>

      {/* Dialog for Add/Edit */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingId ? 'Editar Transacción' : 'Nueva Transacción'}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  label="Tipo"
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  required
                >
                  <MenuItem value="expense">Gasto</MenuItem>
                  <MenuItem value="income">Ingreso</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Monto"
                  name="amount"
                  type="number"
                  value={formData.amount}
                  onChange={handleChange}
                  required
                  inputProps={{ step: '0.01', min: '0' }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  label="Categoría"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  helperText={
                    suggestingCategory ? 'Analizando con IA...' :
                    categorySuggestion ? `IA sugiere: ${categorySuggestion.category} (${categorySuggestion.confidence === 'high' ? 'Alta confianza' : categorySuggestion.confidence === 'medium' ? 'Media confianza' : 'Baja confianza'})` : ''
                  }
                  InputProps={{
                    endAdornment: suggestingCategory ? (
                      <CircularProgress size={20} />
                    ) : categorySuggestion && formData.category !== categorySuggestion.category ? (
                      <Tooltip title={`Aplicar sugerencia: ${categorySuggestion.category}`}>
                        <IconButton onClick={applySuggestedCategory} size="small" color="primary">
                          <AutoFixHighIcon />
                        </IconButton>
                      </Tooltip>
                    ) : null
                  }}
                >
                  {availableCategories.map((cat, index) => {
                    const IconComponent = getIconByName(cat.icon);
                    const isSuggested = categorySuggestion?.category === cat.name;
                    return (
                      <MenuItem key={`${cat.id}-${index}`} value={cat.name}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, width: '100%' }}>
                          <Avatar
                            sx={{
                              bgcolor: cat.color,
                              width: 32,
                              height: 32
                            }}
                          >
                            <IconComponent sx={{ fontSize: 20, color: 'white' }} />
                          </Avatar>
                          <Typography>{cat.name}</Typography>
                          {isSuggested && (
                            <Chip
                              label="Sugerida por IA"
                              size="small"
                              color="primary"
                              icon={<AutoFixHighIcon />}
                              sx={{ ml: 'auto' }}
                            />
                          )}
                        </Box>
                      </MenuItem>
                    );
                  })}
                </TextField>
              </Grid>
              {availableSubcategories.length > 0 && (
                <Grid item xs={12}>
                  <TextField
                    select
                    fullWidth
                    label="Subcategoría"
                    name="subcategory"
                    value={formData.subcategory}
                    onChange={handleChange}
                  >
                    {availableSubcategories.map((sub) => (
                      <MenuItem key={sub.id} value={sub.name}>
                        {sub.name}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
              )}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Descripción"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Fecha"
                  name="date"
                  type="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancelar</Button>
            <Button type="submit" variant="contained">
              {editingId ? 'Guardar Cambios' : 'Agregar'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Receipt Scanner Dialog */}
      <ReceiptScanner
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDataExtracted={handleDataExtracted}
      />
    </Box>
  );
}
