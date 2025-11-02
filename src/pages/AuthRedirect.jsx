import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import { useAuth } from '../context/AuthContext';

export default function AuthRedirect() {
  const { currentUser, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) {
      return;
    }

    if (currentUser) {
      navigate('/dashboard', { replace: true });
    }
  }, [currentUser, loading, navigate]);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        gap: 2
      }}
    >
      {loading ? (
        <>
          <CircularProgress color="primary" />
          <Typography variant="h6">Procesando autenticación…</Typography>
          <Typography variant="body2" color="text.secondary">
            Este proceso puede tardar unos segundos.
          </Typography>
        </>
      ) : (
        <>
          <Typography variant="h6" gutterBottom>
            No pudimos completar el inicio de sesión.
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Intenta de nuevo o usa tu correo y contraseña.
          </Typography>
          <Button variant="contained" onClick={() => navigate('/login', { replace: true })}>
            Volver al login
          </Button>
        </>
      )}
    </Box>
  );
}
