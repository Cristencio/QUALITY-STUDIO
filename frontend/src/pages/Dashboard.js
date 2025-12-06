import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Download, Music } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const Dashboard = () => {
  const [compras, setCompras] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    loadCompras();
  }, []);

  const loadCompras = async () => {
    try {
      const response = await axios.get(`${API}/compras`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setCompras(response.data);
    } catch (error) {
      console.error('Error loading purchases:', error);
      toast.error('Erro ao carregar compras');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (beat) => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_BACKEND_URL}${beat.beat_url}`,
        {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
          responseType: 'blob'
        }
      );
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${beat.titulo}.mp3`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Download iniciado!');
    } catch (error) {
      console.error('Error downloading beat:', error);
      toast.error('Erro ao fazer download');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="dashboard-loading">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-24" data-testid="dashboard-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <h1 className="text-4xl font-bold mb-2" data-testid="dashboard-title">Olá, {user?.name}!</h1>
          <p className="text-muted-foreground">Gerencie seus beats e downloads</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <Card className="glass border-white/10">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">Total de Compras</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="total-purchases">{compras.length}</div>
            </CardContent>
          </Card>

          <Card className="glass border-white/10">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">Beats Disponíveis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="available-downloads">{compras.filter(c => c.status === 'completed').length}</div>
            </CardContent>
          </Card>

          <Card className="glass border-white/10">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Gasto</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-mono" data-testid="total-spent">
                ${compras.reduce((sum, c) => sum + c.valor, 0).toFixed(2)}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="glass border-white/10">
          <CardHeader>
            <CardTitle>Meus Beats</CardTitle>
          </CardHeader>
          <CardContent>
            {compras.length === 0 ? (
              <div className="text-center py-12" data-testid="no-purchases">
                <Music className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Você ainda não comprou nenhum beat</p>
              </div>
            ) : (
              <div className="space-y-4">
                {compras.map((compra) => (
                  <div
                    key={compra.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-black/30 border border-white/10 hover:border-white/20 transition-colors"
                    data-testid={`purchase-${compra.id}`}
                  >
                    <div className="flex-1">
                      <h3 className="font-bold mb-1" data-testid={`purchase-title-${compra.id}`}>
                        {compra.beat?.titulo || 'Beat'}
                      </h3>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <span>{compra.beat?.genero}</span>
                        <span className="font-mono">{compra.beat?.bpm} BPM</span>
                        <span className="font-mono">${compra.valor.toFixed(2)}</span>
                      </div>
                    </div>
                    <Button
                      onClick={() => handleDownload(compra.beat)}
                      className="btn-primary"
                      data-testid={`download-${compra.id}`}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};