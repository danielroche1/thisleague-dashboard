const archiveTabs=['Manager totals','Record book','Winnings'];
const aliases={'The Rook':'OP Fresno','Midwest':'GOONHAN','Asian Baddies Football Club':'ABFC','Asain Baddies Football Club':'ABFC'};
const franchise=n=>aliases[n]||n;
const history=[
[2018,'00pium','The Commissioner','—'],[2019,'00pium','The Commissioner','—'],[2020,'ABFC','00pium','Team Yunc'],[2021,'ABFC','The Commissioner','The Dill'],[2022,'The Dill','Hugo','—'],[2023,'REDOOM','Hugo','TheCheeseTour'],[2024,'The Commissioner','The Bae','The South Florida Hellcats'],[2025,'The Commissioner','ABFC','00pium']];
function archivePage(tab){
 const totals=new Map(),seasonRows=[],performances=[],runs=[],bonuses=new Map(),awards=[];
 for(const [year,schedule] of Object.entries(results)){
 const regular=schedule.filter(g=>g[0]<=14);
 const weeks=[...new Set(regular.map(g=>g[0]))].sort((a,b)=>a-b);
 const last=new Map();
 for(const week of weeks){
 const scores=regular.filter(g=>g[0]===week).flatMap(([,h,a,p,q])=>[[h,p],[a,q]]);
 const high=Math.max(...scores.map(s=>s[1]));
 if(year==='2026'){
 const winners=scores.filter(s=>s[1]===high);
 awards.push([week,winners.map(s=>s[0]).join(' / '),money(high),winners.length===1?'$30':'Tie · pending allocation']);
 if(winners.length===1){const name=winners[0][0];bonuses.set(name,(bonuses.get(name)||0)+30)}
 }
 for(const [name,p] of scores){
 const key=franchise(name);
 if(!totals.has(key))totals.set(key,{name:key,years:new Set(),aw:0,al:0,at:0,w:0,l:0,t:0,pf:0,pa:0,expected:0});
 const r=totals.get(key);r.years.add(year);
 const g=regular.find(g=>g[0]===week&&(g[1]===name||g[2]===name)),against=g[g[1]===name?4:3];
 r.pf+=p;r.pa+=against;
 const side=g[1]===name?'HOME':'AWAY',outcome=g[5]===side?'w':g[5]==='TIE'?'t':'l';r[outcome]++;
 const prev=last.get(name),length=prev?.outcome===outcome?prev.length+1:1;
 last.set(name,{outcome,length});runs.push([length,name,year+' · W'+(week-length+1)+'–'+week,outcome]);
 performances.push([p,name,year+' · W'+week]);
 for(const [opp,q] of scores)if(opp!==name){r[p>q?'aw':p<q?'al':'at']++;r.expected+=(p>q?1:p===q?.5:0)/(scores.length-1)}
 }
 }
 for(const [name,w,p] of seasons[year])seasonRows.push({name,year,w,l:weeks.length-w,p});
 }
 const rows=[...totals.values()].sort((a,b)=>b.w-a.w||b.pf-a.pf);
 if(tab==='Manager totals')return '<h2>Combined manager totals</h2><p>2025 and 2026 through Week 14 · Regular season. OP Fresno includes The Rook, GOONHAN includes Midwest, and ABFC includes both ESPN spellings.</p>'+table(['Seasons','Manager / team','W–L–T','Win %','Points for','Points against','All-play W–L–T','Expected wins','Win differential'],rows.map(r=>[r.years.size,r.name,[r.w,r.l,r.t].join('–'),(100*(r.w+r.t/2)/(r.w+r.l+r.t)).toFixed(1)+'%',money(r.pf),money(r.pa),[r.aw,r.al,r.at].join('–'),money(r.expected),winMargin(r.w,r.expected)]));
 const rivalry=results[2026].filter(g=>g[0]===13);
 const winners=rivalry.map(g=>g[g[5]==='HOME'?1:2]);
 if(tab==='Winnings')return '<h2>2026 winnings</h2><p><strong>$3,600 pot</strong> · $300 per team if split evenly. Awards below track earned prizes. The Commissioner’s $68.31 salary comes from league HYSA interest outside the pot. The Hellcats have a $300 season cap, with excess rolling into next year.</p>'+table(['Prize','Allocation'],[['Champion','$2,000'],['Runner-up','$660'],['Third','$300'],['Regular-season points leader','$100'],['Weekly high score','14 × $30 = $420'],['Week 13 rivalry winners','6 × $20 = $120']])+'<h3>Regular-season prizes · $640 awarded, $2,960 remaining</h3>'+table(['Team','Weekly prizes','Rivalry prize','Top scorer','HYSA salary','Total'],seasons[2026].map(([n])=>{const weekly=bonuses.get(n)||0,rival=winners.includes(n)?20:0;const top=n==="OP Fresno"?100:0,salary=n==="The Commissioner"?68.31:0;return [n,weekly,rival,top,salary,weekly+rival+top+salary]}).sort((a,b)=>b[5]-a[5]).map(([n,...values])=>[n,...values.map(v=>'$'+money(v))]))+'<details><summary>Weekly winners</summary>'+table(['Week','Team','Score','Award'],awards)+'</details><h3>Rivalry Week · Week 13</h3>'+table(['Winner','Opponent','Score','Prize'],rivalry.map(([w,h,a,p,q,r])=>r==='HOME'?[h,a,money(p)+' – '+money(q),'$20']:[a,h,money(q)+' – '+money(p),'$20']));
 function record(label,list,low=false){const value=(low?Math.min:Math.max)(...list.map(r=>r[0]));return [label,Array.from(new Set(list.filter(r=>r[0]===value).map(r=>r.slice(1).join(' · ')))).join('<br>'),Number.isInteger(value)?value:money(value)]}
 const records=[
 record('Most combined wins',rows.map(r=>[r.w,r.name])),
 record('Most wins in a season',seasonRows.map(r=>[r.w,r.name,r.year])),
 record('Most points in a season',seasonRows.map(r=>[r.p,r.name,r.year])),
 record('Highest weekly score',performances),
 record('Longest winning streak',runs.filter(r=>r[3]==='w').map(r=>r.slice(0,3))),
 record('Most losses in a season',seasonRows.map(r=>[r.l,r.name,r.year])),
 record('Lowest weekly score',performances,true),
 record('Longest losing streak',runs.filter(r=>r[3]==='l').map(r=>r.slice(0,3)))];
 return '<h2>League record book</h2><div class="feature"><small>Championship leaders · 2018–2025</small><h3>The Commissioner · ABFC · 00pium</h3>Two titles each across eight completed seasons.</div><h3>Championship history</h3>'+table(['Season','Champion','Runner-up','Third'],history.slice().reverse())+'<h3>Regular-season records</h3><p>ESPN coverage begins in 2025 and runs through 2026 Week 14. Streaks reset each season.</p>'+table(['Record','Holder','Mark'],records)+'<h3>Playoff appearances</h3><p>Two appearances in 2025–26 each for ABFC, OP Fresno (The Rook), Bully Ball and The Commissioner.</p><h3>Years of service · 2026</h3>'+table(['Years','Managers'],[[9,'Dan, Noah, Jaylen, Cota'],[7,'Scott'],[5,'Travis'],[4,'Vinny, Abram'],[3,'Tallon'],[2,'Luke'],[1,'Diego']]);
}
