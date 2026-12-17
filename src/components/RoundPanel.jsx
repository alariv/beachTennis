import {
  Box,
  Button,
  Chip,
  Collapse,
  Grid,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import UndoIcon from '@mui/icons-material/Undo';
import MatchCard from './MatchCard.jsx';

export default function RoundPanel({
  readOnly,
  group,
  round,
  roundNo,
  done,
  historic,
  viewingRoundIndex,
  historyOpen,
  onToggleHistory,
  onViewRound,
  onCurrentRound,
  onChangeScore,
  onChooseWinner,
  onUndoRound,
  onFinishGroup,
  onNextRound,
}) {
  return (
    <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 2 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }}
        gap={2}
        mb={2}
      >
        <Box>
          <Typography variant="h5" fontWeight={800}>
            {group.name} · Voor {roundNo}
          </Typography>
          <Typography color="text.secondary" variant="body2">
            {historic
              ? `Vaatad ${roundNo}. vooru ajaloolisi tulemusi.`
              : readOnly
                ? `${done}/${group.courts} tulemust sisestatud.`
                : done === group.courts
                ? 'Kõik tulemused on sisestatud. Võid järgmise vooru loosida.'
                : `Sisesta ${group.courts - done} puuduva väljaku tulemus.`}
          </Typography>
        </Box>
        <Stack direction="row" gap={1} flexWrap="wrap">
          <Chip
            color={historic ? 'warning' : done === group.courts ? 'success' : 'default'}
            label={historic ? 'AJALUGU' : `${done}/${group.courts} tulemust`}
          />
          {historic && (
            <Button size="small" startIcon={<ArrowBackIcon />} onClick={onCurrentRound}>
              Praegune voor
            </Button>
          )}
        </Stack>
      </Stack>

      {group.rounds.length > 1 && (
        <Box mb={2}>
          <Button size="small" onClick={onToggleHistory}>
            {historyOpen ? 'Peida voorude ajalugu' : 'Vaata eelmisi voore'}
          </Button>
          <Collapse in={historyOpen}>
            <Stack direction="row" gap={1} flexWrap="wrap" mt={1}>
              {group.rounds.slice(0, -1).map((_, index) => (
                <Button
                  key={index}
                  size="small"
                  variant={viewingRoundIndex === index ? 'contained' : 'outlined'}
                  onClick={() => onViewRound(index)}
                >
                  Voor {index + 1}
                </Button>
              ))}
            </Stack>
          </Collapse>
        </Box>
      )}

      <Grid container spacing={2}>
        {round.map((match, index) => (
          <Grid item xs={12} sm={6} md={4} key={`${roundNo}-${match.court}`}>
            <MatchCard
              match={match}
              index={index}
              roundNo={roundNo}
              completed={Boolean(group.completed)}
              readOnly={readOnly}
              historic={historic}
              onChangeScore={onChangeScore}
              onChooseWinner={onChooseWinner}
            />
          </Grid>
        ))}
      </Grid>

      {!readOnly && (
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        gap={1}
        mt={2}
      >
        <Button
          color="inherit"
          startIcon={<UndoIcon />}
          disabled={historic || Boolean(group.completed)}
          onClick={onUndoRound}
        >
          Võta voor tagasi
        </Button>
        <Stack direction="row" gap={1} flexWrap="wrap">
          <Button
            variant="outlined"
            disabled={historic || done !== group.courts || Boolean(group.completed)}
            onClick={onFinishGroup}
            startIcon={<EmojiEventsIcon />}
          >
            Lõpeta grupp
          </Button>
          <Button
            variant="contained"
            disabled={historic || done !== group.courts || Boolean(group.completed)}
            onClick={onNextRound}
          >
            Loosi järgmine voor →
          </Button>
        </Stack>
      </Stack>
      )}
    </Paper>
  );
}
