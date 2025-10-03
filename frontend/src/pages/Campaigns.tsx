import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Campaign as CampaignIcon,
  TrendingUp as TrendingUpIcon,
  People as PeopleIcon,
} from '@mui/icons-material';

interface Campaign {
  id: number;
  name: string;
  description: string;
  target_segment: string;
  min_predicted_spending?: number;
  max_predicted_spending?: number;
  is_active: boolean;
  created_at: string;
}

const Campaigns: React.FC = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([
    {
      id: 1,
      name: 'Programa VIP Elite',
      description: 'Beneficios exclusivos para clientes de alto valor',
      target_segment: 'Alto Valor',
      min_predicted_spending: 500000,
      is_active: true,
      created_at: '2024-01-15',
    },
    {
      id: 2,
      name: 'Cashback Plus',
      description: 'Programa de recompensas para clientes de valor medio',
      target_segment: 'Valor Medio',
      min_predicted_spending: 100000,
      max_predicted_spending: 499999,
      is_active: true,
      created_at: '2024-01-10',
    },
    {
      id: 3,
      name: 'Activación Nuevos Clientes',
      description: 'Campaña de onboarding para clientes nuevos',
      target_segment: 'Nuevo/Inactivo',
      max_predicted_spending: 49999,
      is_active: false,
      created_at: '2024-01-05',
    },
  ]);

  const [openDialog, setOpenDialog] = useState(false);
  const [newCampaign, setNewCampaign] = useState({
    name: '',
    description: '',
    target_segment: '',
    min_predicted_spending: '',
    max_predicted_spending: '',
  });

  const handleCreateCampaign = () => {
    const campaign: Campaign = {
      id: campaigns.length + 1,
      name: newCampaign.name,
      description: newCampaign.description,
      target_segment: newCampaign.target_segment,
      min_predicted_spending: newCampaign.min_predicted_spending ? 
        parseFloat(newCampaign.min_predicted_spending) : undefined,
      max_predicted_spending: newCampaign.max_predicted_spending ? 
        parseFloat(newCampaign.max_predicted_spending) : undefined,
      is_active: true,
      created_at: new Date().toISOString().split('T')[0],
    };

    setCampaigns([...campaigns, campaign]);
    setOpenDialog(false);
    setNewCampaign({
      name: '',
      description: '',
      target_segment: '',
      min_predicted_spending: '',
      max_predicted_spending: '',
    });
  };

  const getSegmentColor = (segment: string) => {
    switch (segment) {
      case 'Alto Valor':
        return 'success';
      case 'Valor Medio':
        return 'warning';
      case 'Valor Bajo':
        return 'info';
      case 'Nuevo/Inactivo':
        return 'default';
      default:
        return 'default';
    }
  };

  const toggleCampaignStatus = (id: number) => {
    setCampaigns(campaigns.map(campaign => 
      campaign.id === id 
        ? { ...campaign, is_active: !campaign.is_active }
        : campaign
    ));
  };

  const activeCampaigns = campaigns.filter(c => c.is_active);
  const inactiveCampaigns = campaigns.filter(c => !c.is_active);

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">
          Gestión de Campañas
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpenDialog(true)}
        >
          Nueva Campaña
        </Button>
      </Box>

      {/* Estadísticas de Campañas */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="body2">
                    Campañas Activas
                  </Typography>
                  <Typography variant="h4">
                    {activeCampaigns.length}
                  </Typography>
                </Box>
                <CampaignIcon sx={{ fontSize: 40, color: '#4caf50' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="body2">
                    Total Campañas
                  </Typography>
                  <Typography variant="h4">
                    {campaigns.length}
                  </Typography>
                </Box>
                <TrendingUpIcon sx={{ fontSize: 40, color: '#1976d2' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="body2">
                    Segmentos Objetivo
                  </Typography>
                  <Typography variant="h4">
                    {new Set(campaigns.map(c => c.target_segment)).size}
                  </Typography>
                </Box>
                <PeopleIcon sx={{ fontSize: 40, color: '#ff9800' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="body2">
                    ROI Estimado
                  </Typography>
                  <Typography variant="h4">
                    15.2%
                  </Typography>
                </Box>
                <TrendingUpIcon sx={{ fontSize: 40, color: '#9c27b0' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Campañas Activas */}
      <Typography variant="h5" gutterBottom>
        Campañas Activas
      </Typography>
      
      {activeCampaigns.length === 0 ? (
        <Alert severity="info" sx={{ mb: 3 }}>
          No hay campañas activas en este momento.
        </Alert>
      ) : (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {activeCampaigns.map((campaign) => (
            <Grid item xs={12} md={6} key={campaign.id}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Typography variant="h6" component="div">
                      {campaign.name}
                    </Typography>
                    <Chip
                      label={campaign.target_segment}
                      color={getSegmentColor(campaign.target_segment) as any}
                      size="small"
                    />
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {campaign.description}
                  </Typography>
                  
                  <Box mb={2}>
                    {campaign.min_predicted_spending && (
                      <Typography variant="body2">
                        <strong>Gasto mínimo:</strong> ${campaign.min_predicted_spending.toLocaleString()}
                      </Typography>
                    )}
                    {campaign.max_predicted_spending && (
                      <Typography variant="body2">
                        <strong>Gasto máximo:</strong> ${campaign.max_predicted_spending.toLocaleString()}
                      </Typography>
                    )}
                    <Typography variant="body2" color="text.secondary">
                      Creada: {new Date(campaign.created_at).toLocaleDateString()}
                    </Typography>
                  </Box>
                  
                  <Box display="flex" gap={1}>
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      onClick={() => toggleCampaignStatus(campaign.id)}
                    >
                      Pausar
                    </Button>
                    <Button size="small" variant="outlined">
                      Ver Detalles
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Campañas Inactivas */}
      {inactiveCampaigns.length > 0 && (
        <>
          <Typography variant="h5" gutterBottom>
            Campañas Inactivas
          </Typography>
          
          <Grid container spacing={3}>
            {inactiveCampaigns.map((campaign) => (
              <Grid item xs={12} md={6} key={campaign.id}>
                <Card sx={{ height: '100%', opacity: 0.7 }}>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Typography variant="h6" component="div">
                        {campaign.name}
                      </Typography>
                      <Chip
                        label={campaign.target_segment}
                        color={getSegmentColor(campaign.target_segment) as any}
                        size="small"
                        variant="outlined"
                      />
                    </Box>
                    
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {campaign.description}
                    </Typography>
                    
                    <Box display="flex" gap={1}>
                      <Button
                        size="small"
                        variant="contained"
                        color="success"
                        onClick={() => toggleCampaignStatus(campaign.id)}
                      >
                        Activar
                      </Button>
                      <Button size="small" variant="outlined">
                        Editar
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </>
      )}

      {/* Dialog para Nueva Campaña */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Crear Nueva Campaña</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <TextField
              fullWidth
              label="Nombre de la Campaña"
              value={newCampaign.name}
              onChange={(e) => setNewCampaign({ ...newCampaign, name: e.target.value })}
              sx={{ mb: 2 }}
            />
            
            <TextField
              fullWidth
              label="Descripción"
              multiline
              rows={3}
              value={newCampaign.description}
              onChange={(e) => setNewCampaign({ ...newCampaign, description: e.target.value })}
              sx={{ mb: 2 }}
            />
            
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Segmento Objetivo</InputLabel>
              <Select
                value={newCampaign.target_segment}
                onChange={(e) => setNewCampaign({ ...newCampaign, target_segment: e.target.value })}
                label="Segmento Objetivo"
              >
                <MenuItem value="Alto Valor">Alto Valor</MenuItem>
                <MenuItem value="Valor Medio">Valor Medio</MenuItem>
                <MenuItem value="Valor Bajo">Valor Bajo</MenuItem>
                <MenuItem value="Nuevo/Inactivo">Nuevo/Inactivo</MenuItem>
              </Select>
            </FormControl>
            
            <TextField
              fullWidth
              label="Gasto Mínimo (opcional)"
              type="number"
              value={newCampaign.min_predicted_spending}
              onChange={(e) => setNewCampaign({ ...newCampaign, min_predicted_spending: e.target.value })}
              sx={{ mb: 2 }}
            />
            
            <TextField
              fullWidth
              label="Gasto Máximo (opcional)"
              type="number"
              value={newCampaign.max_predicted_spending}
              onChange={(e) => setNewCampaign({ ...newCampaign, max_predicted_spending: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>
            Cancelar
          </Button>
          <Button 
            onClick={handleCreateCampaign}
            variant="contained"
            disabled={!newCampaign.name || !newCampaign.target_segment}
          >
            Crear Campaña
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Campaigns;
