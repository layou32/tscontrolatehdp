import { useState } from 'react';
import {
  Box,
  Snackbar,
  Alert,
  Button,
  IconButton,
  Badge,
  Tooltip,
  CircularProgress
} from '@mui/material';
import CloudOffIcon from '@mui/icons-material/CloudOff';
import CloudDoneIcon from '@mui/icons-material/CloudDone';
import SyncIcon from '@mui/icons-material/Sync';
import CloseIcon from '@mui/icons-material/Close';
import { useOffline } from '../../hooks/useOffline';

export default function OfflineIndicator() {
  const { isOnline, pendingCount, isSyncing, syncError, triggerSync } = useOffline();
  const [showOfflineSnackbar, setShowOfflineSnackbar] = useState(!isOnline);

  // Show snackbar when going offline
  const handleCloseSnackbar = () => {
    setShowOfflineSnackbar(false);
  };

  // Handle manual sync
  const handleSync = () => {
    triggerSync();
  };

  return (
    <>
      {/* Offline Status Snackbar */}
      <Snackbar
        open={!isOnline && showOfflineSnackbar}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        autoHideDuration={null}
      >
        <Alert
          severity="warning"
          icon={<CloudOffIcon />}
          action={
            <IconButton
              size="small"
              color="inherit"
              onClick={handleCloseSnackbar}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          }
          sx={{ width: '100%' }}
        >
          Sin conexión - Los cambios se guardarán localmente
        </Alert>
      </Snackbar>

      {/* Back Online Snackbar */}
      <Snackbar
        open={isOnline && pendingCount > 0}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        autoHideDuration={6000}
      >
        <Alert
          severity="info"
          icon={<CloudDoneIcon />}
          action={
            isSyncing ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              <Button color="inherit" size="small" onClick={handleSync}>
                Sincronizar ahora
              </Button>
            )
          }
        >
          {isSyncing
            ? `Sincronizando ${pendingCount} cambio(s)...`
            : `${pendingCount} cambio(s) pendiente(s) de sincronizar`}
        </Alert>
      </Snackbar>

      {/* Sync Error Snackbar */}
      <Snackbar
        open={!!syncError}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        autoHideDuration={6000}
      >
        <Alert severity="error">
          {syncError}
        </Alert>
      </Snackbar>

      {/* Floating Sync Button (when pending and online) */}
      {isOnline && pendingCount > 0 && !isSyncing && (
        <Tooltip title="Sincronizar cambios pendientes">
          <Box
            sx={{
              position: 'fixed',
              bottom: 24,
              right: 24,
              zIndex: 1000
            }}
          >
            <Badge badgeContent={pendingCount} color="primary">
              <IconButton
                onClick={handleSync}
                sx={{
                  bgcolor: 'primary.main',
                  color: 'white',
                  '&:hover': {
                    bgcolor: 'primary.dark'
                  },
                  boxShadow: 3,
                  width: 56,
                  height: 56
                }}
              >
                <SyncIcon />
              </IconButton>
            </Badge>
          </Box>
        </Tooltip>
      )}

      {/* Syncing Indicator */}
      {isSyncing && (
        <Box
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            zIndex: 1000
          }}
        >
          <Box
            sx={{
              bgcolor: 'primary.main',
              color: 'white',
              borderRadius: '50%',
              width: 56,
              height: 56,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 3
            }}
          >
            <CircularProgress size={32} color="inherit" />
          </Box>
        </Box>
      )}
    </>
  );
}
