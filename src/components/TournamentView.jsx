import {
  Alert,
  Box,
  Button,
  Divider,
  Grid,
  IconButton,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloudDownloadIcon from '@mui/icons-material/CloudDownload';
import EditIcon from '@mui/icons-material/Edit';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import { colorFor } from '../utils/tournament.js';
import TournamentHeader from './TournamentHeader.jsx';
import BackupFileInput from './BackupFileInput.jsx';
import RoundPanel from './RoundPanel.jsx';
import Leaderboard from './Leaderboard.jsx';
import AddGroupDialog from './AddGroupDialog.jsx';

function GroupTabs({ groups, activeIndex, onSwitch, onColorChange, onAdd }) {
  return (
    <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap" mb={2}>
      {groups.map((group, index) => (
        <Stack key={index} direction="row" alignItems="center" spacing={0.5}>
          <Button
            size="small"
            variant={index === activeIndex ? 'contained' : 'outlined'}
            onClick={() => onSwitch(index)}
            sx={{
              bgcolor: index === activeIndex ? group.color : undefined,
              borderColor: group.color,
              color: index === activeIndex ? '#fff' : 'text.primary',
              '&:hover': { bgcolor: index === activeIndex ? group.color : undefined },
            }}
          >
            {group.name} · Voor {group.rounds.length}
          </Button>
          <IconButton
            component="label"
            aria-label={`${group.name} värvi muutmine`}
            sx={{
              position: 'relative',
              width: 34,
              height: 30,
              borderRadius: 1,
              border: '1px solid',
              borderColor: group.color || colorFor(index),
              bgcolor: index === activeIndex ? group.color || colorFor(index) : 'transparent',
              color: index === activeIndex ? '#fff' : group.color || colorFor(index),
              '&:hover': {
                bgcolor: index === activeIndex ? group.color || colorFor(index) : 'transparent',
                filter: 'brightness(0.9)',
              },
            }}
          >
            <EditIcon fontSize="small" />
            <input
              type="color"
              aria-label={`${group.name} värv`}
              value={group.color || colorFor(index)}
              onChange={(event) => onColorChange(index, event.target.value)}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                padding: 0,
                opacity: 0,
                cursor: 'pointer',
              }}
            />
          </IconButton>
        </Stack>
      ))}
      <Button size="small" startIcon={<AddIcon />} onClick={onAdd}>
        Lisa grupp
      </Button>
    </Stack>
  );
}

function TournamentStats({ group, roundNo, done }) {
  const stats = [
    ['Voor', roundNo],
    ['Väljakuid', group.courts],
    ['Mänge', `${done} / ${group.courts}`],
    ['Mängijaid', group.players.length],
  ];

  return (
    <Grid container spacing={1.5} mb={2}>
      {stats.map(([label, value]) => (
        <Grid item xs={6} sm={3} key={label}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h4" fontWeight={850}>
              {value}
            </Typography>
            <Typography color="text.secondary" variant="body2">
              {label}
            </Typography>
          </Paper>
        </Grid>
      ))}
    </Grid>
  );
}

function FinalPodium({ rows }) {
  return (
    <Alert severity="success" sx={{ mb: 2 }}>
      <Typography fontWeight={800}>TURNIIR LÕPETATUD</Typography>
      <Stack direction="row" gap={2} flexWrap="wrap" mt={1}>
        {rows.slice(0, 3).map((row, index) => (
          <Box key={row.name}>
            <Typography fontWeight={800}>
              {['🥇', '🥈', '🥉'][index]} {row.name}
            </Typography>
            <Typography variant="caption">
              {row.points} p · {row.wins} võitu · väljak {row.bestCourt || '–'}
            </Typography>
          </Box>
        ))}
      </Stack>
    </Alert>
  );
}

function DataBackupPanel({ onExport, onRestore }) {
  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6" fontWeight={800} mb={1}>
        Andmed ja varukoopiad
      </Typography>
      <Stack gap={1}>
        <Button variant="outlined" startIcon={<CloudDownloadIcon />} onClick={onExport}>
          Ekspordi varukoopia
        </Button>
        <Button variant="outlined" startIcon={<FileUploadIcon />} onClick={onRestore}>
          Taasta varukoopia
        </Button>
      </Stack>
      <Divider sx={{ my: 2 }} />
      <Typography variant="body2" color="text.secondary">
        Andmed salvestatakse selles brauseris automaatselt. Firebase'i ühendame järgmises etapis.
      </Typography>
    </Paper>
  );
}

export default function TournamentView({
  state,
  group,
  activeIndex,
  round,
  roundNo,
  done,
  historic,
  viewingRoundIndex,
  historyOpen,
  sortedRows,
  sortKey,
  sortDir,
  fileRef,
  newGroup,
  addGroupOpen,
  onSwitchGroup,
  onGroupColorChange,
  onOpenAddGroup,
  onCloseAddGroup,
  onChangeNewGroup,
  onAddGroup,
  onToggleHistory,
  onViewRound,
  onCurrentRound,
  onChangeScore,
  onChooseWinner,
  onUndoRound,
  onFinishGroup,
  onNextRound,
  onSort,
  onExportCsv,
  onExportBackup,
  onRestore,
  onImport,
  onNewTournament,
}) {
  const leaderboardTitle = historic
    ? `Edetabel pärast vooru ${viewingRoundIndex + 1}`
    : group.completed
      ? 'Lõplik edetabel'
      : 'Individuaalne edetabel';

  return (
    <>
      <TournamentHeader
        onExport={onExportBackup}
        onRestore={onRestore}
        onNewTournament={onNewTournament}
      />
      <Box component="main" sx={{ maxWidth: 1180, mx: 'auto', p: { xs: 2, sm: 3 } }}>
        <GroupTabs
          groups={state.groups}
          activeIndex={activeIndex}
          onSwitch={onSwitchGroup}
          onColorChange={onGroupColorChange}
          onAdd={onOpenAddGroup}
        />

        <TournamentStats group={group} roundNo={roundNo} done={done} />

        <RoundPanel
          group={group}
          round={round}
          roundNo={roundNo}
          done={done}
          historic={historic}
          viewingRoundIndex={viewingRoundIndex}
          historyOpen={historyOpen}
          onToggleHistory={onToggleHistory}
          onViewRound={onViewRound}
          onCurrentRound={onCurrentRound}
          onChangeScore={onChangeScore}
          onChooseWinner={onChooseWinner}
          onUndoRound={onUndoRound}
          onFinishGroup={onFinishGroup}
          onNextRound={onNextRound}
        />

        <Grid container spacing={2}>
          <Grid item xs={12} md={8}>
            <Paper sx={{ p: { xs: 1.5, sm: 2 }, overflow: 'hidden' }}>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                gap={1}
                mb={1}
              >
                <Typography variant="h6" fontWeight={800}>
                  {leaderboardTitle}
                </Typography>
                <Button size="small" onClick={onExportCsv}>
                  Ekspordi CSV
                </Button>
              </Stack>
              {group.completed && !historic && <FinalPodium rows={sortedRows} />}
              <Leaderboard
                rows={sortedRows}
                completed={Boolean(group.completed)}
                historic={historic}
                sortKey={sortKey}
                sortDir={sortDir}
                onSort={onSort}
              />
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <DataBackupPanel onExport={onExportBackup} onRestore={onRestore} />
          </Grid>
        </Grid>
      </Box>

      <AddGroupDialog
        open={addGroupOpen}
        group={newGroup}
        onClose={onCloseAddGroup}
        onChange={onChangeNewGroup}
        onAdd={onAddGroup}
      />
      <BackupFileInput fileRef={fileRef} onImport={onImport} />
    </>
  );
}
