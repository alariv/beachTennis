import { Box, Button, Chip, Grid, Paper, Stack, TextField, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import GroupsIcon from '@mui/icons-material/Groups';
import { colorFor } from '../utils/tournament.js';
import TournamentHeader from './TournamentHeader.jsx';
import BackupFileInput from './BackupFileInput.jsx';
import GroupColorButton from './GroupColorButton.jsx';

function GroupSetupCard({ group, index, groupCount, onChange, onRemove }) {
  const changeCourts = (event) => {
    const courts = Math.max(2, Math.min(32, Number(event.target.value) || 2));
    onChange(index, {
      courts,
      players: Array.from(
        { length: courts * 4 },
        (_, playerIndex) => group.players[playerIndex] || `Mängija ${playerIndex + 1}`,
      ),
    });
  };

  const changePlayer = (playerIndex, value) => {
    onChange(index, {
      players: group.players.map((name, currentIndex) =>
        currentIndex === playerIndex ? value : name,
      ),
    });
  };

  return (
    <Paper variant="outlined" sx={{ p: 2, mb: 2, boxShadow: 'none' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h6">{group.name}</Typography>
        {groupCount > 1 && (
          <Button color="error" onClick={() => onRemove(index)}>
            Eemalda grupp
          </Button>
        )}
      </Stack>

      <Stack direction="row" gap={2} alignItems="center" flexWrap="wrap" mb={2}>
        <TextField
          size="small"
          type="number"
          label="Väljakute arv"
          value={group.courts}
          inputProps={{ min: 2, max: 32 }}
          sx={{ width: 145 }}
          onChange={changeCourts}
        />
        <Chip label={`${group.courts * 4} mängijat`} />
        <GroupColorButton
          name={group.name}
          color={group.color || colorFor(index)}
          onChange={(color) => onChange(index, { color })}
        />
      </Stack>

      <Grid container spacing={1}>
        {group.players.map((name, playerIndex) => (
          <Grid item xs={6} sm={4} md={3} key={playerIndex}>
            <TextField
              fullWidth
              size="small"
              label={`Mängija ${playerIndex + 1}`}
              value={name}
              inputProps={{ maxLength: 40 }}
              onChange={(event) => changePlayer(playerIndex, event.target.value)}
            />
          </Grid>
        ))}
      </Grid>
    </Paper>
  );
}

export default function TournamentSetup({
  user,
  dataError,
  onSignOut,
  groups,
  fileRef,
  onChangeGroup,
  onAddGroup,
  onRemoveGroup,
  onStart,
  onExport,
  onRestore,
  onImport,
  onNewTournament,
}) {
  return (
    <>
      <TournamentHeader
        user={user}
        dataError={dataError}
        onSignOut={onSignOut}
        setup
        onExport={onExport}
        onRestore={onRestore}
        onNewTournament={onNewTournament}
      />
      <Box component="main" sx={{ maxWidth: 1180, mx: 'auto', p: { xs: 2, sm: 3 } }}>
        <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 2 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
            <Box>
              <Typography variant="h5" fontWeight={800}>
                Turniiri seadistamine
              </Typography>
              <Typography color="text.secondary">
                Lisa grupid, vali väljakute arv ja sisesta mängijate nimed.
              </Typography>
            </Box>
            <Chip
              icon={<GroupsIcon />}
              label={`${groups.length} gruppi`}
              color="success"
              variant="outlined"
            />
          </Stack>

          {groups.map((group, index) => (
            <GroupSetupCard
              key={index}
              group={group}
              index={index}
              groupCount={groups.length}
              onChange={onChangeGroup}
              onRemove={onRemoveGroup}
            />
          ))}

          <Stack direction="row" gap={1} flexWrap="wrap">
            <Button variant="outlined" startIcon={<AddIcon />} onClick={onAddGroup}>
              Lisa grupp
            </Button>
            <Button variant="contained" size="large" onClick={onStart}>
              Alusta turniiri
            </Button>
          </Stack>
        </Paper>
      </Box>
      <BackupFileInput fileRef={fileRef} onImport={onImport} />
    </>
  );
}
