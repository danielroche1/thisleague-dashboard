// Each row holds team, wins, points for, points against, moves and ESPN playoff percentage (2026).
const seasons={
2026:[["Asain Baddies Football Club", 11, 1906.68, 1702.62, 44], ["OP Fresno", 9, 1995.48, 1783.7, 20], ["Team Yunc", 9, 1854.0, 1750.48, 36], ["GOONHAN", 8, 1954.56, 1882.14, 36], ["Bully Ball", 8, 1930.9, 1880.94, 83], ["The Dill", 7, 1775.12, 1827.68, 26], ["The Commissioner", 7, 1761.6, 1720.28, 36], ["The South Florida Hellcats", 6, 1826.96, 1830.56, 33], ["United States Chair Force", 6, 1794.98, 1855.38, 25], ["TheCheeseTour", 5, 1655.72, 1778.16, 40], ["00pium", 4, 1638.1, 1858.0, 22], ["The Bae", 4, 1464.44, 1688.6, 42]],
2025:[
['The Commissioner',9,1806.28,1651.02,58],['Asian Baddies Football Club',9,1795.36,1840.24,32],['00pium',8,1737.18,1775.42,61],['The South Florida Hellcats',8,1829.2,1632.44,30],['The Rook',7,1927.78,1889,31],['Bully Ball',8,1707.96,1649.74,60],['The Redeem Team',8,1798.6,1771.1,36],['The Bae',5,1700.08,1706.08,40],['The Dill',7,1752.48,1827.68,25],['TheCheeseTour',4,1610.74,1855.02,42],['Team Yunc',4,1648.58,1828.12,33],['Midwest',7,1870.66,1759.04,59]]};
const tabs=['Standings','Scoring','Weekly results','All-play','Head-to-head','Postseason','Player leaderboard','League rules',...archiveTabs];
let active=tabs[0];
const money=n=>n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const winMargin=(wins,expected)=>{const value=Math.round((wins-expected)*100)/100;return (value>0?'+':'')+money(value)};
const card=(label,value,detail)=>'<div class="card">'+label+'<b>'+value+'</b>'+detail+'</div>';
const table=(heads,rows)=>'<div class="scroll"><table><thead><tr>'+heads.map(h=>'<th><button type="button">'+h+'</button></th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td'+(String(c).includes('class="bar"')?' data-value="'+r[2]+'"':'')+'>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
function render(){
const year=season.value,current=year==='2026',teams=seasons[year],games=14,byPoints=[...teams].sort((a,b)=>b[2]-a[2]);
period.textContent=current?'2026 regular season · Final standings · Round 1 complete':'2025 archive · Final placements';
cards.innerHTML=card(current?'Standings leader':'League champion',teams[0][0],teams[0][1]+'–'+(games-teams[0][1])+' regular season')+card('Points leader',byPoints[0][0],money(byPoints[0][2])+' PF')+card('League scoring average',money(teams.reduce((s,r)=>s+r[2],0)/(12*games)),'points per team per week');
document.querySelector('nav').replaceChildren(...tabs.map(t=>{let b=document.createElement('button');b.textContent=t;b.setAttribute('aria-pressed',t===active);b.onclick=()=>{active=t;render()};return b}));
const archive=archiveTabs.includes(active);
season.parentElement.hidden=archive;
cards.hidden=archive;
cards.style.display=archive?'none':'';
period.textContent=archive?(active==='Winnings'?'2026 prize ledger':'League archive'):period.textContent;
if(archive){panel.innerHTML=archivePage(active);return}
let body='';
if(active==='Standings')body='<h2>'+ (current?'Final regular-season standings':'Final standings')+'</h2>'+table(['Rank','Team','Regular-season W–L','PF','PA','Margin','Moves'],teams.map(([name,w,p,a,m,o],i)=>[i+1,name,w+'–'+(games-w),money(p),money(a),money(p-a),m]));
if(active==='Scoring')body='<h2>Scoring leaderboard</h2><p>Average points per game across '+games+' regular-season games. Bars scale to the season leader.</p>'+table(['Rank','Team','PF/game','Relative scoring','PA/game'],byPoints.map(([n,w,p,a],i)=>[i+1,n,money(p/games),'<span class="bar" style="width:'+Math.round(p/byPoints[0][2]*100)+'px"></span>',money(a/games)]));
if(active==='Postseason')body=current?'<h2>Week 15 · First round</h2><p>ABFC earned the first-round bye.</p>'+table(['Winner','Opponent','Score'],results[2026].filter(g=>g[0]===15).slice(0,3).map(([,h,a,p,q,r])=>[r==='HOME'?h:a,r==='HOME'?a:h,money(Math.max(p,q))+' – '+money(Math.min(p,q))]))+'<h3>Consolation</h3><p>United States Chair Force beat The Bae 130.48–91.60. TheCheeseTour beat 00pium 114.24–107.38. The South Florida Hellcats had a bye.</p>':'<h2>2025 podium</h2>'+table(['Place','Team'],teams.slice(0,3).map((t,i)=>[i+1,t[0]]));
if(active==='League rules')body='<h2>2026 league settings</h2><p><b>Format</b> · 12 teams, head-to-head full PPR. Fourteen regular-season games. Seven playoff teams. Total points for breaks seeding ties. No reseeding.</p><p><b>Lineups</b> · 1 QB, 2 RB, 2 WR, 1 TE, 2 FLEX, 1 D/ST and 1 K. Six bench spots and one IR slot.</p><p><b>Offense</b> · 1 point per reception, 0.1 per rushing or receiving yard, 0.04 per passing yard. Passing TD +4, rushing or receiving TD +6. A rushing or receiving TD of 40+ yards adds 1. Interception thrown or fumble lost −2. Two-point conversion +2.</p><p><b>Kicking</b> · Made field goals earn 0.1 per yard. Made PAT +1. Missed PAT or field goal −1.</p><p><b>D/ST</b> · Sack +1, interception or recovery +2, safety or blocked kick +2, return TD +6. Points and yards allowed also affect the total.</p><p><b>League operations</b> · Snake draft, 45 seconds per pick. $100 acquisition budget with $0 minimum bids. One-day waivers. Nine votes to veto a trade.</p>';
panel.innerHTML=body;
if(active==='Player leaderboard'){playerBoard(current);return}
const gamesList=results[year];
const scoreRows=list=>list.map(([w,h,a,p,q])=>[w,h,money(p),a,money(q),money(Math.abs(p-q))]);
if(active==='Weekly results'){
 const weeks=[...new Set(gamesList.map(g=>g[0]))].sort((a,b)=>b-a);
 panel.innerHTML='<h2>Weekly results</h2><label>Matchup week <select id="wk">'+weeks.map(w=>'<option>'+w+'</option>').join('')+'</select></label><div id="board"></div>';
 const wk=panel.querySelector('#wk'),board=panel.querySelector('#board');
 function show(){const list=gamesList.filter(g=>g[0]===Number(wk.value)),scores=list.flatMap(g=>[[g[1],g[3]],[g[2],g[4]]]),high=Math.max(...scores.map(r=>r[1])),close=Math.min(...list.map(g=>Math.round(Math.abs(g[3]-g[4])*100)));
 board.innerHTML='<p><b>Top score in completed matchups</b> · '+scores.filter(r=>r[1]===high).map(r=>r[0]).join(', ')+' ('+money(high)+')<br><b>Closest margin</b> · '+money(close/100)+'</p>'+table(['Week','Home','Score','Away','Score','Margin'],scoreRows(list));}
 wk.onchange=show;show()
}
if(active==='All-play'){
 const records=new Map(teams.map(t=>[t[0],[0,0,0]]));
 for(let week=1;week<=games;week++){
  const scores=gamesList.filter(g=>g[0]===week).flatMap(g=>[[g[1],g[3]],[g[2],g[4]]]);
  for(const [name,p] of scores) for(const [opp,q] of scores) if(name!==opp)records.get(name)[p>q?0:p<q?1:2]++;
 }
 const sorted=[...records].sort((a,b)=>(b[1][0]+b[1][2]/2)-(a[1][0]+a[1][2]/2));
 panel.innerHTML='<h2>All-play standings</h2><p>Expected wins = (all-play wins + half of ties) ÷ 11. A positive differential means the team won more games than its weekly scoring would suggest.</p>'+table(['Rank','Team','All-play W–L–T','Expected wins','Actual wins','Win differential'],sorted.map(([name,record],index)=>{
  const expected=(record[0]+record[2]/2)/11;
  const actual=teams.find(t=>t[0]===name)[1];
  return [index+1,name,record.join('–'),money(expected),actual,winMargin(actual,expected)]
 }))
}
if(active==='Head-to-head')matchupPanel(year);
}
season.onchange=render;render();
