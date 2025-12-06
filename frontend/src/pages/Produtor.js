import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, Upload } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const Produtor = () => {
  const [beats, setBeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    titulo: '',
    genero: '',
    bpm: '',
    preco: '',
    descricao: ''
  });
  const [previewFile, setPreviewFile] = useState(null);
  const [beatFile, setBeatFile] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    loadBeats();
  }, []);

  const loadBeats = async () => {
    try {
      const response = await axios.get(`${API}/beats`, {
        params: { disponivel: false },
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      // Get all beats and filter by produtor_id
      const allBeats = await axios.get(`${API}/beats`);
      const myBeats = allBeats.data.filter(b => b.produtor_id === user?.id);
      setBeats(myBeats);
    } catch (error) {
      console.error('Error loading beats:', error);
      toast.error('Erro ao carregar beats');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!previewFile || !beatFile) {
      toast.error('Por favor, selecione os arquivos de prévia e beat completo');
      return;
    }

    const formDataToSend = new FormData();
    formDataToSend.append('titulo', formData.titulo);
    formDataToSend.append('genero', formData.genero);
    formDataToSend.append('bpm', formData.bpm);
    formDataToSend.append('preco', formData.preco);
    formDataToSend.append('descricao', formData.descricao);
    formDataToSend.append('preview', previewFile);
    formDataToSend.append('beat_file', beatFile);

    try {
      await axios.post(`${API}/beats`, formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      toast.success('Beat criado com sucesso!');
      setDialogOpen(false);
      resetForm();
      loadBeats();
    } catch (error) {
      console.error('Error creating beat:', error);
      toast.error('Erro ao criar beat');
    }
  };

  const handleDelete = async (beatId) => {
    if (!window.confirm('Tem certeza que deseja desativar este beat?')) return;

    try {
      await axios.delete(`${API}/beats/${beatId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      toast.success('Beat desativado com sucesso!');
      loadBeats();
    } catch (error) {
      console.error('Error deleting beat:', error);
      toast.error('Erro ao desativar beat');
    }
  };

  const resetForm = () => {
    setFormData({ titulo: '', genero: '', bpm: '', preco: '', descricao: '' });
    setPreviewFile(null);
    setBeatFile(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="produtor-loading">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-24" data-testid="produtor-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-4xl font-bold mb-2" data-testid="produtor-title">Painel do Produtor</h1>
            <p className="text-muted-foreground">Gerencie seus beats e uploads</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="btn-primary" data-testid="add-beat-button">
                <Plus className="h-4 w-4 mr-2" />
                Novo Beat
              </Button>
            </DialogTrigger>
            <DialogContent className="glass-heavy border-white/10 max-w-2xl">
              <DialogHeader>
                <DialogTitle>Adicionar Novo Beat</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="titulo">Título</Label>
                    <Input
                      id="titulo"
                      value={formData.titulo}
                      onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                      required
                      className="bg-black/50 border-white/10"
                      data-testid="beat-titulo-input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="genero">Gênero</Label>
                    <Input
                      id="genero"
                      value={formData.genero}
                      onChange={(e) => setFormData({ ...formData, genero: e.target.value })}
                      required
                      className="bg-black/50 border-white/10"
                      data-testid="beat-genero-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="bpm">BPM</Label>
                    <Input
                      id="bpm"
                      type="number"
                      value={formData.bpm}
                      onChange={(e) => setFormData({ ...formData, bpm: e.target.value })}
                      required
                      className="bg-black/50 border-white/10"
                      data-testid="beat-bpm-input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="preco">Preço (USD)</Label>
                    <Input
                      id="preco"
                      type="number"
                      step="0.01"
                      value={formData.preco}
                      onChange={(e) => setFormData({ ...formData, preco: e.target.value })}
                      required
                      className="bg-black/50 border-white/10"
                      data-testid="beat-preco-input"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="descricao">Descrição</Label>
                  <Textarea
                    id="descricao"
                    value={formData.descricao}
                    onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                    className="bg-black/50 border-white/10"
                    data-testid="beat-descricao-input"
                  />
                </div>

                <div>
                  <Label htmlFor="preview">Prévia (MP3)</Label>
                  <Input
                    id="preview"
                    type="file"
                    accept="audio/*"
                    onChange={(e) => setPreviewFile(e.target.files[0])}
                    required
                    className="bg-black/50 border-white/10"
                    data-testid="beat-preview-input"
                  />
                </div>

                <div>
                  <Label htmlFor="beat-file">Beat Completo (MP3)</Label>
                  <Input
                    id="beat-file"
                    type="file"
                    accept="audio/*"
                    onChange={(e) => setBeatFile(e.target.files[0])}
                    required
                    className="bg-black/50 border-white/10"
                    data-testid="beat-file-input"
                  />
                </div>

                <Button type="submit" className="w-full btn-primary" data-testid="beat-submit">
                  <Upload className="h-4 w-4 mr-2" />
                  Criar Beat
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="glass border-white/10">
          <CardHeader>
            <CardTitle>Meus Beats ({beats.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {beats.length === 0 ? (
              <div className="text-center py-12" data-testid="no-beats">
                <p className="text-muted-foreground">Nenhum beat cadastrado ainda</p>
              </div>
            ) : (
              <div className="space-y-4">
                {beats.map((beat) => (
                  <div
                    key={beat.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-black/30 border border-white/10"
                    data-testid={`beat-item-${beat.id}`}
                  >
                    <div className="flex-1">
                      <h3 className="font-bold mb-1" data-testid={`beat-item-title-${beat.id}`}>{beat.titulo}</h3>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <span>{beat.genero}</span>
                        <span className="font-mono">{beat.bpm} BPM</span>
                        <span className="font-mono">${beat.preco.toFixed(2)}</span>
                        <span className={beat.disponivel ? 'text-green-500' : 'text-red-500'}>
                          {beat.disponivel ? 'Ativo' : 'Desativado'}
                        </span>
                      </div>
                    </div>
                    <Button
                      onClick={() => handleDelete(beat.id)}
                      variant="ghost"
                      size="sm"
                      className="text-red-500 hover:text-red-400"
                      data-testid={`delete-beat-${beat.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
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