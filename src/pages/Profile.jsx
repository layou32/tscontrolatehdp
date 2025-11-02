import { Box, Typography, Paper, Avatar, Divider } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import EmailIcon from '@mui/icons-material/Email';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';

export default function Profile() {
  const { currentUser, userProfile } = useAuth();

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Mi Perfil
      </Typography>

      <Paper sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
          <Avatar
            src={currentUser?.photoURL}
            sx={{ width: 100, height: 100, mr: 3 }}
          >
            {currentUser?.displayName?.charAt(0)}
          </Avatar>
          <Box>
            <Typography variant="h5" fontWeight="bold">
              {currentUser?.displayName || 'Usuario'}
            </Typography>
            <Typography color="text.secondary">
              Nivel {userProfile?.stats?.level || 1}
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ my: 3 }} />

        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <EmailIcon sx={{ mr: 1, color: 'text.secondary' }} />
            <Typography variant="body2" color="text.secondary">
              Email
            </Typography>
          </Box>
          <Typography>{currentUser?.email}</Typography>
        </Box>

        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <CalendarTodayIcon sx={{ mr: 1, color: 'text.secondary' }} />
            <Typography variant="body2" color="text.secondary">
              Miembro desde
            </Typography>
          </Box>
          <Typography>
            {userProfile?.createdAt ? new Date(userProfile.createdAt.seconds * 1000).toLocaleDateString('es-MX') : 'N/A'}
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
}
