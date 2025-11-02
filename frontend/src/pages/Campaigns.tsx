import React, { useState, useEffect } from 'react';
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
  Paper,
  Slider,
  Divider,
  LinearProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  Add as AddIcon,
  Campaign as CampaignIcon,
  TrendingUp as TrendingUpIcon,
  People as PeopleIcon,
  Psychology as PsychologyIcon,
  AttachMoney as AttachMoneyIcon,
  ExpandMore as ExpandMoreIcon,
  Lightbulb as LightbulbIcon,
} from '@mui/icons-material';
import CampaignIntelligence from '../components/CampaignIntelligence';

interface Campaign {
  id: number;
  name: string;
  description: string;
  target_segment: string;
  min_predicted_spending?: number;
  max_predicted_spending?: number;
  is_active: boolean;
  created_at: string;
  estimated_roi?: number;
  budget?: number;
  reach?: number;
}

interface SegmentPrediction {
  segment: string;
  customer_count: number;
  predicted_total_spending: number;
  avg_predicted_spending: number;
  confidence: number;
  recommended_budget: number;
  estimated_roi: number;
}

interface CampaignRecommendation {
  id: string;
  title: string;
  description: string;
  target_segments: string[];
  priority: 'high' | 'medium' | 'low';
  estimated_roi: number;
  reasoning: string;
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
      estimated_roi: 24.5,
      budget: 150000,
      reach: 1250,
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

      {/* Inteligencia de Campañas */}
      <CampaignIntelligence />
      
    </Box>
  );
};

export default Campaigns;
