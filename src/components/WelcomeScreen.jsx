import { useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';
import SportsTennisIcon from '@mui/icons-material/SportsTennis';

const GOOGLE_IDENTITY_SCRIPT = 'https://accounts.google.com/gsi/client';

function GoogleSignIn({ clientId, onSuccess }) {
  const buttonRef = useRef(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!clientId || !buttonRef.current) return undefined;

    let cancelled = false;
    const renderGoogleButton = () => {
      if (cancelled || !window.google?.accounts?.id || !buttonRef.current) return;

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          if (response.credential) onSuccess();
        },
      });
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'pill',
        width: 320,
        locale: 'et',
      });
    };

    const existingScript = document.querySelector(`script[src="${GOOGLE_IDENTITY_SCRIPT}"]`);
    if (window.google?.accounts?.id) {
      renderGoogleButton();
    } else if (existingScript) {
      existingScript.addEventListener('load', renderGoogleButton, { once: true });
    } else {
      const script = document.createElement('script');
      script.src = GOOGLE_IDENTITY_SCRIPT;
      script.async = true;
      script.defer = true;
      script.onload = renderGoogleButton;
      script.onerror = () => setMessage('Google’i sisselogimise laadimine ebaõnnestus. Proovi uuesti.');
      document.head.appendChild(script);
    }

    return () => {
      cancelled = true;
      if (buttonRef.current) buttonRef.current.replaceChildren();
    };
  }, [clientId, onSuccess]);

  if (clientId) {
    return (
      <>
        <Box ref={buttonRef} sx={{ minHeight: 44, display: 'flex', justifyContent: 'center' }} />
        {message && (
          <Typography role="status" variant="caption" color="error" textAlign="center">
            {message}
          </Typography>
        )}
      </>
    );
  }

  return (
    <>
      <Button
        fullWidth
        variant="outlined"
        startIcon={<GoogleIcon />}
        onClick={() =>
          setMessage('Google’i sisselogimise lubamiseks lisa projekti VITE_GOOGLE_CLIENT_ID.')
        }
        sx={{ py: 1.25, borderColor: '#cbd4ce', color: '#202a26' }}
      >
        Jätka Google’iga
      </Button>
      <Typography role="status" variant="caption" color="text.secondary" textAlign="center">
        {message || 'Google’i konto sisselogimine vajab OAuth kliendi seadistamist.'}
      </Typography>
    </>
  );
}

export default function WelcomeScreen({ clientId, onGoogleSuccess, onGuest }) {
  return (
    <Box
      component="main"
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        p: 2,
        background:
          'radial-gradient(circle at 20% 10%, rgba(216,243,106,.22), transparent 30rem), #f3f6f2',
      }}
    >
      <Card sx={{ width: '100%', maxWidth: 430, borderRadius: 4 }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 }, '&:last-child': { pb: { xs: 3, sm: 4 } } }}>
          <Stack alignItems="center" spacing={2}>
            <Box
              sx={{
                width: 64,
                height: 64,
                display: 'grid',
                placeItems: 'center',
                borderRadius: '50%',
                bgcolor: '#e8f4ec',
                color: 'primary.main',
              }}
            >
              <SportsTennisIcon sx={{ fontSize: 34 }} />
            </Box>
            <Box textAlign="center">
              <Typography variant="overline" color="primary.main" letterSpacing={2}>
                RANNATENNISE TURNIIR
              </Typography>
              <Typography variant="h4" fontWeight={850} letterSpacing={-1}>
                Tere tulemast!
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                Logi sisse Google’iga või vaata rakendust külalisena.
              </Typography>
            </Box>

            <Stack width="100%" spacing={1.5} sx={{ pt: 1 }}>
              <GoogleSignIn clientId={clientId} onSuccess={onGoogleSuccess} />
              <Divider>
                <Typography variant="caption" color="text.secondary">
                  VÕI
                </Typography>
              </Divider>
              <Button fullWidth variant="contained" onClick={onGuest} sx={{ py: 1.25 }}>
                Vaata külalisena
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
