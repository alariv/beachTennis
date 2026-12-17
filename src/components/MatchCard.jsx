import React from 'react';
import { Button, Card, CardContent, Chip, Paper, Stack, TextField, Typography } from '@mui/material';

export default function MatchCard({
  match,
  index,
  roundNo,
  completed,
  historic,
  readOnly,
  onChangeScore,
  onChooseWinner,
}) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography variant="h6" fontWeight={800}>
            Väljak {match.court}
          </Typography>
          <Chip
            size="small"
            color={match.winner === null ? 'default' : 'success'}
            label={match.winner === null ? 'Tulemus puudu' : 'Tulemus kirjas'}
          />
        </Stack>

        {match.teams.map((team, teamIndex) => (
          <React.Fragment key={teamIndex}>
            <Paper
              variant="outlined"
              sx={{
                p: 1.5,
                mb: 1,
                bgcolor:
                  match.winner === teamIndex
                    ? '#f0f8f2'
                    : match.winner !== null
                      ? '#f8f8f8'
                      : 'white',
                borderColor: match.winner === teamIndex ? '#9fc8aa' : undefined,
                opacity: match.winner !== null && match.winner !== teamIndex ? 0.68 : 1,
              }}
            >
              <Stack direction="row" justifyContent="space-between">
                <Typography variant="caption" color="text.secondary" fontWeight={800}>
                  PAAR {teamIndex === 0 ? 'A' : 'B'}
                </Typography>
                <Typography variant="caption" color="success.main" fontWeight={800}>
                  {match.winner === teamIndex
                    ? 'VÕITJA'
                    : match.winner !== null
                      ? 'KAOTAJA'
                      : ''}
                </Typography>
              </Stack>
              <Typography fontWeight={750}>{team.join(' + ')}</Typography>
            </Paper>
            {teamIndex === 0 && (
              <Typography
                textAlign="center"
                variant="caption"
                color="text.secondary"
                display="block"
                mb={1}
              >
                VS
              </Typography>
            )}
          </React.Fragment>
        ))}

        <Stack direction="row" alignItems="center" gap={1} mt={1}>
          <Typography variant="caption" color="text.secondary" sx={{ flex: 1 }}>
            Geimid (valikuline)
          </Typography>
          {match.scores.map((score, teamIndex) => (
            <TextField
              key={teamIndex}
              size="small"
              type="number"
              placeholder={teamIndex === 0 ? 'A' : 'B'}
              value={score}
              disabled={readOnly || (completed && !historic)}
              inputProps={{
                min: 0,
                max: 99,
                step: 1,
                inputMode: 'numeric',
                'aria-label': `Väljaku ${match.court} paari ${teamIndex === 0 ? 'A' : 'B'} geimid`,
              }}
              sx={{ width: 62 }}
              onChange={(event) => onChangeScore(index, teamIndex, event.target.value)}
            />
          ))}
        </Stack>

        <Stack direction="row" gap={1} mt={1.5}>
          {[0, 1].map((teamIndex) => (
            <Button
              key={teamIndex}
              fullWidth
              size="small"
              variant={match.winner === teamIndex ? 'contained' : 'outlined'}
              disabled={readOnly || historic || completed}
              onClick={() => onChooseWinner(index, teamIndex)}
            >
              Paar {teamIndex === 0 ? 'A' : 'B'} võitis
            </Button>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}
