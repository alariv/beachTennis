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

export default function WelcomeScreen({ error, onGoogleSignIn, onGuest }) {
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
                Kõik näevad turniiri tulemusi. Muuta saavad ainult korraldajad, kes on Google’iga sisse loginud.
              </Typography>
            </Box>

            <Stack width="100%" spacing={1.5} sx={{ pt: 1 }}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<GoogleIcon />}
                onClick={onGoogleSignIn}
                sx={{ py: 1.25, borderColor: '#cbd4ce', color: '#202a26' }}
              >
                Korraldaja: logi sisse Google’iga
              </Button>
              {error && (
                <Typography role="alert" variant="caption" color="error" textAlign="center">
                  {error}
                </Typography>
              )}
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
