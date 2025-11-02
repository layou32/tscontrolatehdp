import { Box, Typography, Paper, List, ListItem, ListItemText, Switch } from '@mui/material';
import { useThemeMode } from '../context/ThemeContext';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import NotificationsIcon from '@mui/icons-material/Notifications';

export default function Settings() {
  const { mode, toggleTheme } = useThemeMode();

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Configuración
      </Typography>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Apariencia
        </Typography>
        <List>
          <ListItem>
            <Brightness4Icon sx={{ mr: 2 }} />
            <ListItemText
              primary="Modo Oscuro"
              secondary="Activa o desactiva el tema oscuro"
            />
            <Switch checked={mode === 'dark'} onChange={toggleTheme} />
          </ListItem>
        </List>

        <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
          Notificaciones
        </Typography>
        <List>
          <ListItem>
            <NotificationsIcon sx={{ mr: 2 }} />
            <ListItemText
              primary="Notificaciones Push"
              secondary="Recibe alertas de presupuestos y pagos"
            />
            <Switch defaultChecked />
          </ListItem>
        </List>
      </Paper>
    </Box>
  );
}
