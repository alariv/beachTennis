import { Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, Stack, TextField } from '@mui/material';

export default function AddGroupDialog({
  open,
  group,
  onClose,
  onChange,
  onAdd,
}) {
  const changeCourts = (event) => {
    const courts = Math.max(2, Math.min(32, Number(event.target.value) || 2));
    onChange((current) => ({
      ...current,
      courts,
      players: Array.from(
        { length: courts * 4 },
        (_, index) => current.players[index] || `Mängija ${index + 1}`,
      ),
    }));
  };

  const changePlayer = (playerIndex, value) => {
    onChange((current) => ({
      ...current,
      players: current.players.map((name, index) =>
        index === playerIndex ? value : name,
      ),
    }));
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Lisa uus grupp</DialogTitle>
      <DialogContent>
        <TextField
          fullWidth
          sx={{ my: 1 }}
          label="Grupi nimi"
          value={group.name}
          onChange={(event) => onChange((current) => ({ ...current, name: event.target.value }))}
        />
        <Stack direction="row" gap={2} my={2}>
          <TextField
            type="number"
            label="Väljakute arv"
            value={group.courts}
            inputProps={{ min: 2, max: 32 }}
            onChange={changeCourts}
            sx={{ width: 150 }}
          />
          <Chip label={`${group.courts * 4} mängijat`} />
        </Stack>
        <Grid container spacing={1}>
          {group.players.map((player, index) => (
            <Grid item xs={6} sm={4} md={3} key={index}>
              <TextField
                fullWidth
                size="small"
                label={`Mängija ${index + 1}`}
                value={player}
                onChange={(event) => changePlayer(index, event.target.value)}
              />
            </Grid>
          ))}
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Tühista</Button>
        <Button variant="contained" onClick={onAdd}>
          Lisa grupp turniirile
        </Button>
      </DialogActions>
    </Dialog>
  );
}
