import { AppBar, Avatar, Box, Button, Stack, Toolbar, Typography } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import CloudDownloadIcon from '@mui/icons-material/CloudDownload';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import RestartAltIcon from '@mui/icons-material/RestartAlt';

export default function TournamentHeader({
  setup = false,
  readOnly = false,
  dataError = '',
  user,
  onSignOut,
  onExport,
  onRestore,
  onNewTournament,
}) {
  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{ bgcolor: '#202a26', borderBottom: '4px solid #cbd4c8' }}
    >
      <Toolbar
        sx={{
          maxWidth: 1180,
          width: '100%',
          mx: 'auto',
          py: 1.5,
          px: { xs: 2, sm: 3 },
          gap: 2,
          flexWrap: 'wrap',
        }}
      >
        <Box sx={{ flexGrow: 1, minWidth: 220 }}>
          <Typography variant="overline" sx={{ color: '#b9d1c2', letterSpacing: 2 }}>
            RANNATENNISE TURNIIR
          </Typography>
          <Typography variant="h4" fontWeight={850} letterSpacing={-1}>
            Turniir
          </Typography>
          <Typography variant="body2" sx={{ color: '#cfddd4' }}>
            Korraldaja: Estonian Beach Tennis Club
          </Typography>
          {(readOnly || dataError) && (
            <Typography
              variant="caption"
              role={dataError ? 'alert' : 'status'}
              sx={{ color: dataError ? '#ffb4ab' : '#d8f36a', display: 'block' }}
            >
              {dataError || 'Ainult vaatamine'}
            </Typography>
          )}
        </Box>
        <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center">
          <Stack direction="row" spacing={1} alignItems="center" sx={{ pr: 1 }}>
            <Avatar
              src={user?.picture || undefined}
              alt=""
              imgProps={{ referrerPolicy: 'no-referrer' }}
              sx={{ width: 32, height: 32 }}
            >
              {(user?.name || 'K').charAt(0).toUpperCase()}
            </Avatar>
            <Box sx={{ lineHeight: 1.2 }}>
              <Typography variant="body2" fontWeight={700}>
                {user?.name || 'Külaline'}
              </Typography>
              {user?.email && (
                <Typography variant="caption" sx={{ color: '#cfddd4' }}>
                  {user.email}
                </Typography>
              )}
            </Box>
          </Stack>
          <Button
            color="inherit"
            variant="outlined"
            startIcon={<CloudDownloadIcon />}
            onClick={onExport}
          >
            Varukoopia
          </Button>
          {!readOnly && (
            <Button
              color="inherit"
              variant="outlined"
              startIcon={<FileUploadIcon />}
              onClick={onRestore}
            >
              Taasta
            </Button>
          )}
          {!setup && !readOnly && (
            <Button
              color="inherit"
              variant="outlined"
              startIcon={<RestartAltIcon />}
              onClick={onNewTournament}
            >
              Uus turniir
            </Button>
          )}
          <Button color="inherit" variant="outlined" startIcon={<LogoutIcon />} onClick={onSignOut}>
            {user ? 'Logi välja' : 'Logi sisse'}
          </Button>
        </Stack>
      </Toolbar>
    </AppBar>
  );
}
