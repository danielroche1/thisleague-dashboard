function playoffRace(){
 const teams=seasons[2026],names=teams.map(t=>t[0]),fixtures=remainingGames.map(([w,h,a])=>[w,names.indexOf(h),names.indexOf(a)]);
 const picks=fixtures.map(()=>-1);
 panel.innerHTML='<h2>Playoff race · 2026</h2><p>Through Week 13 · Seven playoff spots · No. 1 earns the bye.</p><div id="raceOdds"></div><h3>Find a path to a seed</h3><label>Team <select id="raceTeam"></select></label> <label>Target <select id="targetSeed"></select></label><div id="paths"></div><h3>Pick remaining winners</h3><p>Leave a game open to include both outcomes.</p><div class="racePicks"></div><p><button id="clearPicks">Reset picks</button></p><details><summary>How the calculator works</summary><p>Each undecided game gives either team a 50% chance. The calculator counts every combination of wins and losses, excluding tied games. For seeding percentages it holds the current points-for order fixed. Actual scoring can change that tiebreak. Record-based clinches and eliminations account for either tiebreak outcome. These percentages describe scenarios, not ESPN forecasts.</p></details>';
 const team=panel.querySelector('#raceTeam'),target=panel.querySelector('#targetSeed');
 names.forEach((n,i)=>team.add(new Option(n,i)));team.value=names.indexOf('The Commissioner');
 for(let i=1;i<=7;i++)target.add(new Option('Seed '+i,i));target.value=7;
 const grid=panel.querySelector('.racePicks');
 fixtures.forEach(([week,h,a],i)=>{const label=document.createElement('label');label.textContent='W'+week+' · '+names[h]+' vs '+names[a]+' ';const select=document.createElement('select');for(const [val,str] of [[-1,'Open'],[h,names[h]],[a,names[a]]])select.add(new Option(str,val));select.onchange=()=>{picks[i]=Number(select.value);refresh()};label.append(select);grid.append(label)});
 function refresh(){
 const who=Number(team.value),seed=Number(target.value),wins=teams.map(t=>t[1]),counts=names.map(()=>Array(12).fill(0)),safe=names.map(()=>0),possible=names.map(()=>0),own=new Map(),hits=fixtures.map(()=>0),choice=[],sample=[];
 let total=0,hit=0;
 function visit(i){
 if(i<fixtures.length){const [,h,a]=fixtures[i];for(const n of picks[i]<0?[h,a]:[picks[i]]){choice[i]=n;wins[n]++;visit(i+1);wins[n]--}return}
 total++;const order=names.map((_,i)=>i).sort((a,b)=>wins[b]-wins[a]||teams[b][2]-teams[a][2]);
 order.forEach((n,j)=>{counts[n][j]++;if(wins.filter(w=>w>=wins[n]).length<=7)safe[n]++;if(wins.filter(w=>w>wins[n]).length<7)possible[n]++});
 const key=fixtures.flatMap(([w,h,a],j)=>h===who||a===who?[('W'+w+' '+(choice[j]===who?'win':'loss'))]:[]).join(' · ');
 const o=own.get(key)||[0,0,0];o[0]++;if(order.indexOf(who)<7)o[1]++;if(wins.filter(w=>w>=wins[who]).length<=7)o[2]++;own.set(key,o);
 if(order[seed-1]===who){hit++;choice.forEach((n,j)=>{if(n===fixtures[j][1])hits[j]++});if(!sample.length)sample.push(...choice)}
 }visit(0);
 const pct=(n,d)=>n===0?'0%':n===d?'100%':(100*n/d).toFixed(2)+'%';
 const status=i=>safe[i]===total?'Clinched on record':possible[i]===0?'Eliminated on record':'In contention';
 panel.querySelector('#raceOdds').innerHTML='<p><b>'+total.toLocaleString()+' possible finishes</b> under your picks. Percentages use today’s points-for order.</p>'+table(['Team','Status under picks','Playoffs',...Array.from({length:7},(_,i)=>'#'+(i+1)),'Miss'],names.map((n,i)=>{const inside=counts[i].slice(0,7).reduce((a,b)=>a+b,0);return [n,status(i),pct(inside,total),...counts[i].slice(0,7).map(c=>pct(c,total)),pct(total-inside,total)]}));
 const required=fixtures.flatMap(([w,h,a],j)=>picks[j]<0&&(hits[j]===0||hits[j]===hit)?['W'+w+' · '+names[hits[j]===hit?h:a]+' beats '+names[hits[j]===hit?a:h]]:[]);
 panel.querySelector('#paths').innerHTML='<p><b>'+names[who]+' earns seed '+seed+' in '+hit.toLocaleString()+' of '+total.toLocaleString()+' finishes ('+pct(hit,total)+').</b></p>'+(hit?'<p>'+(required.length?'Every successful path requires these results among the open games: '+required.join('; ')+'.':'No individual open game has a required winner for this seed.')+'</p><details><summary>One complete path to seed '+seed+'</summary><ul>'+fixtures.map(([w,h,a],j)=>'<li>Week '+w+' · '+names[sample[j]]+' beats '+names[sample[j]===h?a:h]+'</li>').join('')+'</ul></details>':'<p>This seed is out of reach under the selected picks and current points-for order.</p>')+'<h3>What '+names[who]+' needs to qualify</h3>'+table(['Remaining results','Playoff chance','Clinching scenario'],[...own].map(([key,[d,n,s]])=>[key,pct(n,d),s===d?'In regardless of other scores':n===d?'In if current points order holds':n===0?'Out at current points order':'Needs help from other results']));
 }
 team.onchange=target.onchange=refresh;panel.querySelector('#clearPicks').onclick=()=>{picks.fill(-1);grid.querySelectorAll('select').forEach(el=>el.value=-1);refresh()};refresh()
}
