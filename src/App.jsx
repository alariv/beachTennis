import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Box, CircularProgress, Paper, Typography } from '@mui/material';
import {
  buildNextRound,
  colorFor,
  completedCount,
  freshGroup,
  makeRoundOne,
  standings,
  validateRoundScores,
  download,
} from './utils/tournament.js';
import TournamentHeader from './components/TournamentHeader.jsx';
import TournamentSetup from './components/TournamentSetup.jsx';
import TournamentView from './components/TournamentView.jsx';
import WelcomeScreen from './components/WelcomeScreen.jsx';
import { isEditor, loadGuest, parseAllowedEmails, saveGuest } from './utils/auth.js';
import {
  firebaseConfigured,
  signInWithGoogle,
  signOutUser,
  subscribeToAuth,
} from './utils/firebase.js';
import { useSharedTournament } from './utils/useSharedTournament.js';

const allowedEmails = parseAllowedEmails(import.meta.env.VITE_ALLOWED_EMAILS);

const sorters = {
  name: (a, b) => a.name.localeCompare(b.name, 'et'),
  points: (a, b) => a.points - b.points,
  played: (a, b) => a.played - b.played,
  record: (a, b) => a.wins - b.wins || b.losses - a.losses,
  winrate: (a, b) =>
    (a.played ? a.wins / a.played : 0) - (b.played ? b.wins / b.played : 0),
  games: (a, b) => a.gamesWon - b.gamesWon || b.gamesLost - a.gamesLost,
  court: (a, b) => (b.bestCourt || 0) - (a.bestCourt || 0),
};

export default function App() {
  const [user, setUser] = useState(undefined); // undefined = auth still loading
  const [guest, setGuest] = useState(loadGuest);
  const [authError, setAuthError] = useState('');
  const canEdit = isEditor(user, allowedEmails);
  const {
    state,
    setState,
    loading: dataLoading,
    error: dataError,
  } = useSharedTournament({ canEdit, email: user?.email });
  const [setupDraft, setSetupDraft] = useState(() => [freshGroup()]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewingRoundIndex, setViewingRoundIndex] = useState(null);
  const [sortKey, setSortKey] = useState('default');
  const [sortDir, setSortDir] = useState('desc');
  const [addGroupOpen, setAddGroupOpen] = useState(false);
  const [newGroup, setNewGroup] = useState(() => freshGroup('Grupp 2'));
  const [historyOpen, setHistoryOpen] = useState(false);
  const fileRef = useRef(null);
  const draftSynced = useRef(false);

  useEffect(() => subscribeToAuth(setUser), []);

  // Prefill the setup form once from the shared tournament.
  useEffect(() => {
    if (draftSynced.current || !state?.groups) return;
    draftSynced.current = true;
    setSetupDraft(state.groups.map((item) => ({ ...item, players: [...item.players] })));
  }, [state]);

  const handleGoogleSignIn = useCallback(async () => {
    setAuthError('');
    try {
      await signInWithGoogle();
      saveGuest(false);
      setGuest(false);
    } catch (error) {
      if (error?.code === 'auth/popup-closed-by-user' || error?.code === 'auth/cancelled-popup-request') {
        return;
      }
      setAuthError(
        error?.code === 'auth/popup-blocked'
          ? 'Brauser blokeeris sisselogimise akna. Luba hüpikaknad ja proovi uuesti.'
          : 'Google’i sisselogimine ebaõnnestus. Proovi uuesti.',
      );
    }
  }, []);

  const handleGuest = useCallback(() => {
    setAuthError('');
    saveGuest(true);
    setGuest(true);
  }, []);

  const handleSignOut = useCallback(async () => {
    await signOutUser();
    saveGuest(false);
    setGuest(false);
  }, []);

  const isSetup = !state || !state.groups?.[activeIndex]?.rounds?.length;
  const group = state?.groups?.[activeIndex];
  const historic = viewingRoundIndex !== null;
  const round = group
    ? historic
      ? group.rounds[viewingRoundIndex]
      : group.rounds[group.rounds.length - 1]
    : [];
  const done = completedCount(round || []);
  const roundNo = historic ? viewingRoundIndex + 1 : group?.rounds.length || 0;

  const updateGroup = (update) =>
    setState((previous) => {
      if (!previous) return previous;
      const next = structuredClone(previous);
      update(next.groups[activeIndex]);
      return next;
    });

  const updateMatch = (matchIndex, update) => {
    updateGroup((activeGroup) => {
      const roundIndex = historic ? viewingRoundIndex : activeGroup.rounds.length - 1;
      update(activeGroup.rounds[roundIndex][matchIndex]);
    });
  };

  const rows = useMemo(
    () => (group ? standings(group, historic ? viewingRoundIndex + 1 : group.rounds.length) : []),
    [group, historic, viewingRoundIndex],
  );
  const sortedRows = useMemo(() => {
    const result = [...rows];
    if (sortKey !== 'default') {
      result.sort((a, b) =>
        sortDir === 'asc' ? sorters[sortKey](a, b) : -sorters[sortKey](a, b),
      );
    }
    return result;
  }, [rows, sortKey, sortDir]);

  const alertUser = (message) => window.alert(message);

  const startTournament = () => {
    const groups = setupDraft.map((item) => ({
      ...item,
      players: item.players.map((name) => name.trim()),
    }));

    for (const item of groups) {
      if (item.players.some((name) => !name)) {
        return alertUser(`${item.name}: täida kõik ${item.players.length} mängija nime.`);
      }
      if (
        new Set(item.players.map((name) => name.toLocaleLowerCase('et'))).size !==
        item.players.length
      ) {
        return alertUser(`${item.name}: mängijate nimed peavad grupi sees erinema.`);
      }
    }

    if (
      state?.groups?.some((item) => item.rounds.length) &&
      !window.confirm('Alustad uut turniiri. Eelmine turniir asendatakse. Kas jätkame?')
    ) {
      return;
    }

    setState({
      groups: groups.map((item) => ({
        ...item,
        rounds: [makeRoundOne(item.players, item.courts)],
      })),
      createdAt: new Date().toISOString(),
    });
    setActiveIndex(0);
    setViewingRoundIndex(null);
  };

  const addSetupGroup = () =>
    setSetupDraft((previous) => [
      ...previous,
      freshGroup(`Grupp ${previous.length + 1}`, 4, previous.length),
    ]);

  const changeSetupGroup = (index, patch) =>
    setSetupDraft((previous) =>
      previous.map((item, currentIndex) =>
        currentIndex === index ? { ...item, ...patch } : item,
      ),
    );

  const startNextRound = () => {
    if (done !== group.courts) return;
    const error = validateRoundScores(round);
    if (error) return alertUser(error);

    try {
      updateGroup((activeGroup) => {
        activeGroup.rounds.push(
          buildNextRound(activeGroup.rounds[activeGroup.rounds.length - 1], activeGroup.courts),
        );
      });
      setViewingRoundIndex(null);
    } catch (error) {
      alertUser(error.message);
    }
  };

  const finishGroup = () => {
    if (group.completed) return;
    if (done !== group.courts) {
      return alertUser('Kõik selle grupi väljaku tulemused peavad enne lõpetamist sisestatud olema.');
    }
    if (
      !window.confirm(
        `Kas lõpetad ${group.name} turniiri? Pärast kinnitamist kuvatakse lõplik edetabel medalitega.`,
      )
    ) {
      return;
    }
    updateGroup((activeGroup) => {
      activeGroup.completed = true;
    });
  };

  const undoRound = () => {
    if (group.rounds.length < 2) {
      if (window.confirm('Kas soovid selle grupi turniiri algusest peale uuesti loosida?')) {
        updateGroup((activeGroup) => {
          activeGroup.rounds = [makeRoundOne(activeGroup.players, activeGroup.courts)];
        });
      }
      return;
    }

    if (
      window.confirm('Eemaldan selle grupi viimase vooru loosimise ja taastan eelmise vooru. Kas jätkame?')
    ) {
      updateGroup((activeGroup) => {
        activeGroup.rounds.pop();
      });
    }
    setViewingRoundIndex(null);
  };

  const newTournament = () => {
    if (
      !window.confirm(
        'Alustan uue turniiri. Praegune turniir asendatakse, grupid ja nimed jäävad alles. Kas jätkame?',
      )
    ) {
      return;
    }

    const draft = (state?.groups || [freshGroup()]).map((item) => ({
      ...item,
      courts: 4,
      players: Array.from({ length: 16 }, (_, index) => item.players[index] || `Mängija ${index + 1}`),
      rounds: [],
    }));
    setSetupDraft(draft);
    setState({ groups: draft, createdAt: new Date().toISOString() });
    setViewingRoundIndex(null);
  };

  const addGroupToTournament = () => {
    const draft = {
      ...newGroup,
      name: newGroup.name.trim(),
      players: newGroup.players.map((name) => name.trim()),
    };

    if (!draft.name) return alertUser('Sisesta grupi nimi.');
    if (
      state.groups.some(
        (item) => item.name.toLocaleLowerCase('et') === draft.name.toLocaleLowerCase('et'),
      )
    ) {
      return alertUser('Selle nimega grupp on juba olemas.');
    }
    if (draft.players.some((name) => !name)) {
      return alertUser(`${draft.name}: täida kõik ${draft.players.length} mängija nime.`);
    }
    if (
      new Set(draft.players.map((name) => name.toLocaleLowerCase('et'))).size !==
      draft.players.length
    ) {
      return alertUser(`${draft.name}: mängijate nimed peavad grupi sees erinema.`);
    }

    const addedGroup = {
      ...draft,
      color: colorFor(state.groups.length),
      rounds: [makeRoundOne(draft.players, draft.courts)],
    };
    setState((previous) => ({ ...previous, groups: [...previous.groups, addedGroup] }));
    setActiveIndex(state.groups.length);
    setViewingRoundIndex(null);
    setAddGroupOpen(false);
  };

  const changeScore = (matchIndex, teamIndex, value) => {
    if (value !== '' && (!Number.isInteger(Number(value)) || Number(value) < 0 || Number(value) > 99)) {
      return alertUser('Sisesta geimide arv 0–99.');
    }

    const currentMatch = round[matchIndex];
    const scores = [...currentMatch.scores];
    scores[teamIndex] = value;
    if (historic && scores[0] !== '' && scores[1] !== '') {
      const error = validateRoundScores([{ ...currentMatch, scores }]);
      if (error) return alertUser(error);
    }
    updateMatch(matchIndex, (match) => {
      match.scores[teamIndex] = value;
    });
  };

  const chooseWinner = (matchIndex, teamIndex) => {
    const match = round[matchIndex];
    const [scoreA, scoreB] = match.scores;
    if ((scoreA !== '' || scoreB !== '') && (scoreA === '' || scoreB === '')) {
      return alertUser('Sisesta mõlema paari geimide arv või tühjenda mõlemad väljad.');
    }
    if (scoreA !== '' && scoreB !== '' && Number(scoreA) === Number(scoreB)) {
      return alertUser('Geimide skoor ei saa olla viigis.');
    }
    if (
      scoreA !== '' &&
      scoreB !== '' &&
      ((teamIndex === 0 && Number(scoreA) < Number(scoreB)) ||
        (teamIndex === 1 && Number(scoreB) < Number(scoreA)))
    ) {
      return alertUser('Valitud võitja ei vasta sisestatud geimide skoorile.');
    }
    updateMatch(matchIndex, (activeMatch) => {
      activeMatch.winner = activeMatch.winner === teamIndex ? null : teamIndex;
    });
  };

  const exportCsv = () => {
    const data = [
      ['Grupp', group.name],
      ['Koht', 'Mängija', 'Punktid', 'Mänge', 'Võidud', 'Kaotused', 'Võidu %', 'Geimide vahe', 'Parim väljak'],
      ...standings(group).map((row, index) => [
        index + 1,
        row.name,
        row.points,
        row.played,
        row.wins,
        row.losses,
        row.played ? `${Math.round((row.wins / row.played) * 100)}%` : '0%',
        row.diff,
        row.bestCourt,
      ]),
    ];
    const csv =
      '\ufeff' +
      data
        .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(';'))
        .join('\r\n');
    download(
      `rannatennise-${group.name.replace(/[^\p{L}\p{N}-]+/gu, '-')}-edetabel.csv`,
      csv,
      'text/csv;charset=utf-8',
    );
  };

  const exportBackup = () => {
    if (!state) return;
    download('rannatennise-varukoopia.json', JSON.stringify(state, null, 2), 'application/json');
  };

  const importBackup = (file) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const backup = JSON.parse(reader.result);
        const groups =
          backup?.groups ||
          (Array.isArray(backup?.players)
            ? [
                {
                  name: 'Grupp 1',
                  courts: backup.players.length / 4,
                  players: backup.players,
                  rounds: backup.rounds,
                },
              ]
            : null);

        if (!Array.isArray(groups) || !groups.length) throw new Error('Faili struktuur ei sobi.');
        for (const item of groups) {
          if (
            !Number.isInteger(item.courts) ||
            item.courts < 2 ||
            item.players.length !== item.courts * 4 ||
            !Array.isArray(item.rounds) ||
            !item.rounds.length
          ) {
            throw new Error('Grupi mängijate või väljakute arv ei sobi.');
          }
          for (const importedRound of item.rounds) {
            if (
              !Array.isArray(importedRound) ||
              importedRound.length !== item.courts ||
              importedRound.some(
                (match, index) =>
                  !match ||
                  match.court !== index + 1 ||
                  !Array.isArray(match.teams) ||
                  match.teams.length !== 2 ||
                  match.teams.some((team) => !Array.isArray(team) || team.length !== 2) ||
                  ![null, 0, 1].includes(match.winner),
              )
            ) {
              throw new Error('Voorude andmed ei sobi.');
            }
          }
        }

        setState({ groups, createdAt: backup.createdAt });
        setActiveIndex(0);
        setViewingRoundIndex(null);
        alertUser('Varukoopia taastatud.');
      } catch (error) {
        alertUser(`Varukoopia laadimine ebaõnnestus: ${error.message}`);
      }
    };
    reader.readAsText(file);
  };

  const switchGroup = (index) => {
    setActiveIndex(index);
    setViewingRoundIndex(null);
  };

  const sortBy = (key) => {
    if (sortKey === key) {
      setSortDir((direction) => (direction === 'desc' ? 'asc' : 'desc'));
      return;
    }
    setSortKey(key);
    setSortDir(key === 'name' || key === 'court' ? 'asc' : 'desc');
  };

  const openAddGroup = () => {
    setNewGroup(freshGroup(`Grupp ${state.groups.length + 1}`, 4, state.groups.length));
    setAddGroupOpen(true);
  };

  const changeGroupColor = (index, color) => {
    setState((previous) => ({
      ...previous,
      groups: previous.groups.map((item, currentIndex) =>
        currentIndex === index ? { ...item, color } : item,
      ),
    }));
  };

  if (user === undefined || dataLoading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <CircularProgress aria-label="Laen" />
      </Box>
    );
  }

  if (!user && !guest) {
    return (
      <WelcomeScreen
        error={
          authError ||
          (firebaseConfigured ? '' : 'Firebase’i seadistus puudub (vaata .env.example).')
        }
        onGoogleSignIn={handleGoogleSignIn}
        onGuest={handleGuest}
      />
    );
  }

  const readOnly = !canEdit;
  const notStarted = !state || !state.groups?.some((item) => item.rounds?.length);

  if (readOnly && (notStarted || !group)) {
    return (
      <>
        <TournamentHeader
          setup
          readOnly
          user={user}
          dataError={dataError}
          onSignOut={handleSignOut}
        />
        <Box component="main" sx={{ maxWidth: 1180, mx: 'auto', p: { xs: 2, sm: 3 } }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={800}>
              Turniir pole veel alanud
            </Typography>
            <Typography color="text.secondary">
              Korraldaja pole turniiri veel loonud. Leht uueneb automaatselt.
            </Typography>
          </Paper>
        </Box>
      </>
    );
  }

  if (isSetup) {
    return (
      <TournamentSetup
        user={user}
        dataError={dataError}
        onSignOut={handleSignOut}
        groups={setupDraft}
        fileRef={fileRef}
        onChangeGroup={changeSetupGroup}
        onAddGroup={addSetupGroup}
        onRemoveGroup={(index) =>
          setSetupDraft((previous) => previous.filter((_, currentIndex) => currentIndex !== index))
        }
        onStart={startTournament}
        onExport={exportBackup}
        onRestore={() => fileRef.current?.click()}
        onImport={importBackup}
        onNewTournament={newTournament}
      />
    );
  }

  if (!group) return null;

  return (
    <TournamentView
      user={user}
      readOnly={readOnly}
      dataError={dataError}
      onSignOut={handleSignOut}
      state={state}
      group={group}
      activeIndex={activeIndex}
      round={round}
      roundNo={roundNo}
      done={done}
      historic={historic}
      viewingRoundIndex={viewingRoundIndex}
      historyOpen={historyOpen}
      sortedRows={sortedRows}
      sortKey={sortKey}
      sortDir={sortDir}
      fileRef={fileRef}
      newGroup={newGroup}
      addGroupOpen={addGroupOpen}
      onSwitchGroup={switchGroup}
      onGroupColorChange={changeGroupColor}
      onOpenAddGroup={openAddGroup}
      onCloseAddGroup={() => setAddGroupOpen(false)}
      onChangeNewGroup={setNewGroup}
      onAddGroup={addGroupToTournament}
      onToggleHistory={() => setHistoryOpen((open) => !open)}
      onViewRound={setViewingRoundIndex}
      onCurrentRound={() => setViewingRoundIndex(null)}
      onChangeScore={changeScore}
      onChooseWinner={chooseWinner}
      onUndoRound={undoRound}
      onFinishGroup={finishGroup}
      onNextRound={startNextRound}
      onSort={sortBy}
      onExportCsv={exportCsv}
      onExportBackup={exportBackup}
      onRestore={() => fileRef.current?.click()}
      onImport={importBackup}
      onNewTournament={newTournament}
    />
  );
}
