/* CounselWise review integration.
   Source values are rendered as text, not HTML.
*/
'use strict';

/* Page elements */
const form = document.querySelector('.search-form');
const input = document.querySelector('#search');
const button = form.querySelector('.primary-button');
const help = document.querySelector('#search-help');
const status = document.querySelector('.results-status');
const output = document.querySelector('#results-output');

/* Search label and placeholder */
document.querySelector('label[for="search"]').textContent =
  'Form number, college, subject, rank, quota or allotment status';

input.placeholder = 'e.g. Form Number, Medicine or GSMC Mumbai';

/* Search and pagination state */
let search;
let matches = [];
let currentPage = 1;
let pageSize = 25;

/* Results table columns */
const columns = [
  ['SrNo', 'SrNo'],
  ['SML', 'SML'],
  ['Form No', 'FormNo'],
  ['Cat.', 'Cat.'],
  ['Code', 'Code'],
  ['Subject', 'Subject'],
  ['College', 'College'],
  ['Quota', 'Quota'],
  ['Allotment status', 'allotment_text'],
  ['PDF page', 'page']
];

/* Official Maharashtra CET Cell Round 2 selection-list PDF */
const pdfPath =
  'https://medical2026.mahacet.org/NEET-PGM-2026/instructions-downloadFile/PGM-SelList_R2.pdf';

/* Display a message in the results area */
function message(text) {
  output.replaceChildren();

  const p = document.createElement('p');
  p.textContent = text;

  output.append(p);
}

/* Display a dash for blank values without changing the source data */
function displayValue(value) {
  if (value == null || String(value).trim() === '') {
    return '—';
  }

  return String(value);
}

/* Render search results */
function render(rows, resetPage = true) {
  matches = rows;

  if (resetPage) {
    currentPage = 1;
  }

  const pages = Math.max(
    1,
    Math.ceil(rows.length / pageSize)
  );

  currentPage = Math.min(
    Math.max(1, currentPage),
    pages
  );

  const start = (currentPage - 1) * pageSize;
  const end = Math.min(start + pageSize, rows.length);

  output.replaceChildren();

  status.textContent =
    `${rows.length} matching ${rows.length === 1 ? 'row' : 'rows'}`;

  /* No matching results */
  if (!rows.length) {
    message(
      'No matching rows found. Try another complete word or form number.'
    );
    return;
  }

  /* Pagination controls */
  const controls = document.createElement('nav');

  controls.className = 'cw-pagination';
  controls.setAttribute(
    'aria-label',
    'Search results pages'
  );

  /* Showing X–Y of total */
  const info = document.createElement('span');

  info.textContent =
    `Showing ${start + 1}–${end} of ${rows.length}`;

  /* Rows per page */
  const label = document.createElement('label');
  label.textContent = 'Rows per page ';

  const select = document.createElement('select');

  for (const n of [25, 50, 100]) {
    select.add(
      new Option(String(n), String(n))
    );
  }

  select.value = String(pageSize);

  select.addEventListener('change', () => {
    pageSize = Number(select.value);
    render(matches);
  });

  label.append(select);

  /* Previous button */
  const prev = document.createElement('button');

  prev.type = 'button';
  prev.className = 'cw-prev';
  prev.textContent = 'Previous';
  prev.disabled = currentPage === 1;

  /* Next button */
  const next = document.createElement('button');

  next.type = 'button';
  next.className = 'cw-next';
  next.textContent = 'Next';
  next.disabled = currentPage === pages;

  /* Current page information */
  const page = document.createElement('span');

  page.textContent =
    `Page ${currentPage} of ${pages}`;

  /* Move between result pages */
  function move(delta) {
    currentPage += delta;

    render(matches, false);

    output.scrollIntoView({
      block: 'start'
    });

    const preferred = output.querySelector(
      delta > 0 ? '.cw-next' : '.cw-prev'
    );

    const fallback = output.querySelector(
      delta > 0 ? '.cw-prev' : '.cw-next'
    );

    const focusTarget =
      preferred && !preferred.disabled
        ? preferred
        : fallback;

    focusTarget?.focus({
      preventScroll: true
    });
  }

  prev.addEventListener('click', () => {
    move(-1);
  });

  next.addEventListener('click', () => {
    move(1);
  });

  /* Assemble pagination */
  controls.append(info);

  if (rows.length > 25) {
    controls.append(label);
  }

  if (pages > 1) {
    controls.append(prev, page, next);
  }

  /* Scrollable results table wrapper */
  const wrapper = document.createElement('div');

  wrapper.className = 'cw-table-scroll';
  wrapper.tabIndex = 0;

  wrapper.setAttribute('role', 'region');

  wrapper.setAttribute(
    'aria-label',
    'Selection results table'
  );

  /* Create table */
  const table = document.createElement('table');

  table.className = 'results-table';

  /* Table caption */
  const caption = table.createCaption();

  caption.textContent =
    'Maharashtra NEET PG 2026 · Round 2 — review data';

  /* Table headings */
  const head = table.createTHead().insertRow();

  for (const [heading] of columns) {
    const th = document.createElement('th');

    th.scope = 'col';
    th.textContent = heading;

    head.append(th);
  }

  /* Table body */
  const body = table.createTBody();

  for (const row of rows.slice(start, end)) {
    const tr = body.insertRow();

    for (const [, key] of columns) {
      const td = tr.insertCell();
      const value = row[key];

      /* Link valid PDF page numbers */
      if (
        key === 'page' &&
        /^[1-9]\d*$/.test(String(value ?? ''))
      ) {
        const link = document.createElement('a');

        link.href = `${pdfPath}#page=${value}`;
        link.textContent = `View page ${value}`;

        link.target = '_blank';
        link.rel = 'noopener';

        td.append(link);
      } else {
        /* Preserve actual values; display blanks as dashes */
        td.textContent = displayValue(value);
      }
    }
  }

  wrapper.append(table);

  /* Display pagination above the table */
  if (rows.length > 25) {
    output.append(controls);
  }

  output.append(wrapper);
}

/* Search form submission */
form.addEventListener('submit', event => {
  event.preventDefault();

  if (!search) {
    return;
  }

  const query = input.value.trim();

  if (!query) {
    status.textContent = 'No search yet';
    message('Enter a search term.');
    return;
  }

  render(search(query));

  status.tabIndex = -1;
  status.focus({ preventScroll: true });

  status.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth',
    block: 'start'
  });
});

/* Reset search */
form.addEventListener('reset', () => {
  matches = [];
  currentPage = 1;

  status.textContent = 'No search yet';

  message('Your results will appear here.');
});

/* Load public counselling review data */
async function init() {
  button.disabled = true;

  help.textContent =
    'Loading selection-list review data…';

  try {
    /* Check search module */
    if (!window.CounselWiseSearch) {
      throw new Error(
        'Search module unavailable'
      );
    }

    /* Fetch public JSON */
    const response = await fetch(
      'review/counselwise_public.json'
    );

    if (!response.ok) {
      throw new Error(
        `Data request failed: ${response.status}`
      );
    }

    const data = await response.json();

    /* Validate JSON structure */
    if (!Array.isArray(data.rows)) {
      throw new Error(
        'Invalid data structure'
      );
    }

    /* Initialize search */
    search =
      window.CounselWiseSearch.createSearch(
        data.rows
      );

    button.disabled = false;

    help.textContent =
      'Search using a complete form number or complete words, for example MEDICINE, GSMC MUMBAI or Choice Not Available. All entered words must match. A dash (—) means the review data has no value for that field.';
  } catch (error) {
    console.error(error);

    help.textContent =
      'Could not load the search data. Please refresh the page or try again later.';

    status.textContent = 'Data unavailable';
  }
}

/* Start CounselWise */
init();