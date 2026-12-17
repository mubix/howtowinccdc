// The season records are native disclosures so they also work without JavaScript.
const seasons = [...document.querySelectorAll('#seasons details')];
const tools = document.querySelector('.tools');
const search = tools.querySelector('input');
const tally = tools.querySelector('[role="status"]');
const toggleAll = tools.querySelector('button');
const guide = document.querySelector('.guide');
const defaultGuide = guide.textContent;

function updateButton() {
  const visible = seasons.filter(season => !season.hidden);
  toggleAll.hidden = visible.length === 0;
  toggleAll.textContent = visible.every(season => season.open) ? 'Collapse all' : 'Expand all';
}

function normalize(text) {
  return text.toLowerCase().replace(/[^a-z0-9]/g, '');
}

// An exact abbreviation like UW takes precedence over a partial match like UWyo.
const aliases = new Map();
for (const team of document.querySelectorAll('#seasons [data-alias]')) {
  for (const name of team.dataset.alias.split(',')) {
    const key = normalize(name);
    if (!aliases.has(key)) aliases.set(key, new Set());
    aliases.get(key).add(team);
  }
}

function filterSeasons() {
  const query = normalize(search.value);
  const exact = aliases.get(query);
  let matches = 0;
  let titles = 0;

  for (const season of seasons) {
    const yearMatches = season.querySelector('time').textContent.includes(query);
    let teamMatches = false;
    for (const team of season.querySelectorAll('strong, li')) {
      const matched = exact ? exact.has(team) : query !== '' && (
        normalize(team.textContent).includes(query) ||
        (team.dataset.alias || '').split(',').some(name => normalize(name).includes(query))
      );
      team.classList.toggle('match', matched);
      if (matched) teamMatches = true;
    }
    season.hidden = !yearMatches && !teamMatches;
    season.open = !season.hidden && (query !== '' || season === seasons[0]);
    if (!season.hidden) matches++;
    if (season.querySelector('strong.match')) titles++;
  }

  tally.textContent = matches === 1 ? '1 season' : matches + ' seasons';
  if (matches && /[a-z]/.test(query)) {
    tally.textContent += titles === 1 ? ' · 1 title' : ' · ' + titles + ' titles';
  }
  guide.textContent = matches
    ? defaultGuide
    : 'No matching teams. Try a school name, an abbreviation like UCF, or a year from 2006 to 2026.';
  updateButton();
}

function openLinkedSeason() {
  const target = seasons.find(season => '#' + season.id === location.hash);
  if (!target) return;
  search.value = '';
  filterSeasons();
  target.open = true;
  target.scrollIntoView();
}

toggleAll.addEventListener('click', () => {
  const visible = seasons.filter(season => !season.hidden);
  const expand = visible.some(season => !season.open);
  for (const season of visible) season.open = expand;
});
for (const season of seasons) season.addEventListener('toggle', updateButton);
search.addEventListener('input', () => {
  filterSeasons();
  if (guide.getBoundingClientRect().top < tools.offsetHeight) guide.scrollIntoView();
});
window.addEventListener('hashchange', openLinkedSeason);
tools.hidden = false;
filterSeasons();
openLinkedSeason();
