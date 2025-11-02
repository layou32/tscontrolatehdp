import { Box, Grid, Typography } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';

const predefinedColors = [
  '#FF6B6B', '#4ECDC4', '#A8E6CF', '#FFD93D', '#95E1D3',
  '#F38181', '#AA96DA', '#FCBAD3', '#FFFFD2', '#A8D8EA',
  '#B8B8B8', '#4CAF50', '#8BC34A', '#CDDC39', '#FFC107',
  '#FF9800', '#FF5722', '#9E9E9E', '#607D8B', '#3F51B5',
  '#2196F3', '#00BCD4', '#009688', '#FFEB3B', '#F44336',
  '#E91E63', '#9C27B0', '#673AB7', '#795548', '#9E9D24'
];

export default function ColorPicker({ selected, onSelect }) {
  return (
    <Box>
      <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
        Seleccionar Color
      </Typography>
      <Grid container spacing={1}>
        {predefinedColors.map((color, index) => (
          <Grid item key={`color-${index}-${color}`}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                bgcolor: color,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: selected === color ? '3px solid #000' : '2px solid #ddd',
                '&:hover': {
                  transform: 'scale(1.1)',
                  transition: 'transform 0.2s'
                }
              }}
              onClick={() => onSelect(color)}
            >
              {selected === color && (
                <CheckIcon sx={{ color: 'white', fontSize: 20 }} />
              )}
            </Box>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
