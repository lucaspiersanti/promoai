import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  InputAdornment,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { Search as SearchIcon, Add as AddIcon } from '@mui/icons-material';
import { useQuery } from 'react-query';
import { getCustomers, Customer } from '../services/api';

const Customers: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 25,
  });

  const { data: customers = [], isLoading, error } = useQuery(
    ['customers', paginationModel.page, paginationModel.pageSize],
    () => getCustomers(paginationModel.page * paginationModel.pageSize, paginationModel.pageSize),
    {
      keepPreviousData: true,
    }
  );

  const columns: GridColDef[] = [
    {
      field: 'id',
      headerName: 'ID Cliente',
      width: 200,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
          {params.value.substring(0, 16)}...
        </Typography>
      ),
    },
    {
      field: 'sexo',
      headerName: 'Sexo',
      width: 80,
      renderCell: (params) => (
        <Typography variant="body2">
          {params.value === 'M' ? 'Masculino' : 'Femenino'}
        </Typography>
      ),
    },
    {
      field: 'edad',
      headerName: 'Edad',
      width: 80,
      type: 'number',
    },
    {
      field: 'recencia',
      headerName: 'Recencia',
      width: 100,
      type: 'number',
      renderCell: (params) => `${params.value} días`,
    },
    {
      field: 'frecuencia_transacciones',
      headerName: 'Frecuencia',
      width: 120,
      type: 'number',
      renderCell: (params) => `${params.value} trans.`,
    },
    {
      field: 'valor_monetario_total',
      headerName: 'Valor Total',
      width: 150,
      type: 'number',
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
          ${params.value.toLocaleString()}
        </Typography>
      ),
    },
    {
      field: 'monto_promedio_transaccion',
      headerName: 'Promedio/Trans.',
      width: 150,
      type: 'number',
      renderCell: (params) => `$${params.value.toLocaleString()}`,
    },
    {
      field: 'categorias_unicas',
      headerName: 'Categorías',
      width: 100,
      type: 'number',
    },
    {
      field: 'antiguedad_cliente',
      headerName: 'Antigüedad',
      width: 120,
      type: 'number',
      renderCell: (params) => `${Math.round(params.value / 30)} meses`,
    },
  ];

  const filteredCustomers = customers.filter((customer: Customer) =>
    customer.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">
          Gestión de Clientes
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            // TODO: Implementar modal de agregar cliente
            console.log('Agregar cliente');
          }}
        >
          Agregar Cliente
        </Button>
      </Box>

      <Paper sx={{ p: 2, mb: 2 }}>
        <TextField
          fullWidth
          placeholder="Buscar cliente por ID..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      </Paper>

      <Paper sx={{ height: 600, width: '100%' }}>
        <DataGrid
          rows={filteredCustomers}
          columns={columns}
          paginationModel={paginationModel}
          onPaginationModelChange={setPaginationModel}
          pageSizeOptions={[10, 25, 50, 100]}
          loading={isLoading}
          disableRowSelectionOnClick
          sx={{
            '& .MuiDataGrid-cell:hover': {
              color: 'primary.main',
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
