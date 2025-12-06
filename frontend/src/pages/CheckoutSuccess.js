import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle, Loader, XCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const CheckoutSuccess = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('checking'); // checking, success, error
  const [compraId, setCompraId] = useState(null);
  const navigate = useNavigate();
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (sessionId) {
      checkPaymentStatus();
    }
  }, [sessionId]);

  const checkPaymentStatus = async (attempt = 0) => {
    const maxAttempts = 5;
    const pollInterval = 2000;

    if (attempt >= maxAttempts) {
      setStatus('error');
      toast.error('Tempo esgotado ao verificar pagamento');
      return;
    }

    try {
      const response = await axios.get(
        `${API}/checkout/status/${sessionId}`,
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );

      if (response.data.payment_status === 'paid') {
        setStatus('success');
        setCompraId(response.data.compra_id);
        toast.success('Pagamento confirmado!');
      } else if (response.data.status === 'expired') {
        setStatus('error');
        toast.error('Sessão de pagamento expirada');
      } else {
        // Continue polling
        setTimeout(() => checkPaymentStatus(attempt + 1), pollInterval);
      }
    } catch (error) {
      console.error('Error checking payment status:', error);
      setStatus('error');
      toast.error('Erro ao verificar status do pagamento');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-24 px-4" data-testid="checkout-success-page">
      <div className="text-center space-y-6 max-w-md">
        {status === 'checking' && (
          <>
            <Loader className="h-16 w-16 text-primary mx-auto animate-spin" />
            <h1 className="text-3xl font-bold">Verificando Pagamento...</h1>
            <p className="text-muted-foreground">Aguarde enquanto confirmamos seu pagamento</p>
          </>
        )}

        {status === 'success' && (
          <>
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto" data-testid="success-icon" />
            <h1 className="text-3xl font-bold">Pagamento Confirmado!</h1>
            <p className="text-muted-foreground">Seu beat foi adicionado à sua biblioteca</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button onClick={() => navigate('/dashboard')} className="btn-primary" data-testid="go-to-dashboard">
                Ver Meus Beats
              </Button>
              <Button onClick={() => navigate('/catalog')} className="btn-secondary" data-testid="go-to-catalog">
                Continuar Comprando
              </Button>
            </div>
          </>
        )}

        {status === 'error' && (
          <>
            <XCircle className="h-16 w-16 text-red-500 mx-auto" data-testid="error-icon" />
            <h1 className="text-3xl font-bold">Erro no Pagamento</h1>
            <p className="text-muted-foreground">Não foi possível confirmar seu pagamento. Tente novamente.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button onClick={() => navigate('/catalog')} className="btn-primary" data-testid="retry-button">
                Tentar Novamente
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};