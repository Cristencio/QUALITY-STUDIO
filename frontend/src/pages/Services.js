import React from 'react';
import { Mic, Sliders, Headphones, Clock, DollarSign, Check } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useNavigate } from 'react-router-dom';

export const Services = () => {
  const navigate = useNavigate();

  const services = [
    {
      icon: Mic,
      title: 'Gravação Profissional',
      description: 'Estúdio equipado com microfones de alta qualidade, tratamento acústico profissional e equipamentos de última geração.',
      features: [
        'Microfones condensadores profissionais',
        'Tratamento acústico completo',
        'Interface de áudio de alta fidelidade',
        'Monitoramento em tempo real'
      ],
      price: 'A partir de $50/hora'
    },
    {
      icon: Sliders,
      title: 'Mixagem',
      description: 'Mixagem profissional para equilibrar todos os elementos da sua música, com tratamento de frequências, compressão e efeitos.',
      features: [
        'Equalização profissional',
        'Compressão e dinâmica',
        'Efeitos e espacialização',
        'Revisões ilimitadas'
      ],
      price: 'A partir de $100/faixa'
    },
    {
      icon: Headphones,
      title: 'Masterização',
      description: 'Finalização profissional para que sua música soe perfeita em todas as plataformas de streaming e rádio.',
      features: [
        'Loudness adequado para streaming',
        'Análise espectral completa',
        'Normalização para todas plataformas',
        'Controle de qualidade final'
      ],
      price: 'A partir de $50/faixa'
    }
  ];

  return (
    <div className="min-h-screen py-24" data-testid="services-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-20">
          <h1 className="text-5xl sm:text-6xl font-bold mb-6" data-testid="services-title">
            NOSSOS <span className="text-primary">SERVIÇOS</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Oferecemos serviços completos de produção musical com qualidade profissional e equipamentos de última geração.
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-20">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <div
                key={index}
                className="p-8 rounded-3xl bg-gradient-to-b from-white/5 to-transparent border border-white/10 hover:from-white/10 transition-all"
                data-testid={`service-${index}`}
              >
                <Icon className="h-16 w-16 text-primary mb-6" />
                <h3 className="text-2xl font-bold mb-4">{service.title}</h3>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  {service.description}
                </p>
                
                <ul className="space-y-3 mb-6">
                  {service.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start space-x-3 text-sm">
                      <Check className="h-5 w-5 text-secondary flex-shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <div className="pt-6 border-t border-white/10">
                  <div className="flex items-center space-x-2 text-muted-foreground mb-4">
                    <DollarSign className="h-4 w-4" />
                    <span className="font-mono font-bold">{service.price}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Studio Image */}
        <div className="relative rounded-3xl overflow-hidden mb-20">
          <img
            src="https://images.unsplash.com/photo-1745847768372-308c55804a4f?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDJ8MHwxfHNlYXJjaHwxfHxhdWRpbyUyMG1peGluZyUyMGNvbnNvbGUlMjBjbG9zZSUyMHVwfGVufDB8fHx8MTc2NTA2MTE1NXww&ixlib=rb-4.1.0&q=85"
            alt="Studio equipment"
            className="w-full h-96 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end">
            <div className="p-8">
              <h3 className="text-3xl font-bold mb-2">Equipamentos de Última Geração</h3>
              <p className="text-muted-foreground">
                Trabalhamos com os melhores equipamentos do mercado para garantir a mais alta qualidade.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center py-20 relative overflow-hidden rounded-3xl">
          <div className="absolute inset-0 hero-gradient"></div>
          <div className="relative z-10 space-y-6">
            <h2 className="text-4xl font-bold">Pronto para Gravar?</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Entre em contato conosco para agendar sua sessão ou tirar dúvidas sobre nossos serviços.
            </p>
            <Button
              onClick={() => navigate('/contact')}
              className="btn-primary h-14 px-12 text-lg"
              data-testid="contact-cta"
            >
              Entrar em Contato
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};