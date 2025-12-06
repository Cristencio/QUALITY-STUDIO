import React from 'react';
import { Link } from 'react-router-dom';
import { Music, Instagram, Facebook, Youtube } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-black border-t border-white/10 py-20" data-testid="footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Music className="h-8 w-8 text-primary" />
              <span className="text-xl font-bold">QUALITY STUDIO</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Estúdio profissional de gravação, mixagem e masterização. Beats de alta qualidade para sua música.
            </p>
          </div>

          <div>
            <h4 className="font-bold mb-4">Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="text-muted-foreground hover:text-primary transition-colors">Home</Link></li>
              <li><Link to="/catalog" className="text-muted-foreground hover:text-primary transition-colors">Beats</Link></li>
              <li><Link to="/services" className="text-muted-foreground hover:text-primary transition-colors">Serviços</Link></li>
              <li><Link to="/contact" className="text-muted-foreground hover:text-primary transition-colors">Contato</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4">Serviços</h4>
            <ul className="space-y-2 text-sm">
              <li className="text-muted-foreground">Gravação</li>
              <li className="text-muted-foreground">Mixagem</li>
              <li className="text-muted-foreground">Masterização</li>
              <li className="text-muted-foreground">Venda de Beats</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4">Redes Sociais</h4>
            <div className="flex space-x-4">
              <a href="#" className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors">
                <Youtube className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 text-center text-sm text-muted-foreground">
          <p>© 2024 Quality Studio Gêmeos. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
};