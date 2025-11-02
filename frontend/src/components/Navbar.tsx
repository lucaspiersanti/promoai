import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  TrendingUp as TrendingUpIcon,
  Category as CategoryIcon,
  Campaign as CampaignIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: <DashboardIcon /> },
    // { path: '/customers', label: 'Clientes', icon: <PeopleIcon /> },
    // { path: '/predictions', label: 'Predicciones', icon: <TrendingUpIcon /> },
    { path: '/segments', label: 'Segmentos', icon: <CategoryIcon /> },
    { path: '/campaigns', label: 'Campañas', icon: <CampaignIcon /> },
  ];

  return (
    <AppBar position="fixed" sx={{ 
      zIndex: (theme) => theme.zIndex.drawer + 1,
      background: 'linear-gradient(135deg, #1a1a1a 0%, #333333 100%)',
      borderBottom: '3px solid #ffd700',
      boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
    }}>
      <Toolbar>
        <Typography variant="h5" component="div" sx={{ 
          flexGrow: 1, 
          fontWeight: 800,
          color: '#ffd700',
          textShadow: '2px 2px 4px rgba(0,0,0,0.5)'
        }}>
          ⚡ PromoAI
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {menuItems.map((item) => (
            <Button
              key={item.path}
              startIcon={item.icon}
              onClick={() => navigate(item.path)}
              sx={{
                color: location.pathname === item.path ? '#1a1a1a' : 'white',
                backgroundColor: location.pathname === item.path ? '#ffd700' : 'transparent',
                fontWeight: location.pathname === item.path ? 700 : 500,
                borderRadius: 2,
                px: 2,
                py: 1,
                '&:hover': {
                  backgroundColor: location.pathname === item.path ? '#ffed4e' : 'rgba(255,215,0,0.1)',
                  transform: 'translateY(-1px)',
                },
                transition: 'all 0.2s ease-in-out',
              }}
            >
              {item.label}
            </Button>
          ))}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
