import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Mic, Sliders, Headphones, ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/button';

export const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen" data-testid="home-page">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 hero-gradient"></div>
        <div 
          className="absolute inset-0 opacity-30" 
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1675292310383-0f4ef53fa3ab?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzB8MHwxfHNlYXJjaHwxfHxtdXNpYyUyMHN0dWRpbyUyMHJlY29yZGluZyUyMGJvb3RoJTIwbmVvbnxlbnwwfHx8fDE3NjUwNjExNTJ8MA&ixlib=rb-4.1.0&q=85)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        ></div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-8">
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold uppercase tracking-tight leading-tight" data-testid="hero-title">
                GRAVE COM
                <br />
                <span className="text-primary text-shadow-neon">QUALIDADE</span>
                <br />
                PROFISSIONAL
              </h1>
              
              <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed max-w-2xl">
                Beats exclusivos, estúdio de gravação de alta qualidade e serviços profissionais de mixagem e masterização.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={() => navigate('/catalog')}
                  className="btn-primary h-14 px-8 text-base"
                  data-testid="cta-beats"
                >
                  <Play className="mr-2 h-5 w-5" />
                  Explorar Beats
                </Button>
                <Button 
                  onClick={() => navigate('/services')}
                  className="btn-secondary h-14 px-8 text-base"
                  data-testid="cta-services"
                >
                  Ver Serviços
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-24 bg-black/50" data-testid="services-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl sm:text-5xl font-bold mb-16 text-center">
            NOSSOS <span className="text-primary">SERVIÇOS</span>
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-gradient-to-b from-white/5 to-transparent border border-white/10 hover:from-white/10 transition-all" data-testid="service-recording">
              <Mic className="h-12 w-12 text-primary mb-6" />
              <h3 className="text-2xl font-bold mb-4">Gravação</h3>
              <p className="text-muted-foreground leading-relaxed">
                Estúdio equipado com tecnologia de ponta para capturar sua voz com clareza e potência.
              </p>
            </div>
            
            <div className="p-8 rounded-3xl bg-gradient-to-b from-white/5 to-transparent border border-white/10 hover:from-white/10 transition-all" data-testid="service-mixing">
              <Sliders className="h-12 w-12 text-secondary mb-6" />
              <h3 className="text-2xl font-bold mb-4">Mixagem</h3>
              <p className="text-muted-foreground leading-relaxed">
                Mixagem profissional para equilibrar e polir cada elemento da sua faixa.
              </p>
            </div>
            
            <div className="p-8 rounded-3xl bg-gradient-to-b from-white/5 to-transparent border border-white/10 hover:from-white/10 transition-all" data-testid="service-mastering">
              <Headphones className="h-12 w-12 text-accent mb-6" />
              <h3 className="text-2xl font-bold mb-4">Masterização</h3>
              <p className="text-muted-foreground leading-relaxed">
                Finalização profissional para garantir que sua música soe incrível em qualquer plataforma.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 hero-gradient"></div>
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <h2 className="text-4xl sm:text-5xl font-bold">
            PRONTO PARA COMEÇAR?
          </h2>
          <p className="text-xl text-muted-foreground">
            Explore nosso catálogo de beats ou agende sua sessão de gravação hoje.
          </p>
          <Button 
            onClick={() => navigate('/catalog')}
            className="btn-primary h-16 px-12 text-lg"
            data-testid="cta-bottom"
          >
            Comprar Beats Agora
          </Button>
        </div>
      </section>
    </div>
  );
};