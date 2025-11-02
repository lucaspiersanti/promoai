import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  InputAdornment,
  Chip,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { Search as SearchIcon, Add as AddIcon, People as PeopleIcon } from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { getCustomers, Customer } from '../services/api';
import { 
  formatCurrency, 
  formatNumber, 
  formatDays,
  formatFrequency,
  formatAge,
  getSegmentColor 
} from '../utils/formatters';

const Customers: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 25,
  });

  const { data: customers = [], isLoading, error } = useQuery({
    queryKey: ['customers', paginationModel.page, paginationModel.pageSize],
    queryFn: () => getCustomers(paginationModel.page * paginationModel.pageSize, paginationModel.pageSize),
    placeholderData: (previousData) => previousData,
  });

  const columns: GridColDef[] = [
    {
      field: 'id',
      headerName: 'ID Cliente',
      width: 180,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ 
          fontFamily: 'monospace', 
          fontSize: '0.75rem',
          backgroundColor: '#f5f5f5',
          padding: '2px 6px',
          borderRadius: 1,
          border: '1px solid #e0e0e0'
        }}>
          {params.value.substring(0, 12)}...
        </Typography>
      ),
    },
    {
      field: 'sexo',
      headerName: 'Género',
      width: 100,
      renderCell: (params) => (
        <Chip 
          label={params.value === 'M' ? 'Masculino' : 'Femenino'}
          size="small"
          color={params.value === 'M' ? 'primary' : 'secondary'}
          sx={{ fontSize: '0.7rem' }}
        />
      ),
    },
    {
      field: 'edad',
      headerName: 'Edad',
      width: 120,
      type: 'number',
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          {formatAge(params.value)}
        </Typography>
      ),
    },
    {
      field: 'recencia',
      headerName: 'Recencia',
      width: 120,
      type: 'number',
      renderCell: (params) => (
        <Typography variant="body2" sx={{ 
          color: params.value > 90 ? '#d32f2f' : params.value > 30 ? '#f57c00' : '#2e7d32',
          fontWeight: 500
        }}>
          {formatDays(params.value)}
        </Typography>
      ),
    },
    {
      field: 'frecuencia_transacciones',
      headerName: 'Frecuencia',
      width: 130,
      type: 'number',
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          {formatFrequency(params.value)}
        </Typography>
      ),
    },
    {
      field: 'valor_monetario_total',
      headerName: 'Valor Total',
      width: 140,
      type: 'number',
      renderCell: (params) => (
        <Typography variant="body2" sx={{ 
          fontWeight: 700,
          color: '#1a1a1a',
          fontFamily: 'Inter, monospace'
        }}>
          {formatCurrency(params.value)}
        </Typography>
      ),
    },
    {
      field: 'monto_promedio_transaccion',
      headerName: 'Promedio/Trans.',
      width: 140,
      type: 'number',
      renderCell: (params) => (
        <Typography variant="body2" sx={{ 
          fontWeight: 500,
          fontFamily: 'Inter, monospace'
        }}>
          {formatCurrency(params.value)}
        </Typography>
      ),
    },
    {
      field: 'categorias_unicas',
      headerName: 'Categorías',
      width: 100,
      type: 'number',
      renderCell: (params) => (
        <Chip 
          label={params.value}
          size="small"
          sx={{ 
            backgroundColor: '#ffd700',
            color: '#1a1a1a',
            fontWeight: 600
          }}
        />
      ),
    },
    {
      field: 'antiguedad_cliente',
      headerName: 'Antigüedad',
      width: 120,
      type: 'number',
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          {formatDays(params.value)}
        </Typography>
      ),
    },
  ];

  const filteredCustomers = customers.filter((customer: Customer) =>
    customer.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box>
      {/* Header con estilo negro/amarillo */}
      <Paper sx={{ 
        p: 3, 
        mb: 3, 
        background: 'linear-gradient(135deg, #1a1a1a 0%, #333333 100%)', 
        color: 'white',
        border: '2px solid #ffd700',
        borderRadius: 3
      }}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box display="flex" alignItems="center">
            <PeopleIcon sx={{ mr: 2, fontSize: 40, color: '#ffd700' }} />
            <Box>
              <Typography variant="h4" sx={{ 
                fontWeight: 800, 
                color: '#ffd700',
                textShadow: '2px 2px 4px rgba(0,0,0,0.5)'
              }}>
                Gestión de Clientes
              </Typography>
              <Typography variant="body1" sx={{ 
                color: 'rgba(255,255,255,0.8)', 
                mt: 0.5
              }}>
                {formatNumber(customers.length)} clientes registrados
              </Typography>
            </Box>
          </Box>
          {/* <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              // TODO: Implementar modal de agregar cliente
              console.log('Agregar cliente');
            }}
            sx={{
              background: 'linear-gradient(135deg, #ffd700 0%, #ffed4e 100%)',
              color: '#1a1a1a',
              fontWeight: 600,
              '&:hover': {
                background: 'linear-gradient(135deg, #ffed4e 0%, #fff176 100%)',
                transform: 'translateY(-1px)',
              }
            }}
          > 
            Agregar Cliente
          </Button> */}
        </Box>
      </Paper>

      {/* Barra de búsqueda mejorada */}
      <Paper sx={{ 
        p: 3, 
        mb: 3,
        border: '2px solid #e0e0e0',
        borderRadius: 3,
        '&:hover': { 
          borderColor: '#ffd700',
          boxShadow: '0 4px 20px rgba(255,215,0,0.1)'
        }
      }}>
        <TextField
          fullWidth
          placeholder="🔍 Buscar cliente por ID..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: '#666' }} />
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 2,
              '&:hover fieldset': {
                borderColor: '#ffd700',
              },
              '&.Mui-focused fieldset': {
                borderColor: '#1a1a1a',
                borderWidth: 2,
              },
            },
          }}
        />
      </Paper>

      {/* DataGrid con estilo mejorado */}
      <Paper sx={{ 
        height: 600, 
        width: '100%',
        border: '2px solid #e0e0e0',
        borderRadius: 3,
        overflow: 'hidden',
        '&:hover': { 
          borderColor: '#ffd700',
          boxShadow: '0 4px 20px rgba(255,215,0,0.1)'
        }
      }}>
        <DataGrid
          rows={filteredCustomers}
          columns={columns}
          paginationModel={paginationModel}
          onPaginationModelChange={setPaginationModel}
          pageSizeOptions={[10, 25, 50, 100]}
          loading={isLoading}
          disableRowSelectionOnClick
          sx={{
            border: 'none',
            '& .MuiDataGrid-columnHeaders': {
              backgroundColor: '#1a1a1a',
              color: '#ffd700',
              fontWeight: 700,
              fontSize: '0.875rem',
              borderBottom: '2px solid #ffd700',
            },
            '& .MuiDataGrid-columnHeaderTitle': {
              fontWeight: 700,
            },
            '& .MuiDataGrid-row': {
              '&:nth-of-type(even)': {
                backgroundColor: '#fafafa',
              },
              '&:hover': {
                backgroundColor: 'rgba(255, 215, 0, 0.08)',
                transform: 'scale(1.001)',
                transition: 'all 0.2s ease-in-out',
              },
            },
            '& .MuiDataGrid-cell': {
              borderBottom: '1px solid #e0e0e0',
              fontSize: '0.875rem',
            },
            '& .MuiDataGrid-footerContainer': {
              backgroundColor: '#f5f5f5',
              borderTop: '2px solid #e0e0e0',
            },
            '& .MuiTablePagination-root': {
              color: '#1a1a1a',
              fontWeight: 500,
            },
            '& .MuiDataGrid-selectedRowCount': {
              color: '#1a1a1a',
            },
          }}
        />
      </Paper>

      {error && (
        <Box mt={2}>
          <Typography color="error">
            Error al cargar los clientes. Por favor, intente nuevamente.
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default Customers;
