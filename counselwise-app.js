/* CounselWise review integration.
   Source values are rendered as text, not HTML.
*/
'use strict';

const form = document.querySelector('.search-form');
const input = document.querySelector('#search');
const button = form.querySelector('.primary-button');
const help = document.querySelector('#search-help');
const status = document.querySelector('.results-status');
const output = document.querySelector('#results-output');

document.querySelector('label[for="search"]').textContent =
  'College, subject, rank, quota or allotment text';

input.placeholder = 'e.g. MEDICINE or GSMC MUMBAI';

let search;
let matches = [];
let currentPage = 1;
let pageSize = 25;

const columns = [
  ['SrNo', 'SrNo'],
  ['SML', 'SML'],
  ['Cat.', 'Cat.'],
  ['Code', 'Code'],
  ['Subject', 'Subject'],
  ['College', 'College'],
  ['Quota', 'Quota'],
  ['Allotment text', 'allotment_text'],
  ['PDF page', 'page']
];

// Official Maharashtra CET Cell Round 2 selection-list PDF.
const pdfPath = "https://medical2026.mahacet.org/NEET-PGM-2026/instructions-downloadFile/PGM-SelList_R2.pdf";

function message(text) {
  output.replaceChildren();

  const p = document.createElement('p');
  p.textContent = text;
  output.append(p);
}

function render(rows, resetPage = true) {
  matches = rows;

  if (resetPage) {
    currentPage = 1;
  }

  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  currentPage = Math.min(Math.max(1, currentPage), pages);

  const start = (currentPage - 1) * pageSize;

  output.replaceChildren();

  status.textContent =
    `${rows.length} matching ${rows.length === 1 ? 'row' : 'rows'}`;

  if (!rows.length) {
    message('No matching rows found. Try another complete word.');
    return;
  }

  /* Pagination */
  const controls = document.createElement('nav');
  controls.className = 'cw-pagination';
  controls.setAttribute('aria-label', 'Search results pages');

  const info = document.createElement('span');
  info.textContent =
    `Showing ${start + 1}–${Math.min(start + pageSize, rows.length)} of ${rows.length}`;

  const label = document.createElement('label');
  label.textContent = 'Rows per page ';

  const select = document.createElement('select');

  for (const n of [25, 50, 100]) {
    select.add(new Option(String(n), String(n)));
  }

  select.value = String(pageSize);

  select.addEventListener('change', () => {
    pageSize = Number(select.value);
    render(matches);
  });

  label.append(select);

  const prev = document.createElement('button');
  prev.type = 'button';
  prev.className = 'cw-prev';
  prev.textContent = 'Previous';
  prev.disabled = currentPage === 1;

  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'cw-next';
  next.textContent = 'Next';
  next.disabled = currentPage === pages;

  const page = document.createElement('span');
  page.textContent = `Page ${currentPage} of ${pages}`;

  function move(delta) {
    currentPage += delta;
    render(matches, false);

    output.scrollIntoView({ block: 'start' });

    const preferred = output.querySelector(
      delta > 0 ? '.cw-next' : '.cw-prev'
    );

    const fallback = output.querySelector(
      delta > 0 ? '.cw-prev' : '.cw-next'
    );

    const focusTarget =
      preferred && !preferred.disabled ? preferred : fallback;

    focusTarget?.focus({ preventScroll: true });
  }

  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));

  controls.append(info);

  if (rows.length > 25) {
    controls.append(label);
  }

  if (pages > 1) {
    controls.append(prev, page, next);
  }

  /* Results table */
  const wrapper = document.createElement('div');
  wrapper.className = 'cw-table-scroll';
  wrapper.tabIndex = 0;
  wrapper.setAttribute('role', 'region');
  wrapper.setAttribute('aria-label', 'Selection results table');

  const table = document.createElement('table');
  table.className = 'results-table';

  const caption = table.createCaption();
  caption.textContent =
    'Maharashtra NEET PG 2026 · Round 2 — review data';

  const head = table.createTHead().insertRow();

  for (const [heading] of columns) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = heading;
    head.append(th);
  }

  const body = table.createTBody();

  for (const row of rows.slice(start, start + pageSize)) {
    const tr = body.insertRow();

    for (const [, key] of columns) {
      const td = tr.insertCell();
      const value = row[key] ?? '';

      if (key === 'page' && /^[1-9]\d*$/.test(String(value))) {
        const link = document.createElement('a');
        link.href = `${pdfPath}#page=${value}`;
        link.textContent = `View page ${value}`;
        link.target = '_blank';
        link.rel = 'noopener';
        td.append(link);
      } else {
        td.textContent = value;
      }
    }
  }

  wrapper.append(table);

  if (rows.length > 25) {
    output.append(controls);
  }

  output.append(wrapper);
}

/* Search form */
form.addEventListener('submit', event => {
  event.preventDefault();

  if (!search) return;

  if (!input.value.trim()) {
    status.textContent = 'No search yet';
    message('Enter a search term.');
    return;
  }

  render(search(input.value));
});

form.addEventListener('reset', () => {
  matches = [];
  currentPage = 1;
  status.textContent = 'No search yet';
  message('Your results will appear here.');
});

/* Load public review data */
async function init() {
  button.disabled = true;
  help.textContent = 'Loading selection-list review data…';

  try {
    if (!window.CounselWiseSearch) {
      throw new Error('Search module unavailable');
    }

    const response = await fetch('review/counselwise_public.json');

    if (!response.ok) {
      throw new Error(`Data request failed: ${response.status}`);
    }

    const data = await response.json();

    if (!Array.isArray(data.rows)) {
      throw new Error('Invalid data structure');
    }

    search = window.CounselWiseSearch.createSearch(data.rows);
    button.disabled = false;

    help.textContent =
      'Search complete words, for example MEDICINE, GSMC MUMBAI or Choice Not Available. All entered words must match.';
  } catch (error) {
    console.error(error);

    help.textContent =
      'Could not load the search data. Check the file paths and run the project through a local web server.';

    status.textContent = 'Data unavailable';
  }
}

init();