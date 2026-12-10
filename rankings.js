function orderKey(text){
 const s=text.trim().replace(/[$,%]/g,'');
 if(/^\d+–\d+(–\d+)?$/.test(s)){const [wins,losses,ties=0]=s.split('–').map(Number);return [wins,-losses,ties]}
 if(/^[+-]?\d+(\.\d+)?$/.test(s))return [Number(s)];
 return [s]
}
function compareKeys(a,b){
 for(let i=0;i<Math.max(a.length,b.length);i++){
 const x=a[i]??0,y=b[i]??0;
 const diff=typeof x==='number'&&typeof y==='number'?x-y:String(x).localeCompare(String(y),undefined,{numeric:true});
 if(diff)return diff
 }return 0
}
document.addEventListener('click',event=>{
 const btn=event.target.closest('th button');if(!btn)return;
 const th=btn.parentElement,t=th.closest('table'),idx=th.cellIndex,body=t.tBodies[0];
 const rows=Array.from(body.rows);if(!rows.length)return;
 const key=row=>orderKey(row.cells[idx].dataset.value??row.cells[idx].textContent);
 const ascending=th.hasAttribute('aria-sort')?th.getAttribute('aria-sort')==='descending':typeof key(rows[0])[0]==='string'||['Rank','Place','Week'].includes(btn.textContent);
 t.querySelectorAll('th').forEach(h=>h.removeAttribute('aria-sort'));
 th.setAttribute('aria-sort',ascending?'ascending':'descending');
 rows.sort((a,b)=>compareKeys(key(a),key(b))*(ascending?1:-1));body.append(...rows)
});
function matchupPanel(year){
 const all=Object.entries(results).flatMap(([y,gs])=>gs.map(g=>[y,...g]));
 panel.innerHTML='<h2>Head-to-head</h2><label>Matchup history <select id="scope"><option value="all">All tracked seasons (2025–26)</option><option value="single">Selected season ('+year+')</option></select></label> <label>Team <select id="first"></select></label> <label>Opponent <select id="second"></select></label><div id="meetings"></div>';
 const scope=panel.querySelector('#scope'),first=panel.querySelector('#first'),second=panel.querySelector('#second'),out=panel.querySelector('#meetings');
 function pool(){return all.filter(r=>scope.value==='all'||r[0]===year)}
 function names(){return [...new Set(pool().flatMap(r=>r.slice(2,4).map(franchise)))].sort()}
 function fill(el,choices){const prev=el.value;el.replaceChildren(...choices.map(n=>new Option(n,n)));if(choices.includes(prev))el.value=prev}
 function show(){const list=pool().filter(r=>{const pair=r.slice(2,4).map(franchise);return pair.includes(first.value)&&pair.includes(second.value)});
 const wins=list.filter(([,w,h,a,p,q,result])=>result===(franchise(h)===first.value?'HOME':'AWAY')).length,ties=list.filter(r=>r[6]==='TIE').length;
 out.innerHTML='<p><b>'+first.value+' vs. '+second.value+'</b> · '+wins+'–'+(list.length-wins-ties)+'–'+ties+' in '+list.length+' completed meetings.</p>'+(list.length?table(['Season','Week','Stage','Home','Home score','Away','Away score','Margin'],list.map(([y,w,h,a,p,q])=>[y,w,w<=14?'Regular season':'Postseason',h,money(p),a,money(q),money(Math.abs(p-q))])):'');
 }
 function opponents(){fill(second,names().filter(n=>n!==first.value));show()}
 function refresh(){fill(first,names());opponents()}
 scope.onchange=refresh;first.onchange=opponents;second.onchange=show;refresh()
}
