/* CounselWise review integration. Source values are rendered as text, not HTML. */
'use strict';
const form = document.querySelector('.search-form');
const input = document.querySelector('#search');
const button = form.querySelector('.primary-button');
const help = document.querySelector('#search-help');
const status = document.querySelector('.results-status');
const output = document.querySelector('#results-output');
document.querySelector('label[for="search"]').textContent = 'form number, college, subject or quota';
input.placeholder = 'e.g. form number or GMC Nagpur';
let search;
let matches = [], currentPage = 1, pageSize = 25;
const columns = [['SrNo','SrNo'],['SML','SML'],['FormNo','FormNo'],['Cat.','Cat.'],['Code','Code'],['Subject','Subject'],['College','College'],['Quota','Quota'],['Allotment text','allotment_text'],['Following text','following_text'],['PDF page','page']];
function message(text) { output.replaceChildren(); const p=document.createElement('p'); p.textContent=text; output.append(p); }
function render(rows, resetPage = true) {
  matches = rows;
  if (resetPage) currentPage = 1;
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  currentPage = Math.min(Math.max(1, currentPage), pages);
  const start = (currentPage - 1) * pageSize;
  output.replaceChildren();
  status.textContent = `${rows.length} matching ${rows.length === 1 ? "row" : "rows"}`;
  if (!rows.length) return message('No matching rows found. Try another complete word.');
  const controls = document.createElement('nav');
  controls.className = 'cw-pagination';
  controls.setAttribute('aria-label', 'Search results pages');
  const info = document.createElement('span');
  info.textContent = `Showing ${start + 1}–${Math.min(start + pageSize, rows.length)} of ${rows.length}`;
  const label = document.createElement('label'); label.textContent = 'Rows per page ';
  const select = document.createElement('select');
  for (const n of [25,50,100]) { const option = new Option(String(n), String(n)); select.add(option); }
  select.value = String(pageSize);
  select.addEventListener('change', () => { pageSize = Number(select.value); render(matches); });
  label.append(select);
  const prev = document.createElement('button'); prev.type = 'button'; prev.textContent = 'Previous'; prev.disabled = currentPage === 1;
  const next = document.createElement('button'); next.type = 'button'; next.textContent = 'Next'; next.disabled = currentPage === pages;
  const page = document.createElement('span'); page.textContent = `Page ${currentPage} of ${pages}`;
  function move(delta) { currentPage += delta; render(matches, false); output.scrollIntoView({block:'start'}); output.querySelector(delta > 0 ? '.cw-next' : '.cw-prev').focus({preventScroll:true}); }
  prev.className='cw-prev'; next.className='cw-next';
  prev.addEventListener('click', () => move(-1)); next.addEventListener('click', () => move(1));
  controls.append(info);
  if (rows.length > 25) controls.append(label);
  if (pages > 1) controls.append(prev,page,next);
  const wrapper=document.createElement('div'); wrapper.className='cw-table-scroll';
  wrapper.tabIndex=0; wrapper.setAttribute('role','region'); wrapper.setAttribute('aria-label','Selection results table');
  const table=document.createElement('table'); table.className='results-table';
  const caption=table.createCaption(); caption.textContent='Maharashtra NEET PG 2026 · Round 2 — review data';
  const visibleColumns = columns.filter(([,key]) => key !== 'allotment_text' || rows.some(row => String(row[key] ?? '').trim() !== ''));
  const head=table.createTHead().insertRow();
  for (const [label] of visibleColumns) { const th=document.createElement('th'); th.scope='col'; th.textContent=label; head.append(th); }
  const body=table.createTBody();
  for (const row of rows.slice(start,start+pageSize)) { const tr=body.insertRow(); for (const [,key] of visibleColumns) { const td=tr.insertCell(); td.textContent=row[key] ?? ''; } }
  wrapper.append(table);
  if (rows.length > 25) output.append(controls);
  output.append(wrapper);
}
form.addEventListener('submit',event=>{event.preventDefault(); if(!search)return; if(!input.value.trim()){status.textContent='No search yet';message('Enter a search term.');return;} render(search(input.value));});
form.addEventListener('reset',()=>{matches=[];currentPage=1;status.textContent='No search yet';message('Your results will appear here.');});
async function init(){
  button.disabled=true; help.textContent='Loading selection-list review data…';
  try { if(!window.CounselWiseSearch)throw Error('Search module unavailable'); const response=await fetch('review/counselwise_uniform_review.json'); if(!response.ok)throw Error(`Data request failed: ${response.status}`); const data=await response.json(); if(!Array.isArray(data.rows))throw Error('Invalid data structure'); search=window.CounselWiseSearch.createSearch(data.rows); button.disabled=false; help.textContent='Search complete words, for example a student name, form number or GMC Nagpur. All entered words must match.'; }
  catch(error){console.error(error);help.textContent='Could not load the search data. Check the file paths and run the project through a local web server.';status.textContent='Data unavailable';}
}
init();

/* CounselWise: Link results to original PDF pages */
(() => {
    const output = document.getElementById("results-output");
    if (!output) return;

    const pdfPath = "PGM-SelList_R2.pdf";

    function linkPdfPages() {
        output.querySelectorAll("table").forEach(table => {
            const headers = Array.from(
                table.querySelectorAll("thead th")
            );

            const pageColumn = headers.findIndex(
                th => th.textContent.trim().toLowerCase() === "pdf page"
            );

            if (pageColumn === -1) return;

            table.querySelectorAll("tbody tr").forEach(row => {
                const cell = row.cells[pageColumn];

                if (!cell || cell.querySelector("a")) return;

                const page = cell.textContent.trim();

                if (!/^[1-9]\d*$/.test(page)) return;

                const link = document.createElement("a");

                link.href = `${pdfPath}#page=${page}`;
                link.textContent = `View page ${page}`;
                link.target = "_blank";
                link.rel = "noopener";

                cell.replaceChildren(link);
            });
        });
    }

    const observer = new MutationObserver(linkPdfPages);

    observer.observe(output, {
        childList: true,
        subtree: true
    });

    linkPdfPages();
})();