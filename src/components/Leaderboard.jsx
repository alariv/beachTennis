import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';

const columns = [
  ['#', null],
  ['Mängija', 'name'],
  ['P', 'points'],
  ['M', 'played'],
  ['V/K', 'record'],
  ['Võit%', 'winrate'],
  ['G W/L', 'games'],
  ['Väljak', 'court'],
];

export default function Leaderboard({
  rows,
  completed,
  historic,
  sortKey,
  sortDir,
  onSort,
}) {
  return (
    <>
      <TableContainer sx={{ overflowX: 'auto' }}>
        <Table
          size="small"
          sx={{
            '& th,& td': {
              px: { xs: 0.65, sm: 1 },
              py: 1,
              whiteSpace: 'nowrap',
              fontSize: { xs: 11, sm: 12 },
            },
            '& th': { color: 'text.secondary', fontSize: 10, fontWeight: 800 },
            '& tbody tr:nth-of-type(-n+3)': { fontWeight: 800 },
          }}
        >
          <TableHead>
            <TableRow>
              {columns.map(([label, key]) => (
                <TableCell
                  key={label}
                  align={key ? 'right' : 'left'}
                  onClick={() => key && onSort(key)}
                  sx={{ cursor: key ? 'pointer' : 'default' }}
                >
                  {label}
                  {sortKey === key ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ''}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row, index) => (
              <TableRow
                key={row.name}
                sx={{
                  '&:first-of-type td': { fontWeight: 800 },
                  '&:nth-of-type(-n+3) td': { color: 'primary.main' },
                }}
              >
                <TableCell>
                  {completed && !historic ? ['🥇', '🥈', '🥉'][index] || index + 1 : index + 1}
                </TableCell>
                <TableCell sx={{ whiteSpace: 'normal', fontWeight: 700, minWidth: 90 }}>
                  {row.name}
                </TableCell>
                <TableCell align="right">{row.points}</TableCell>
                <TableCell align="right">{row.played}</TableCell>
                <TableCell align="right">
                  {row.wins}/{row.losses}
                </TableCell>
                <TableCell align="right">
                  {row.played ? `${Math.round((row.wins / row.played) * 100)}%` : '–'}
                </TableCell>
                <TableCell align="right">
                  {row.gamesWon}/{row.gamesLost}
                </TableCell>
                <TableCell align="right">{row.bestCourt || '–'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Typography variant="caption" color="text.secondary">
        Sorteeri veerupäistel klõpsates. Vaikimisi järjestus: punktid, geimide vahe ja parim väljak.
      </Typography>
    </>
  );
}
