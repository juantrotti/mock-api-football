const express = require('express');
const standingsEmpty = require('./data/standings.json');
const standingsWithPoints = require('./data/standings-with-points.json');

const app = express();
const PORT = 3000;

app.use(express.json());

// played values per group index (0=GroupA ... 11=GroupL, 12=Ranking)
const IN_PROGRESS_PLAYED = [2, 1, 3, 2, 1, 2, 3, 1, 2, 3, 1, 2, 2];

function applyPlayed(base, playedPerGroup) {
  const clone = JSON.parse(JSON.stringify(base));
  clone.response[0].league.standings.forEach((group, i) => {
    const played = playedPerGroup[i] ?? 0;
    group.forEach(team => { team.all.played = played; });
  });
  return clone;
}

const standingsInProgress = applyPlayed(standingsWithPoints, IN_PROGRESS_PLAYED);
const standingsFinished   = applyPlayed(standingsWithPoints, new Array(13).fill(3));

const VALID_MODES = ['empty', 'withPoints', 'inProgress', 'finished'];

const DATASETS = {
  empty:       standingsEmpty,
  withPoints:  standingsWithPoints,
  inProgress:  standingsInProgress,
  finished:    standingsFinished,
};

let activeMode = 'empty';

app.get('/standings', (req, res) => {
  res.json(DATASETS[activeMode]);
});

app.put('/standings/mode', (req, res) => {
  const { mode } = req.body;
  if (!mode || !VALID_MODES.includes(mode)) {
    return res.status(400).json({ error: `mode must be one of: ${VALID_MODES.join(', ')}` });
  }
  activeMode = mode;
  res.json({ updated: true, activeMode });
});

app.get('/standings/mode', (req, res) => {
  res.json({ activeMode });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
