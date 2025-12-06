import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Play, Pause, ShoppingCart, Filter } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const Catalog = () => {
  const [beats, setBeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(null);
  const [audioPlayer, setAudioPlayer] = useState(null);
  const [generoFilter, setGeneroFilter] = useState('all');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadBeats();
  }, [generoFilter]);

  useEffect(() => {
    return () => {
      if (audioPlayer) {
        audioPlayer.pause();
      }
    };
  }, [audioPlayer]);

  const loadBeats = async () => {
    try {
      const params = generoFilter !== 'all' ? { genero: generoFilter } : {};
      const response = await axios.get(`${API}/beats`, { params });
      setBeats(response.data);
    } catch (error) {
      console.error('Error loading beats:', error);
      toast.error('Erro ao carregar beats');
    } finally {
      setLoading(false);
    }
  };

  const togglePlay = (beat) => {
    if (playing === beat.id) {
      audioPlayer?.pause();
      setPlaying(null);
    } else {
      if (audioPlayer) {
        audioPlayer.pause();
      }
      const audio = new Audio(`${process.env.REACT_APP_BACKEND_URL}${beat.preview_url}`);
      audio.play();
      audio.onended = () => setPlaying(null);
      setAudioPlayer(audio);
      setPlaying(beat.id);
    }
  };

  const handleBuy = async (beat) => {
    if (!user) {
      toast.error('É necessário fazer login para comprar beats');
      navigate('/login');
      return;
    }

    try {
      const originUrl = window.location.origin;
      const response = await axios.post(
        `${API}/checkout/session`,
        { beat_id: beat.id, origin_url: originUrl },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      
      window.location.href = response.data.url;
    } catch (error) {
      console.error('Error creating checkout:', error);
      toast.error('Erro ao processar compra');
    }
  };

  const generos = ['all', 'Trap', 'Hip Hop', 'R&B', 'Pop', 'Drill', 'Afrobeat'];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="catalog-loading">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Carregando beats...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-24" data-testid="catalog-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4" data-testid="catalog-title">CATÁLOGO DE BEATS</h1>
          <p className="text-muted-foreground text-lg">Explore nossa coleção de beats exclusivos</p>
        </div>

        {/* Filter */}
        <div className="mb-8 flex items-center space-x-4" data-testid="catalog-filter">
          <Filter className="h-5 w-5 text-muted-foreground" />
          <Select value={generoFilter} onValueChange={setGeneroFilter}>
            <SelectTrigger className="w-48 bg-black/50 border-white/10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-card border-border">
              {generos.map(genero => (
                <SelectItem key={genero} value={genero}>
                  {genero === 'all' ? 'Todos os Gêneros' : genero}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Beats Grid */}
        {beats.length === 0 ? (
          <div className="text-center py-20" data-testid="catalog-empty">
            <p className="text-muted-foreground text-lg">Nenhum beat disponível</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {beats.map((beat) => (
              <Card key={beat.id} className="beat-card bg-card border-border overflow-hidden" data-testid={`beat-card-${beat.id}`}>
                <div className="aspect-square bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                  <button
                    onClick={() => togglePlay(beat)}
                    className="w-16 h-16 rounded-full bg-primary hover:bg-primary/90 flex items-center justify-center transition-all transform hover:scale-110"
                    data-testid={`beat-play-${beat.id}`}
                  >
                    {playing === beat.id ? (
                      <Pause className="h-8 w-8" />
                    ) : (
                      <Play className="h-8 w-8 ml-1" />
                    )}
                  </button>
                </div>
                
                <CardContent className="p-6 space-y-4">
                  <div>
                    <h3 className="text-xl font-bold mb-2" data-testid={`beat-title-${beat.id}`}>{beat.titulo}</h3>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      <span>{beat.genero}</span>
                      <span className="font-mono">{beat.bpm} BPM</span>
                    </div>
                  </div>
                  
                  {beat.descricao && (
                    <p className="text-sm text-muted-foreground line-clamp-2">{beat.descricao}</p>
                  )}
                  
                  <div className="flex items-center justify-between pt-4 border-t border-white/10">
                    <span className="text-2xl font-bold font-mono" data-testid={`beat-price-${beat.id}`}>
                      ${beat.preco.toFixed(2)}
                    </span>
                    <Button
                      onClick={() => handleBuy(beat)}
                      className="btn-primary h-10 px-6"
                      data-testid={`beat-buy-${beat.id}`}
                    >
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      Comprar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};