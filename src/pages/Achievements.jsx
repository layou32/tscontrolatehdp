import { Box, Typography, Paper, Grid, Card, CardContent } from '@mui/material';
import { defaultAchievements } from '../data/defaultAchievements';
import LockIcon from '@mui/icons-material/Lock';

export default function Achievements() {
  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Logros
      </Typography>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Tu Progreso
        </Typography>
        <Typography variant="h3" color="primary" fontWeight="bold">
          Nivel 1
        </Typography>
        <Typography color="text.secondary">
          0 / 100 XP para el siguiente nivel
        </Typography>
      </Paper>

      <Typography variant="h6" gutterBottom>
        Logros Disponibles
      </Typography>
      <Grid container spacing={2}>
        {defaultAchievements.map((achievement) => (
          <Grid item xs={12} sm={6} md={4} key={achievement.id}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h3" sx={{ mr: 2 }}>
                    {achievement.icon}
                  </Typography>
                  <LockIcon color="disabled" />
                </Box>
                <Typography variant="h6" gutterBottom>
                  {achievement.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {achievement.description}
                </Typography>
                <Typography variant="body2" color="primary" fontWeight="600">
                  +{achievement.xpReward} XP
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
