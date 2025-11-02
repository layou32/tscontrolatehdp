import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Container,
  Alert,
  Divider,
  Stack
} from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError('');
      setLoading(true);
      await login(email, password);
      navigate('/dashboard');
    } catch (error) {
      if (error.code === 'auth/user-not-found') {
        setError('Usuario no encontrado');
      } else if (error.code === 'auth/wrong-password') {
        setError('Contraseña incorrecta');
      } else if (error.code === 'auth/invalid-email') {
        setError('Email inválido');
      } else {
        setError('Error al iniciar sesión: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setError('');
      setLoading(true);
      await loginWithGoogle();
      navigate('/dashboard');
    } catch (error) {
      // Ignore popup closed by user (not an error)
      if (error.code === 'auth/popup-closed-by-user') {
        console.log('Usuario cerró el popup de login');
        return;
      }

      // Ignore cancelled popup
      if (error.code === 'auth/cancelled-popup-request') {
        console.log('Solicitud de popup cancelada');
        return;
      }

      // Handle specific errors
      if (error.code === 'auth/unauthorized-domain') {
        setError('Dominio no autorizado. Contacta al administrador.');
      } else if (error.code === 'auth/operation-not-allowed') {
        setError('Google Sign-In no está habilitado. Contacta al administrador.');
      } else if (error.code === 'auth/account-exists-with-different-credential') {
        setError(error.message);
      } else {
        setError('Error al iniciar sesión con Google: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }}
    >
      <Container maxWidth="sm">
        <Paper elevation={6} sx={{ p: 4, borderRadius: 3 }}>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <AccountBalanceWalletIcon sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
            <Typography variant="h4" gutterBottom fontWeight="bold">
              ContolateHDP
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Controla tus gastos como nunca antes
            </Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              margin="normal"
              required
              autoComplete="email"
              autoFocus
            />
            <TextField
              fullWidth
              label="Contraseña"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              margin="normal"
              required
              autoComplete="current-password"
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              sx={{ mt: 3, mb: 2, py: 1.5 }}
            >
              Iniciar Sesión
            </Button>

            <Divider sx={{ my: 2 }}>o</Divider>

            <Button
              fullWidth
              variant="outlined"
              size="large"
              startIcon={<GoogleIcon />}
              onClick={handleGoogleLogin}
              disabled={loading}
              sx={{ py: 1.5 }}
            >
              Continuar con Google
            </Button>

            <Stack direction="row" spacing={1} justifyContent="center" sx={{ mt: 3 }}>
              <Typography variant="body2" color="text.secondary">
                ¿No tienes cuenta?
              </Typography>
              <Link to="/register" style={{ textDecoration: 'none' }}>
                <Typography variant="body2" color="primary.main" fontWeight="600">
                  Regístrate aquí
                </Typography>
              </Link>
            </Stack>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
