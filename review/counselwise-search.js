/* CounselWise: exact-token, case-insensitive search. Does not modify source rows. */
(function(root){
  'use strict';
  const fields=['SrNo','SML','FormNo','Name','Cat.','Code','Subject','College','Quota','allotment_text','following_text'];
  const tokens=s=>String(s??'').normalize('NFKC').toLocaleLowerCase('en-US').match(/[\p{L}\p{N}]+/gu)||[];
  function createSearch(rows){
    if(!Array.isArray(rows)) throw new TypeError('Expected an array of PDF rows');
    const index=rows.map(row=>({row,words:new Set(fields.flatMap(f=>tokens(row[f])))}));
    return function search(query){const terms=[...new Set(tokens(query))];return terms.length?index.filter(x=>terms.every(t=>x.words.has(t))).map(x=>x.row):[];};
  }
  const api={createSearch};if(typeof module==='object'&&module.exports)module.exports=api;else root.CounselWiseSearch=api;
})(typeof globalThis==='object'?globalThis:this);
