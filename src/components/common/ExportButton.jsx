import { useState } from 'react';
import {
  Button,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  CircularProgress
} from '@mui/material';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import DescriptionIcon from '@mui/icons-material/Description';
import TableChartIcon from '@mui/icons-material/TableChart';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { exportService } from '../../services/export.service';

export default function ExportButton({
  data,
  filename = 'reporte',
  variant = 'outlined',
  size = 'medium',
  disabled = false
}) {
  const [anchorEl, setAnchorEl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exportFormat, setExportFormat] = useState('');

  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
    setExportFormat('');
  };

  const handleExport = async (format) => {
    if (!data || data.length === 0) {
      alert('No hay datos para exportar');
      return;
    }

    setExportFormat(format);
    setLoading(true);

    try {
      switch (format) {
        case 'csv':
          await exportService.exportToCSV(data, filename);
          break;
        case 'excel':
          await exportService.exportToExcel(data, filename);
          break;
        case 'pdf':
          await exportService.exportToPDF(data, filename);
          break;
        default:
          throw new Error('Formato no soportado');
      }

      handleClose();
    } catch (error) {
      console.error('Error al exportar:', error);
      alert(`Error al exportar: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const exportOptions = [
    {
      format: 'csv',
      label: 'Exportar como CSV',
      icon: <DescriptionIcon />,
      description: 'Archivo de valores separados por comas'
    },
    {
      format: 'excel',
      label: 'Exportar como Excel',
      icon: <TableChartIcon />,
      description: 'Libro de Excel (.xls)'
    },
    {
      format: 'pdf',
      label: 'Exportar como PDF',
      icon: <PictureAsPdfIcon />,
      description: 'Documento PDF para imprimir'
    }
  ];

  return (
    <>
      <Button
        variant={variant}
        size={size}
        startIcon={loading ? <CircularProgress size={20} /> : <FileDownloadIcon />}
        onClick={handleClick}
        disabled={disabled || loading || !data || data.length === 0}
      >
        {loading ? `Exportando...` : 'Exportar'}
      </Button>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        PaperProps={{
          sx: { width: 280 }
        }}
      >
        {exportOptions.map((option) => (
          <MenuItem
            key={option.format}
            onClick={() => handleExport(option.format)}
            disabled={loading}
          >
            <ListItemIcon>
              {loading && exportFormat === option.format ? (
                <CircularProgress size={20} />
              ) : (
                option.icon
              )}
            </ListItemIcon>
            <ListItemText
              primary={option.label}
              secondary={option.description}
              secondaryTypographyProps={{ variant: 'caption' }}
            />
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
