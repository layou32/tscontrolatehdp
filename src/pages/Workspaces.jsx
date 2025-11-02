import { useState, useEffect } from 'react';
import { Box, Typography, Button, Grid, Alert } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useAuth } from '../context/AuthContext';
import { workspacesService } from '../services/workspaces.service';
import WorkspaceForm from '../components/workspace/WorkspaceForm';
import WorkspaceCard from '../components/workspace/WorkspaceCard';
import InviteMemberModal from '../components/workspace/InviteMemberModal';

export default function Workspaces() {
  const { currentUser, userProfile } = useAuth();
  const [workspaces, setWorkspaces] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [editingWorkspace, setEditingWorkspace] = useState(null);
  const [selectedWorkspace, setSelectedWorkspace] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;

    setLoading(true);
    const unsubscribe = workspacesService.subscribeToWorkspaces(
      currentUser.uid,
      (data) => {
        setWorkspaces(data);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  const handleOpenForm = () => {
    setEditingWorkspace(null);
    setFormOpen(true);
  };

  const handleEditWorkspace = (workspace) => {
    setEditingWorkspace(workspace);
    setFormOpen(true);
  };

  const handleDeleteWorkspace = async (workspaceId) => {
    if (window.confirm('¿Estás seguro de eliminar este espacio? Esto eliminará todos los gastos compartidos.')) {
      try {
        await workspacesService.deleteWorkspace(workspaceId);
      } catch (error) {
        console.error('Error deleting workspace:', error);
        alert('Error al eliminar el espacio');
      }
    }
  };

  const handleSubmitForm = async (formData) => {
    try {
      if (editingWorkspace) {
        await workspacesService.updateWorkspace(editingWorkspace.id, formData);
      } else {
        await workspacesService.createWorkspace(currentUser.uid, {
          ...formData,
          creatorEmail: userProfile?.email || currentUser.email
        });
      }
      setFormOpen(false);
      setEditingWorkspace(null);
    } catch (error) {
      console.error('Error saving workspace:', error);
      alert('Error al guardar el espacio');
    }
  };

  const handleOpenInvite = (workspace) => {
    setSelectedWorkspace(workspace);
    setInviteOpen(true);
  };

  const handleInviteMember = async (email) => {
    try {
      // TODO: In production, you should look up the userId from the email
      // For now, we'll use the email as the userId placeholder
      // You would query the users collection to find the userId by email
      const memberUserId = email; // This should be replaced with actual userId lookup

      await workspacesService.inviteMember(
        selectedWorkspace.id,
        email,
        currentUser.uid,
        memberUserId
      );
      setInviteOpen(false);
      setSelectedWorkspace(null);
    } catch (error) {
      console.error('Error inviting member:', error);
      alert('Error al invitar al miembro. Asegúrate de que el usuario exista en el sistema.');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">
          Espacios Compartidos
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenForm}
          size="large"
        >
          Crear Espacio
        </Button>
      </Box>

      <Alert severity="info" sx={{ mb: 3 }}>
        Los espacios compartidos te permiten gestionar gastos con tu pareja, familia o roommates en tiempo real.
      </Alert>

      {loading ? (
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <Typography color="text.secondary">Cargando espacios...</Typography>
        </Box>
      ) : workspaces.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No tienes espacios compartidos
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Crea tu primer espacio para comenzar a compartir gastos
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenForm}
          >
            Crear Primer Espacio
          </Button>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {workspaces.map((workspace) => (
            <Grid item xs={12} md={6} lg={4} key={workspace.id}>
              <WorkspaceCard
                workspace={workspace}
                currentUserId={currentUser.uid}
                onEdit={handleEditWorkspace}
                onDelete={handleDeleteWorkspace}
                onInvite={handleOpenInvite}
              />
            </Grid>
          ))}
        </Grid>
      )}

      <WorkspaceForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingWorkspace(null);
        }}
        onSubmit={handleSubmitForm}
        initialData={editingWorkspace}
      />

      <InviteMemberModal
        open={inviteOpen}
        onClose={() => {
          setInviteOpen(false);
          setSelectedWorkspace(null);
        }}
        onInvite={handleInviteMember}
        workspaceName={selectedWorkspace?.name || ''}
      />
    </Box>
  );
}
