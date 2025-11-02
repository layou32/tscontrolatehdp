import { useState, useRef } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  CircularProgress,
  Alert,
  IconButton
} from '@mui/material';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import PhotoLibraryIcon from '@mui/icons-material/PhotoLibrary';
import CloseIcon from '@mui/icons-material/Close';
import { ocrService } from '../../services/ocr.service';

export default function ReceiptScanner({ open, onClose, onDataExtracted }) {
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const handleImageSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Por favor selecciona un archivo de imagen válido');
        return;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setError('La imagen es demasiado grande. Máximo 10MB');
        return;
      }

      setSelectedImage(file);
      setError('');

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProcessReceipt = async () => {
    if (!selectedImage) {
      setError('Por favor selecciona una imagen primero');
      return;
    }

    setProcessing(true);
    setProgress(0);
    setError('');

    try {
      const extractedData = await ocrService.processReceipt(
        selectedImage,
        (progressValue) => {
          setProgress(Math.round(progressValue * 100));
        }
      );

      // Pass extracted data and image to parent
      onDataExtracted({
        ...extractedData,
        imageFile: selectedImage
      });

      handleClose();
    } catch (error) {
      console.error('Error processing receipt:', error);
      setError('Error al procesar el ticket. Por favor intenta de nuevo.');
    } finally {
      setProcessing(false);
      setProgress(0);
    }
  };

  const handleClose = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setProcessing(false);
    setProgress(0);
    setError('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          Escanear Ticket
          <IconButton onClick={handleClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {!imagePreview ? (
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Toma una foto del ticket o sube una imagen para extraer automáticamente el monto, fecha y establecimiento.
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
              {/* Camera Input */}
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleImageSelect}
                style={{ display: 'none' }}
              />
              <Button
                variant="outlined"
                size="large"
                startIcon={<CameraAltIcon />}
                onClick={() => cameraInputRef.current?.click()}
                fullWidth
              >
                Tomar Foto
              </Button>

              {/* File Input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                style={{ display: 'none' }}
              />
              <Button
                variant="outlined"
                size="large"
                startIcon={<PhotoLibraryIcon />}
                onClick={() => fileInputRef.current?.click()}
                fullWidth
              >
                Subir Imagen
              </Button>
            </Box>

            <Alert severity="info" sx={{ mt: 3 }}>
              <Typography variant="caption">
                💡 <strong>Consejo:</strong> Asegúrate de que el ticket esté bien iluminado y sin sombras para mejores resultados.
              </Typography>
            </Alert>
          </Box>
        ) : (
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Vista previa de la imagen:
            </Typography>

            <Box
              sx={{
                position: 'relative',
                width: '100%',
                maxHeight: 400,
                overflow: 'hidden',
                borderRadius: 1,
                border: '1px solid',
                borderColor: 'divider'
              }}
            >
              <img
                src={imagePreview}
                alt="Receipt preview"
                style={{
                  width: '100%',
                  height: 'auto',
                  display: 'block'
                }}
              />
            </Box>

            <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
              <Button
                variant="outlined"
                onClick={() => {
                  setSelectedImage(null);
                  setImagePreview(null);
                }}
                fullWidth
              >
                Cambiar Imagen
              </Button>
              <Button
                variant="contained"
                onClick={handleProcessReceipt}
                disabled={processing}
                fullWidth
              >
                {processing ? (
                  <>
                    <CircularProgress size={20} sx={{ mr: 1 }} />
                    Procesando...
                  </>
                ) : (
                  'Escanear Ticket'
                )}
              </Button>
            </Box>

            {processing && (
              <Alert severity="info" sx={{ mt: 2 }}>
                <Box sx={{ width: '100%' }}>
                  <Typography variant="caption" sx={{ mb: 1, display: 'block' }}>
                    Analizando la imagen... {progress}%
                  </Typography>
                  <Box
                    sx={{
                      width: '100%',
                      height: 4,
                      bgcolor: 'grey.300',
                      borderRadius: 1,
                      overflow: 'hidden'
                    }}
                  >
                    <Box
                      sx={{
                        width: `${progress}%`,
                        height: '100%',
                        bgcolor: 'primary.main',
                        transition: 'width 0.3s ease'
                      }}
                    />
                  </Box>
                </Box>
              </Alert>
            )}
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={processing}>
          Cancelar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
