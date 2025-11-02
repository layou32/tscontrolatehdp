import {
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
  Chip,
  Avatar,
  AvatarGroup,
  Button
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import PeopleIcon from '@mui/icons-material/People';
import { useNavigate } from 'react-router-dom';

export default function WorkspaceCard({ workspace, currentUserId, onEdit, onDelete, onInvite }) {
  const navigate = useNavigate();

  // Check if current user is admin using memberDetails
  const isAdmin = workspace.memberDetails?.[currentUserId]?.role === 'admin';
  const memberCount = workspace.members?.length || 0;

  // Get member details array for display
  const memberDetailsArray = workspace.members?.map(userId => ({
    userId,
    ...workspace.memberDetails?.[userId]
  })) || [];

  return (
    <Card sx={{ height: '100%', '&:hover': { boxShadow: 3 }, cursor: 'pointer' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" fontWeight="600" gutterBottom>
              {workspace.name}
            </Typography>
            {workspace.description && (
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {workspace.description}
              </Typography>
            )}
          </Box>
          {isAdmin && (
            <Box>
              <IconButton size="small" onClick={(e) => { e.stopPropagation(); onEdit(workspace); }}>
                <EditIcon fontSize="small" />
              </IconButton>
              <IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); onDelete(workspace.id); }}>
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Box>
          )}
        </Box>

        <Box sx={{ display: 'flex', gap: 0.5, mb: 2, flexWrap: 'wrap' }}>
          {isAdmin && (
            <Chip label="Admin" size="small" color="primary" variant="outlined" />
          )}
          <Chip
            icon={<PeopleIcon />}
            label={`${memberCount} ${memberCount === 1 ? 'miembro' : 'miembros'}`}
            size="small"
            variant="outlined"
          />
        </Box>

        {/* Member Avatars */}
        {memberDetailsArray && memberDetailsArray.length > 0 && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
              Miembros:
            </Typography>
            <AvatarGroup max={4}>
              {memberDetailsArray.map((member, index) => (
                <Avatar
                  key={member.userId || index}
                  sx={{ width: 32, height: 32, fontSize: '0.875rem' }}
                  title={member.email || 'Usuario'}
                >
                  {(member.email || 'U').charAt(0).toUpperCase()}
                </Avatar>
              ))}
            </AvatarGroup>
          </Box>
        )}

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            fullWidth
            variant="outlined"
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/expenses?workspace=${workspace.id}`);
            }}
          >
            Ver Gastos
          </Button>
          {isAdmin && (
            <Button
              variant="outlined"
              size="small"
              startIcon={<GroupAddIcon />}
              onClick={(e) => {
                e.stopPropagation();
                onInvite(workspace);
              }}
            >
              Invitar
            </Button>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
