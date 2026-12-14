import { AppBar, Box, Button, Stack, Toolbar, Typography } from '@mui/material';
import CloudDownloadIcon from '@mui/icons-material/CloudDownload';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import RestartAltIcon from '@mui/icons-material/RestartAlt';

export default function TournamentHeader({ setup = false, onExport, onRestore, onNewTournament }) {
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
            Korraldaja: Hannah Toomjõe
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} flexWrap="wrap">
          <Button
            color="inherit"
            variant="outlined"
            startIcon={<CloudDownloadIcon />}
            onClick={onExport}
          >
            Varukoopia
          </Button>
          <Button
            color="inherit"
            variant="outlined"
            startIcon={<FileUploadIcon />}
            onClick={onRestore}
          >
            Taasta
          </Button>
          {!setup && (
            <Button
              color="inherit"
              variant="outlined"
              startIcon={<RestartAltIcon />}
              onClick={onNewTournament}
            >
              Uus turniir
            </Button>
          )}
        </Stack>
      </Toolbar>
    </AppBar>
  );
}
