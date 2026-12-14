export const STORAGE_KEY = 'rannatennis-turniir-v2';
export const COLORS = ['#DC143C', '#374A14', '#a24878', '#c16a22', '#687c2f', '#7451a6'];

export const defaultPlayers = (count) =>
  Array.from({ length: count }, (_, index) => `Mängija ${index + 1}`);

export const colorFor = (index) => COLORS[index % COLORS.length];

export const shuffle = (items) => {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
};

export const makeRoundOne = (names, courts) => {
  const draw = shuffle(names);
  const rounds = [];

  for (let index = 0; index < courts; index += 1) {
    const players = shuffle(draw.slice(index * 4, index * 4 + 4));
    rounds.push({
      court: index + 1,
      teams: [
        [players[0], players[1]],
        [players[2], players[3]],
      ],
      winner: null,
      scores: ['', ''],
    });
  }
  return rounds;
};

export const winners = (match) =>
  match.winner === null ? [] : match.teams[match.winner];

export const losers = (match) =>
  match.winner === null ? [] : match.teams[1 - match.winner];

const makeMatchFromGroups = (courtIndex, firstGroup, secondGroup) => {
  const first = shuffle(firstGroup);
  const second = shuffle(secondGroup);
  const teams = shuffle([
    [first[0], second[0]],
    [first[1], second[1]],
  ]);

  return {
    court: courtIndex + 1,
    teams,
    winner: null,
    scores: ['', ''],
  };
};

export const buildNextRound = (previousRound, courts) => {
  if (previousRound.some((match) => match.winner === null)) {
    throw new Error('Kõikide väljakute tulemused peavad olema sisestatud.');
  }

  const nextRound = [
    makeMatchFromGroups(0, winners(previousRound[0]), winners(previousRound[1])),
  ];
  for (let index = 1; index < courts - 1; index += 1) {
    nextRound.push(
      makeMatchFromGroups(
        index,
        losers(previousRound[index - 1]),
        winners(previousRound[index + 1]),
      ),
    );
  }
  nextRound.push(
    makeMatchFromGroups(
      courts - 1,
      losers(previousRound[courts - 2]),
      losers(previousRound[courts - 1]),
    ),
  );
  return nextRound;
};

export const validateRoundScores = (round) => {
  for (const match of round) {
    const [scoreA, scoreB] = match.scores;
    if ((scoreA !== '' || scoreB !== '') && (scoreA === '' || scoreB === '')) {
      return `Väljakul ${match.court}: sisesta mõlema paari geimid või jäta mõlemad tühjaks.`;
    }
    if (scoreA !== '' && scoreB !== '' && Number(scoreA) === Number(scoreB)) {
      return `Väljakul ${match.court}: geimide skoor ei saa olla viigis.`;
    }
    if (
      scoreA !== '' &&
      scoreB !== '' &&
      match.winner !== null &&
      ((match.winner === 0 && Number(scoreA) < Number(scoreB)) ||
        (match.winner === 1 && Number(scoreB) < Number(scoreA)))
    ) {
      return `Väljakul ${match.court}: tulemus ei vasta valitud võitjale.`;
    }
  }
  return '';
};

export const completedCount = (round) => round.filter((match) => match.winner !== null).length;

export const readInitial = () => {
  try {
    let raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) raw = localStorage.getItem('rannatennis-turniir-v1');
    if (!raw) return null;

    const saved = JSON.parse(raw);
    if (Array.isArray(saved.groups) && saved.groups.length) {
      saved.groups.forEach((group, index) => {
        group.color = group.color || colorFor(index);
      });
      return saved;
    }
    if (
      Array.isArray(saved.players) &&
      Array.isArray(saved.rounds) &&
      saved.players.length % 4 === 0
    ) {
      return {
        groups: [
          {
            name: 'Grupp 1',
            courts: saved.players.length / 4,
            players: saved.players,
            rounds: saved.rounds,
          },
        ],
        createdAt: saved.createdAt,
      };
    }
  } catch (error) {
    console.warn(error);
  }
  return null;
};

export function standings(group, roundCount = group.rounds.length) {
  const rows = group.players.map((name) => ({
    name,
    points: 0,
    wins: 0,
    losses: 0,
    diff: 0,
    gamesWon: 0,
    gamesLost: 0,
    bestCourt: 0,
    played: 0,
  }));
  const playersByName = new Map(rows.map((row) => [row.name, row]));

  group.rounds.slice(0, roundCount).forEach((round) => {
    round.forEach((match) => {
      const [scoreA, scoreB] = match.scores;
      match.teams.forEach((team, teamIndex) => {
        team.forEach((playerName) => {
          const row = playersByName.get(playerName);
          if (!row) return;

          row.played += 1;
          row.bestCourt = row.bestCourt === 0 ? match.court : Math.min(row.bestCourt, match.court);
          if (match.winner !== null) {
            if (match.winner === teamIndex) {
              row.wins += 1;
              row.points += 1;
            } else {
              row.losses += 1;
            }
          }
          if (scoreA !== '' && scoreB !== '') {
            const gamesWon = Number(teamIndex === 0 ? scoreA : scoreB);
            const gamesLost = Number(teamIndex === 0 ? scoreB : scoreA);
            if (Number.isFinite(gamesWon) && Number.isFinite(gamesLost)) {
              row.gamesWon += gamesWon;
              row.gamesLost += gamesLost;
              row.diff += gamesWon - gamesLost;
            }
          }
        });
      });
    });
  });

  return rows.sort(
    (a, b) =>
      b.points - a.points ||
      b.diff - a.diff ||
      (a.bestCourt || Infinity) - (b.bestCourt || Infinity) ||
      a.name.localeCompare(b.name, 'et'),
  );
}

export const download = (filename, content, type) => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
};

export const freshGroup = (name = 'Grupp 1', courts = 4, index = 0) => ({
  name,
  courts,
  color: colorFor(index),
  players: defaultPlayers(courts * 4),
  rounds: [],
});
