/* eslint-disable */
// Figuras interativas dos conceitos (SVG + JavaScript puro).
// Cada W.nome = function(el){...} desenha a figura dentro do elemento el.
/* ===== Conceitos: ferramentas comuns ===== */
const NS='http://www.w3.org/2000/svg';
function S(tag,at,par){const e=document.createElementNS(NS,tag);for(const k in (at||{}))e.setAttribute(k,at[k]);if(par)par.appendChild(e);return e}
function X(tag,cls,html,par){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;if(par)par.appendChild(e);return e}
const fm=(x,d=2)=>{if(!isFinite(x))return '–';return Number(x.toFixed(d)).toString().replace('.',',')};
const sum=a=>a.reduce((s,v)=>s+v,0);
const mean=a=>a.length?sum(a)/a.length:NaN;
const srt=a=>a.slice().sort((p,q)=>p-q);
function median(a){const s=srt(a),n=s.length;if(!n)return NaN;return n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2}
function q2(a,p){const s=srt(a),n=s.length;if(!n)return NaN;if(p<=0)return s[0];if(p>=1)return s[n-1];const np=n*p;return Math.abs(np-Math.round(np))<1e-9?(s[Math.round(np)-1]+s[Math.round(np)])/2:s[Math.ceil(np)-1]}
function q7(a,p){const s=srt(a),n=s.length;if(!n)return NaN;const h=(n-1)*p,lo=Math.floor(h);return lo+1>=n?s[n-1]:s[lo]+(h-lo)*(s[lo+1]-s[lo])}
const vari=a=>{const m=mean(a);return a.length>1?sum(a.map(v=>(v-m)**2))/(a.length-1):NaN};
const sdev=a=>Math.sqrt(vari(a));
function corr(x,y){const mx=mean(x),my=mean(y);let sxy=0,sxx=0,syy=0;for(let i=0;i<x.length;i++){sxy+=(x[i]-mx)*(y[i]-my);sxx+=(x[i]-mx)**2;syy+=(y[i]-my)**2}return sxy/Math.sqrt(sxx*syy)}
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function normals(n,seed){const r=rng(seed),o=[];while(o.length<n){const u=r()||1e-9,v=r();const m=Math.sqrt(-2*Math.log(u));o.push(m*Math.cos(2*Math.PI*v));if(o.length<n)o.push(m*Math.sin(2*Math.PI*v))}return o}
function erf(x){const t=1/(1+0.3275911*Math.abs(x)),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x);return x>=0?y:-y}
const PESOS=normals(60,7).map(z=>Math.round((3200+450*z)/10)*10); // pesos simulados (g)
function mk(el,title){el.innerHTML='';const b=X('div','vh','🎮 '+title,el);const c=X('div','vctl','',el);const s=X('div','vsvg','',el);const r=X('div','vro','',el);return{c,s,r}}
function btn(par,txt,fn){const b=X('button','vb',txt,par);b.onclick=fn;return b}
function sl(par,label,min,max,val,step,fn){const w=X('label','vsl',label+' ',par);const i=X('input','',null,w);i.type='range';i.min=min;i.max=max;i.step=step;i.value=val;const o=X('b','',String(val).replace('.',','),w);i.oninput=()=>{o.textContent=String(i.value).replace('.',',');fn(+i.value)};return i}
function nums(t){return (t.match(/-?\d+(?:[.,]\d+)?/g)||[]).map(s=>+s.replace(',','.'))}
function mkSvg(par,h){const s=S('svg',{viewBox:'0 0 640 '+h,width:'100%',style:'display:block;touch-action:none'});par.appendChild(s);return s}
function axis(svg,x0,x1,y,min,max,step,px){ // eixo horizontal com marcas
  S('line',{x1:x0,x2:x1,y1:y,y2:y,stroke:'#6b7389'},svg);
  for(let v=min;v<=max+1e-9;v+=step){const x=px(v);S('line',{x1:x,x2:x,y1:y,y2:y+5,stroke:'#6b7389'},svg);const t=S('text',{x:x,y:y+18,'text-anchor':'middle'},svg);t.textContent=fm(v,step<1?1:0)}
}

/* ===== Motor 1: pontos arrastáveis numa reta numérica ===== */
function DotEngine(el,o){
  const {c,s,r}=mk(el,o.title||'Arraste os pontos');
  let pts=o.pts.slice();const MAX=o.max||20,W=640,L=30,R=610,base=o.box?150:135,H=o.box?190:175;
  const svg=mkSvg(s,H);const px=v=>L+(R-L)*v/MAX,iv=x=>Math.max(0,Math.min(MAX,Math.round((x-L)*MAX/(R-L))));
  let drag=-1;
  function render(){
    svg.innerHTML='';axis(svg,L,R,base,0,MAX,MAX>30?5:(MAX>12?2:1),px);
    const cnt={},idx=pts.map((v,i)=>({v,i})).sort((a,b)=>a.v-b.v||a.i-b.i);
    const m=mean(pts),md=median(pts),L2=o.layers;
    if(L2.includes('dev'))pts.forEach((v,i)=>{S('line',{x1:px(v),x2:px(m),y1:base-14,y2:base-14,stroke:v>=m?'#ff9f43':'#4aa3ff','stroke-width':1.5,'stroke-dasharray':'3 3',opacity:.8},svg)});
    if(L2.includes('range')&&pts.length){const a=Math.min(...pts),b=Math.max(...pts);S('rect',{x:px(a),y:base-70,width:Math.max(px(b)-px(a),1),height:6,rx:3,fill:'#ffd166',opacity:.9},svg);S('line',{x1:px(a),x2:px(a),y1:base-76,y2:base,stroke:'#ffd166','stroke-dasharray':'3 3'},svg);S('line',{x1:px(b),x2:px(b),y1:base-76,y2:base,stroke:'#ffd166','stroke-dasharray':'3 3'},svg);const t=S('text',{x:(px(a)+px(b))/2,y:base-80,'text-anchor':'middle',fill:'#ffd166'},svg);t.textContent='amplitude = '+fm(b-a)}
    if(L2.includes('median')){S('line',{x1:px(md),x2:px(md),y1:base-110,y2:base+2,stroke:'#4aa3ff','stroke-width':2,'stroke-dasharray':'5 3'},svg);const t=S('text',{x:px(md),y:base-114,'text-anchor':'middle',fill:'#4aa3ff'},svg);t.textContent='mediana'}
    idx.forEach(({v,i})=>{cnt[v]=(cnt[v]||0)+1;const cy=base-10-(cnt[v]-1)*15;const ci=S('circle',{cx:px(v),cy:cy,r:7,fill:i===drag?'#ffd166':'#7ee07e',stroke:'#0b0d13','stroke-width':1.5,style:'cursor:grab'},svg);ci.addEventListener('pointerdown',e=>{drag=i;svg.setPointerCapture(e.pointerId);e.preventDefault();render()})});
    if(L2.includes('mean')){const x=px(m);S('polygon',{points:`${x},${base+3} ${x-9},${base+22} ${x+9},${base+22}`,fill:'#ff6b6b'},svg);const t=S('text',{x:x,y:base+38,'text-anchor':'middle',fill:'#ff6b6b'},svg);t.textContent='média';S('line',{x1:x,x2:x,y1:base-100,y2:base,stroke:'#ff6b6b','stroke-width':2},svg)}
    if(L2.includes('box')&&pts.length>1){
      const q1=q2(pts,.25),q3=q2(pts,.75),di=q3-q1,lo=q1-1.5*di,hi=q3+1.5*di,inn=pts.filter(v=>v>=lo&&v<=hi),wl=Math.min(...inn),wh=Math.max(...inn),y=40,h=34;
      S('rect',{x:px(lo),y:y-4,width:Math.max(px(hi)-px(lo),1),height:h+8,fill:'none',stroke:'#6b7389','stroke-dasharray':'2 4'},svg);
      S('line',{x1:px(wl),x2:px(q1),y1:y+h/2,y2:y+h/2,stroke:'#cfd5e3','stroke-width':2},svg);S('line',{x1:px(q3),x2:px(wh),y1:y+h/2,y2:y+h/2,stroke:'#cfd5e3','stroke-width':2},svg);
      S('line',{x1:px(wl),x2:px(wl),y1:y+8,y2:y+h-8,stroke:'#cfd5e3','stroke-width':2},svg);S('line',{x1:px(wh),x2:px(wh),y1:y+8,y2:y+h-8,stroke:'#cfd5e3','stroke-width':2},svg);
      S('rect',{x:px(q1),y:y,width:Math.max(px(q3)-px(q1),1),height:h,fill:'#4aa3ff55',stroke:'#4aa3ff','stroke-width':2},svg);
      S('line',{x1:px(q2(pts,.5)),x2:px(q2(pts,.5)),y1:y,y2:y+h,stroke:'#ffd166','stroke-width':3},svg);
      pts.filter(v=>v<lo||v>hi).forEach(v=>S('circle',{cx:px(v),cy:y+h/2,r:5,fill:'none',stroke:'#ff6b6b','stroke-width':2},svg));
      const t=S('text',{x:L,y:18,fill:'#9aa1b4'},svg);t.textContent='tracejado = limites Q1−1,5·DI e Q3+1,5·DI';
    }
    r.innerHTML=o.read(pts);
  }
  svg.addEventListener('pointermove',e=>{if(drag<0)return;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(svg.getScreenCTM().inverse());pts[drag]=iv(q.x);render()});
  const end=()=>{if(drag>=0){drag=-1;render()}};svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);
  btn(c,'+ valor',()=>{pts.push(Math.round(mean(pts))||Math.round(MAX/2));render()});
  btn(c,'− valor',()=>{if(pts.length>2){pts.pop();render()}});
  if(o.outlier)btn(c,'⚠ Adicionar um valor extremo',()=>{pts.push(MAX);render()});
  btn(c,'↺ Reiniciar',()=>{pts=o.pts.slice();render()});
  X('span','vhint','Arraste os pontos verdes para os lados.',c);
  render();
}
/* ===== Motor 2: histograma ===== */
function bins(data,edges){const c=edges.slice(1).map(()=>0);data.forEach(v=>{for(let k=0;k<c.length;k++){if(v>=edges[k]&&(v<edges[k+1]||(k===c.length-1&&v<=edges[k+1]))){c[k]++;break}}});return c}
function evenEdges(a,b,k){const o=[];for(let i=0;i<=k;i++)o.push(a+(b-a)*i/k);return o}
function drawHist(svg,edges,cnt,n,mode,opt){
  opt=opt||{};const W=640,L=48,R=620,T=14,B=190,lo=edges[0],hi=edges[edges.length-1],px=v=>L+(R-L)*(v-lo)/(hi-lo);
  const hs=cnt.map((c,i)=>mode==='dens'?c/(n*(edges[i+1]-edges[i])):c),mx=(mode==='dens'?Math.max(...hs)*1.15:Math.ceil(Math.max(...hs)*1.1/4)*4)||1,py=v=>B-(B-T)*v/mx;
  svg.innerHTML='';
  for(let i=0;i<=4;i++){const v=mx*i/4,y=py(v);S('line',{x1:L,x2:R,y1:y,y2:y,stroke:'#2a2f3d'},svg);const t=S('text',{x:L-6,y:y+4,'text-anchor':'end'},svg);t.textContent=mode==='dens'?v.toExponential(1).replace('.',','):fm(v,v<10?1:0)}
  hs.forEach((h,i)=>{const x=px(edges[i]),w=px(edges[i+1])-x;const rc=S('rect',{x:x+1,y:py(h),width:Math.max(w-2,1),height:B-py(h),fill:opt.sel===i?'#ffd166':'#4aa3ffcc',stroke:'#0b0d13',style:'cursor:pointer'},svg);rc.addEventListener('click',()=>opt.onsel&&opt.onsel(i));if(cnt.length<=14){const t=S('text',{x:x+w/2,y:py(h)-4,'text-anchor':'middle'},svg);t.textContent=mode==='dens'?'':cnt[i]}});
  S('line',{x1:L,x2:R,y1:B,y2:B,stroke:'#6b7389'},svg);
  const step=(hi-lo)/ (cnt.length>10?5:cnt.length);
  edges.forEach((e,i)=>{if(cnt.length>10&&i%2)return;const t=S('text',{x:px(e),y:B+16,'text-anchor':'middle'},svg);t.textContent=fm(e,Math.abs(e)<10?1:0)});
  return {px,py,mx};
}

const W={};

/* ---- Fundamentos ---- */
W.amostra=function(el){
  const {c,s,r}=mk(el,'Sorteie amostras de uma população');
  const N=200,rn=rng(3),pop=[];for(let i=0;i<N;i++)pop.push(i<70?1:0);
  for(let i=N-1;i>0;i--){const j=Math.floor(rn()*(i+1));[pop[i],pop[j]]=[pop[j],pop[i]]}
  const svg=mkSvg(s,150);let sel=new Set(),hist=[],n=30;
  const dots=pop.map((v,i)=>{const x=30+(i%40)*14.5,y=18+Math.floor(i/40)*26;return S('circle',{cx:x,cy:y,r:5.5,fill:v?'#ff7b7b':'#6b7389'},svg)});
  function paint(){dots.forEach((d,i)=>{d.setAttribute('stroke',sel.has(i)?'#ffd166':'none');d.setAttribute('stroke-width',sel.has(i)?3:0);d.setAttribute('opacity',sel.size&&!sel.has(i)?.35:1)})}
  function note(){r.innerHTML=`<b>População:</b> 200 pessoas, 70 fumantes (vermelhas) = <b>35%</b> (o valor “verdadeiro”, que normalmente NÃO conhecemos).<br>`+(sel.size?`<b>Esta amostra (n = ${sel.size}):</b> ${[...sel].filter(i=>pop[i]).length} fumantes = <b>${fm([...sel].filter(i=>pop[i]).length/sel.size*100,1)}%</b>.<br>`:'')+(hist.length?`<b>Últimas amostras:</b> ${hist.slice(-8).map(h=>h.n+'→'+fm(h.p,0)+'%').join(' · ')}<br><small>Repare: amostras maiores costumam ficar mais perto de 35%. Cada sorteio dá um resultado um pouco diferente.</small>`:'<small>Clique em “Sortear” várias vezes.</small>')}
  [10,30,80].forEach(k=>btn(c,'n = '+k,()=>{n=k;[...c.querySelectorAll('.vb')].forEach(b=>b.classList.toggle('on',b.textContent==='n = '+k))}));
  c.querySelectorAll('.vb')[1].classList.add('on');
  btn(c,'🎲 Sortear amostra',()=>{const idx=[...Array(N).keys()];for(let i=N-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]]}sel=new Set(idx.slice(0,n));hist.push({n,p:[...sel].filter(i=>pop[i]).length/n*100});paint();note()});
  btn(c,'Limpar',()=>{sel=new Set();hist=[];paint();note()});
  paint();note();
};

W.tipos=function(el){
  const {c,s,r}=mk(el,'Clique numa variável e veja onde ela se encaixa');
  const V=[['Sexo do bebê','qual','nom'],['Cor dos olhos','qual','nom'],['Escolaridade da mãe','qual','ord'],['Faixa de renda (baixa/média/alta)','qual','ord'],['Número de filhos','quant','disc'],['Apgar (0 a 10)','quant','disc'],['Peso ao nascer (g)','quant','cont'],['Altura (cm)','quant','cont']];
  s.innerHTML=`<div class="tr"><div class="tn" id="t-root">Variável</div><div class="trk"><div class="tn" id="t-qual">Qualitativa<br><small>(categorias)</small></div><div class="trk2"><div class="tn" id="t-nom">Nominal<br><small>sem ordem</small></div><div class="tn" id="t-ord">Ordinal<br><small>tem ordem</small></div></div></div><div class="trk"><div class="tn" id="t-quant">Quantitativa<br><small>(números)</small></div><div class="trk2"><div class="tn" id="t-disc">Discreta<br><small>contagem (inteiros)</small></div><div class="tn" id="t-cont">Contínua<br><small>medida (qualquer valor)</small></div></div></div></div>`;
  V.forEach(v=>btn(c,v[0],()=>{s.querySelectorAll('.tn').forEach(x=>x.classList.remove('hit'));['root',v[1],v[2]].forEach(k=>s.querySelector('#t-'+k).classList.add('hit'));const ex={nom:'só dá para dar nomes: não dá para dizer que um é “maior” que o outro.',ord:'são categorias, mas com uma ordem natural (fundamental < médio < superior).',disc:'resulta de CONTAR: só valores inteiros (0, 1, 2…). Não existe 2,5 filhos.',cont:'resulta de MEDIR: pode assumir qualquer valor num intervalo (3 245,7 g).'}[v[2]];r.innerHTML=`<b>${v[0]}</b>: ${ex}`}));
  r.innerHTML='<small>Dica: pergunte “faz sentido calcular uma média disso?”. Se sim, é quantitativa.</small>';
};

W.sigma=function(el){
  const {c,s,r}=mk(el,'Experimente a notação de somatório');
  const inp=X('input','vin','',c);inp.value='3, 6, 5, 7, 9';inp.style.flex='1 1 200px';
  function go(){const a=nums(inp.value);if(!a.length){r.innerHTML='Digite alguns números separados por vírgula ou espaço.';return}
    const n=a.length;r.innerHTML=`<b>n</b> = ${n} (quantos valores)<br><b>Σx</b> = ${a.map(v=>fm(v)).join(' + ')} = <b>${fm(sum(a))}</b><br><b>x̄</b> = Σx ÷ n = ${fm(sum(a))} ÷ ${n} = <b>${fm(mean(a))}</b><br><b>Σx²</b> (eleva cada um ao quadrado e depois soma) = ${fm(sum(a.map(v=>v*v)))}<br><b>(Σx)²</b> (soma e depois eleva ao quadrado) = ${fm(sum(a)**2)}<br><small>Σx² e (Σx)² são coisas DIFERENTES: a ordem das operações muda o resultado.</small>`}
  inp.oninput=go;go();
};

W.na99=function(el){
  const {c,s,r}=mk(el,'O que o código 99 faz com a média');
  const ages=[25,31,99,28,22,99,34,27];let tr=false;
  const svg=mkSvg(s,110);
  function go(){svg.innerHTML='';const vals=tr?ages.filter(v=>v!==99):ages;
    ages.forEach((v,i)=>{const x=30+i*76;S('rect',{x:x,y:20,width:64,height:34,rx:6,fill:v===99?(tr?'#2a2f3d':'#5a1e1e'):'#1f2a1c',stroke:v===99?'#ff7b7b':'#7ee07e'},svg);const t=S('text',{x:x+32,y:42,'text-anchor':'middle','font-size':16},svg);t.textContent=(v===99&&tr)?'NA':v});
    r.innerHTML=`Média = <b>${fm(mean(vals),1)}</b> anos (n = ${vals.length}).<br>`+(tr?'Com 99 → NA e <code>na.rm = TRUE</code>, a média é razoável.':'Se o R achar que 99 é uma idade de verdade, a média sobe para um valor absurdo.')}
  btn(c,'Tratar 99 como NA',()=>{tr=!tr;go();c.querySelector('.vb').classList.toggle('on',tr)});go();
};

W.freq=function(el){
  const {c,s,r}=mk(el,'Mude as contagens e veja a tabela se atualizar');
  const cats=['Fundamental','Médio','Superior','Pós'],v=[20,50,25,5],inp=[];
  cats.forEach((k,i)=>{const w=X('label','vsl',k+' ',c);const e=X('input','vin','',w);e.type='number';e.min=0;e.value=v[i];e.style.width='64px';e.oninput=go;inp.push(e)});
  const svg=mkSvg(s,120);
  function go(){const f=inp.map(e=>Math.max(0,+e.value||0)),n=sum(f);svg.innerHTML='';const mx=Math.max(...f,1);
    f.forEach((x,i)=>{const w=90,xx=40+i*140,h=80*x/mx;S('rect',{x:xx,y:100-h,width:w,height:h,fill:'#4aa3ffcc'},svg);const t=S('text',{x:xx+w/2,y:96-h,'text-anchor':'middle'},svg);t.textContent=x;const t2=S('text',{x:xx+w/2,y:115,'text-anchor':'middle'},svg);t2.textContent=cats[i]});
    let acc=0,h='<table class="tb"><tr><th>Categoria</th><th>f</th><th>fr</th><th>fr %</th><th>F</th><th>Fr %</th></tr>';
    f.forEach((x,i)=>{acc+=x;h+=`<tr><td>${cats[i]}</td><td>${x}</td><td>${fm(n?x/n:0,3)}</td><td>${fm(n?x/n*100:0,1)}</td><td>${acc}</td><td>${fm(n?acc/n*100:0,1)}</td></tr>`});
    r.innerHTML=h+`<tr><th>Total</th><th>${n}</th><th>1</th><th>100</th><th></th><th></th></tr></table><small>f = contagem · fr = f ÷ n · F = soma acumulada (“até aqui”) · Fr % = F ÷ n × 100</small>`}
  go();
};

W.classes=function(el){
  const {c,s,r}=mk(el,'Quantas classes? Mexa no controle');
  const svg=mkSvg(s,215),lo=Math.floor(Math.min(...PESOS)/100)*100,hi=Math.ceil(Math.max(...PESOS)/100)*100;let k=8;
  const inp=sl(c,'Classes (k):',2,16,8,1,v=>{k=v;go()});
  btn(c,'Usar critério da raiz (k = √n)',()=>{k=Math.ceil(Math.sqrt(PESOS.length));inp.value=k;inp.oninput()});
  function go(){const e=evenEdges(lo,hi,k),cn=bins(PESOS,e);drawHist(svg,e,cn,PESOS.length,'freq');
    r.innerHTML=`n = ${PESOS.length} bebês · √n = ${fm(Math.sqrt(PESOS.length),2)} → k = ${Math.ceil(Math.sqrt(PESOS.length))} · amplitude da classe h = (${hi} − ${lo}) ÷ ${k} = <b>${fm((hi-lo)/k,0)} g</b>.<br>`+(k<=3?'<b>Poucas classes</b>: a forma da distribuição some.':k>=13?'<b>Muitas classes</b>: o gráfico fica “serrilhado” e difícil de ler.':'Boa quantidade: dá para enxergar a forma.')}
  go();
};

W.grafico=function(el){
  const {c,s,r}=mk(el,'Qual gráfico usar? Escolha o tipo de dado');
  const M={'1 qualitativa':['Barras ou colunas (primeira escolha) e pizza (poucas categorias, até uns 5)','Histograma e linhas'],'1 quantitativa discreta':['Dispersão unidimensional (hastes na altura da frequência) e colunas','Pizza'],'1 quantitativa contínua':['Histograma, polígono de frequências, ogiva, box-plot','Barras (as “classes” não são categorias soltas)'],'2 qualitativas':['Colunas lado a lado ou empilhadas, a partir da tabela cruzada','Dispersão'],'Qualitativa × quantitativa':['Box-plots comparativos ou histogramas lado a lado (um por categoria)','Pizza'],'2 quantitativas':['Gráfico de dispersão (um ponto por observação)','Barras, pizza']};
  Object.keys(M).forEach(k=>btn(c,k,()=>{[...c.children].forEach(b=>b.classList&&b.classList.toggle('on',b.textContent===k));r.innerHTML=`<div class="tip">✅ <b>Use:</b> ${M[k][0]}</div><div class="warn1">❌ <b>Evite:</b> ${M[k][1]}</div>`}));
  r.innerHTML='<small>Clique numa opção acima.</small>';
};

W.histograma=function(el){
  const {c,s,r}=mk(el,'Frequência × densidade, larguras iguais × diferentes');
  const svg=mkSvg(s,215);let mode='freq',eq=true,sel=-1;
  const E1=[2000,2400,2800,3200,3600,4000,4400],E2=[2000,2800,3200,3600,4400];
  const b1=btn(c,'Eixo: frequência',()=>{mode=mode==='freq'?'dens':'freq';b1.textContent=mode==='freq'?'Eixo: frequência':'Eixo: densidade';go()});
  const b2=btn(c,'Classes: larguras iguais',()=>{eq=!eq;b2.textContent=eq?'Classes: larguras iguais':'Classes: larguras diferentes';sel=-1;go()});
  function go(){const e=eq?E1:E2,cn=bins(PESOS.filter(v=>v>=2000&&v<=4400),e),n=sum(cn);drawHist(svg,e,cn,n,mode,{sel,onsel:i=>{sel=i;go()}});
    let h='<table class="tb"><tr><th>Classe</th><th>Largura</th><th>Contagem</th><th>Proporção</th><th>Densidade</th></tr>';
    cn.forEach((x,i)=>{const w=e[i+1]-e[i];h+=`<tr${sel===i?' class="hl"':''}><td>[${e[i]}, ${e[i+1]})</td><td>${w}</td><td>${x}</td><td>${fm(x/n,3)}</td><td>${(x/n/w).toExponential(2).replace('.',',')}</td></tr>`});
    r.innerHTML=h+'</table><small>Densidade = proporção ÷ largura. Assim a ÁREA de cada barra (largura × densidade) é a proporção de dados, e a área total é 1. Com larguras diferentes, só a densidade não engana. Clique numa barra.</small>'}
  go();
};

W.ogiva=function(el){
  const {c,s,r}=mk(el,'Ogiva: quantos valores há “até aqui”?');
  const svg=mkSvg(s,215),lo=2000,hi=4400,e=evenEdges(lo,hi,6),cn=bins(PESOS.filter(v=>v>=lo&&v<=hi),e),n=sum(cn);let x0=3200;
  const cum=[0];cn.forEach(v=>cum.push(cum[cum.length-1]+v/n*100));
  function at(x){for(let i=0;i<6;i++)if(x<=e[i+1])return cum[i]+(cum[i+1]-cum[i])*(x-e[i])/(e[i+1]-e[i]);return 100}
  sl(c,'Peso (g):',lo,hi,x0,50,v=>{x0=v;go()});
  function go(){svg.innerHTML='';const L=48,R=620,T=14,B=190,px=v=>L+(R-L)*(v-lo)/(hi-lo),py=v=>B-(B-T)*v/100;
    [0,25,50,75,100].forEach(v=>{S('line',{x1:L,x2:R,y1:py(v),y2:py(v),stroke:'#2a2f3d'},svg);const t=S('text',{x:L-6,y:py(v)+4,'text-anchor':'end'},svg);t.textContent=v+'%'});
    e.forEach(v=>{const t=S('text',{x:px(v),y:B+16,'text-anchor':'middle'},svg);t.textContent=v});
    S('polyline',{points:e.map((v,i)=>px(v)+','+py(cum[i])).join(' '),fill:'none',stroke:'#4aa3ff','stroke-width':3},svg);
    e.forEach((v,i)=>S('circle',{cx:px(v),cy:py(cum[i]),r:4,fill:'#4aa3ff'},svg));
    const a=at(x0);S('line',{x1:px(x0),x2:px(x0),y1:py(0),y2:py(a),stroke:'#ffd166','stroke-dasharray':'4 3'},svg);S('line',{x1:L,x2:px(x0),y1:py(a),y2:py(a),stroke:'#ffd166','stroke-dasharray':'4 3'},svg);S('circle',{cx:px(x0),cy:py(a),r:6,fill:'#ffd166'},svg);
    r.innerHTML=`Aproximadamente <b>${fm(at(x0),1)}%</b> dos bebês pesam <b>até ${x0} g</b>.<br><small>A ogiva só sobe (nunca desce) e termina em 100%. Ela é a frequência acumulada desenhada como linha: ótima para responder “qual percentual está abaixo de X?”.</small>`}
  go();
};
/* ---- Posição e dispersão ---- */
W.media=el=>DotEngine(el,{title:'A média é o ponto de equilíbrio. Arraste os pontos!',pts:[3,6,5,7,9],max:15,layers:['mean'],read:p=>`Soma = ${p.map(v=>v).join(' + ')} = <b>${fm(sum(p))}</b> · n = ${p.length}<br>Média = ${fm(sum(p))} ÷ ${p.length} = <b>${fm(mean(p))}</b> <small>(o triângulo vermelho é a “gangorra” em equilíbrio)</small>`});
W.mediaMediana=el=>DotEngine(el,{title:'Adicione um valor extremo e veja quem se mexe mais',pts:[2,3,4,5,6,7,8,9,10],max:40,layers:['mean','median'],outlier:true,read:p=>`Média = <b>${fm(mean(p))}</b> · Mediana = <b>${fm(median(p))}</b> · diferença = ${fm(Math.abs(mean(p)-median(p)))}<br><small>Clique em “Adicionar um valor extremo” e depois arraste-o. A média corre atrás dele; a mediana quase não sai do lugar.</small>`});
W.amplitude=el=>DotEngine(el,{title:'Amplitude = maior − menor. Arraste os pontos das pontas',pts:[3,6,5,7,9],max:20,layers:['range'],read:p=>`Maior = ${Math.max(...p)} · menor = ${Math.min(...p)} · amplitude = <b>${fm(Math.max(...p)-Math.min(...p))}</b><br><small>Só os dois extremos importam: os pontos do meio podem mudar à vontade que a amplitude não muda.</small>`});
W.variancia=el=>DotEngine(el,{title:'Quanto cada ponto se afasta da média? Arraste e veja',pts:[3,6,5,7,9],max:15,layers:['mean','dev'],read:p=>{const m=mean(p);let h='<table class="tb"><tr><th>x</th><th>x − x̄</th><th>(x − x̄)²</th></tr>';p.forEach(v=>h+=`<tr><td>${v}</td><td>${fm(v-m)}</td><td>${fm((v-m)**2)}</td></tr>`);const ss=sum(p.map(v=>(v-m)**2));return h+`<tr><th>soma</th><th>${fm(sum(p.map(v=>v-m)),2)}</th><th>${fm(ss)}</th></tr></table>Variância = ${fm(ss)} ÷ (n − 1) = ${fm(ss)} ÷ ${p.length-1} = <b>${fm(vari(p))}</b> · Desvio padrão = √${fm(vari(p))} = <b>${fm(sdev(p))}</b><br><small>A soma dos desvios é sempre 0 (por isso elevamos ao quadrado).</small>`}});
W.boxplot=el=>DotEngine(el,{title:'Monte seu box-plot: arraste pontos e veja os outliers',pts:[2,3,4,5,6,7,8,9,10,14],max:40,layers:['box'],outlier:true,box:true,read:p=>{const q1=q2(p,.25),m=q2(p,.5),q3=q2(p,.75),di=q3-q1,lo=q1-1.5*di,hi=q3+1.5*di,out=srt(p).filter(v=>v<lo||v>hi);return `Mín ${Math.min(...p)} · Q1 <b>${fm(q1)}</b> · Mediana <b>${fm(m)}</b> · Q3 <b>${fm(q3)}</b> · Máx ${Math.max(...p)}<br>DI = ${fm(q3)} − ${fm(q1)} = <b>${fm(di)}</b> · limites: [${fm(lo)} ; ${fm(hi)}]<br>`+(out.length?`<b style="color:#ff7b7b">Outliers: ${out.join(', ')}</b>`:'Nenhum outlier.')}});

W.mediana=function(el){
  const {c,s,r}=mk(el,'Digite números e veja a mediana');
  const inp=X('input','vin','',c);inp.value='7, 2, 9, 4, 5';inp.style.flex='1 1 220px';
  function go(){const a=nums(inp.value);if(!a.length){r.innerHTML='Digite números separados por vírgula.';s.innerHTML='';return}
    const o=srt(a),n=o.length;s.innerHTML='<div class="chips2">'+o.map((v,i)=>`<span class="ch${n%2?(i===(n-1)/2?' mid':''):(i===n/2-1||i===n/2?' mid':'')}">${fm(v)}</span>`).join('')+'</div>';
    r.innerHTML=`<b>1)</b> Ordene (feito acima). <b>2)</b> n = ${n} é <b>${n%2?'ímpar':'par'}</b>.<br>`+(n%2?`<b>3)</b> Pegue o valor da posição (n+1)/2 = ${(n+1)/2}: mediana = <b>${fm(median(a))}</b>.`:`<b>3)</b> Pegue os dois do meio (posições ${n/2} e ${n/2+1}) e faça a média: (${fm(o[n/2-1])} + ${fm(o[n/2])}) ÷ 2 = <b>${fm(median(a))}</b>.`)+`<br><small>Média, para comparar: ${fm(mean(a))}</small>`}
  inp.oninput=go;go();
};

W.moda=function(el){
  const {c,s,r}=mk(el,'Digite valores e veja quem mais se repete');
  const inp=X('input','vin','',c);inp.value='2, 3, 3, 3, 5, 5, 7';inp.style.flex='1 1 220px';
  function go(){const a=nums(inp.value);if(!a.length){r.innerHTML='Digite números separados por vírgula.';s.innerHTML='';return}
    const cnt={};a.forEach(v=>cnt[v]=(cnt[v]||0)+1);const mx=Math.max(...Object.values(cnt)),ks=Object.keys(cnt).map(Number).sort((p,q)=>p-q),modes=ks.filter(k=>cnt[k]===mx);
    s.innerHTML='<div class="chips2">'+ks.map(k=>`<span class="ch${cnt[k]===mx&&mx>1?' mid':''}">${fm(k)}<small> ×${cnt[k]}</small></span>`).join('')+'</div>';
    r.innerHTML=mx===1?'<b>Amodal</b>: nenhum valor se repete, então não há moda.':`Moda${modes.length>1?'s':''}: <b>${modes.map(v=>fm(v)).join(' e ')}</b> (aparece${modes.length>1?'m':''} ${mx} vezes). `+(modes.length===2?'<b>Bimodal</b>.':modes.length>2?'<b>Multimodal</b>.':'<b>Unimodal</b>.')}
  inp.oninput=go;go();
};

W.assimetria=function(el){
  const {c,s,r}=mk(el,'Formato da distribuição: onde ficam a média e a mediana?');
  const z=normals(400,11),svg=mkSvg(s,215);
  const D={'Simétrica':z.map(v=>50+10*v),'Assimétrica à direita (cauda à direita)':z.map(v=>20+10*Math.exp(0.55*v+0.9)/2.5),'Assimétrica à esquerda (cauda à esquerda)':z.map(v=>100-(20+10*Math.exp(0.55*v+0.9)/2.5))};
  function go(k){[...c.children].forEach(b=>b.classList.toggle('on',b.textContent===k));const d=D[k],lo=Math.min(...d),hi=Math.max(...d),e=evenEdges(lo,hi,14),cn=bins(d,e),g=drawHist(svg,e,cn,d.length,'freq');
    const m=mean(d),md=median(d);[[m,'#ff6b6b','média'],[md,'#4aa3ff','mediana']].forEach(([v,col,tx],i)=>{S('line',{x1:g.px(v),x2:g.px(v),y1:14,y2:190,stroke:col,'stroke-width':3},svg);const t=S('text',{x:g.px(v)+(i?-6:6),y:28+i*14,fill:col,'text-anchor':i?'end':'start'},svg);t.textContent=tx});
    r.innerHTML=`Média = <b>${fm(m,1)}</b> · Mediana = <b>${fm(md,1)}</b> → `+(Math.abs(m-md)<1.2?'quase iguais: distribuição <b>simétrica</b>.':m>md?'média <b>maior</b> que a mediana: a cauda longa à direita puxa a média para cima (assimetria <b>positiva</b>).':'média <b>menor</b> que a mediana: a cauda longa à esquerda puxa a média para baixo (assimetria <b>negativa</b>).')}
  Object.keys(D).forEach(k=>btn(c,k,()=>go(k)));go('Simétrica');
};

W.quartis=function(el){
  const {c,s,r}=mk(el,'Digite os dados: o método do curso × o padrão do R');
  const inp=X('input','vin','',c);inp.value='2, 3, 4, 5, 6, 7, 8, 9, 10, 40';inp.style.flex='1 1 240px';
  function go(){const a=nums(inp.value);if(a.length<2){r.innerHTML='Digite pelo menos 2 números.';s.innerHTML='';return}
    const o=srt(a),n=o.length,P=[.25,.5,.75];
    const mark=q2(a,.25),mm=q2(a,.5),mq3=q2(a,.75);
    s.innerHTML='<div class="chips2">'+o.map((v,i)=>{let t='';[[.25,'Q1'],[.5,'Q2'],[.75,'Q3']].forEach(([p,l])=>{const np=n*p;if(Math.abs(np-Math.round(np))<1e-9){if(i+1===Math.round(np)||i===Math.round(np))t+=' '+l+'~'}else if(i+1===Math.ceil(np))t+=' '+l});return `<span class="ch${t?' mid':''}">${fm(v)}${t?'<small>'+t+'</small>':''}</span>`}).join('')+'</div>';
    let h='<table class="tb"><tr><th></th><th>n·p</th><th>Método do curso (type = 2)</th><th>Padrão do R (type = 7)</th></tr>';
    P.forEach((p,i)=>{const np=n*p;h+=`<tr><td>Q${i+1} (${p*100}%)</td><td>${fm(np)}</td><td><b>${fm(q2(a,p))}</b></td><td>${fm(q7(a,p))}</td></tr>`});
    r.innerHTML=h+`</table><b>Regra do curso:</b> calcule n·p. Se <b>não</b> for inteiro, arredonde para cima e pegue o valor dessa posição. Se <b>for</b> inteiro, tire a média do valor dessa posição e do seguinte (marcados com ~ acima).<br><small>No R: <code>quantile(x, type = 2)</code> reproduz o método do curso; <code>quantile(x)</code> usa o type 7.</small>`}
  inp.oninput=go;go();
};

W.percentil=function(el){
  const {c,s,r}=mk(el,'Percentil: deslize e veja quem fica abaixo');
  const svg=mkSvg(s,215),d=srt(PESOS),n=d.length;let p=50;
  sl(c,'Percentil (%):',1,99,50,1,v=>{p=v;go()});
  function go(){svg.innerHTML='';const L=48,R=620,T=14,B=190,lo=d[0]-50,hi=d[n-1]+50,px=v=>L+(R-L)*(v-lo)/(hi-lo),py=v=>B-(B-T)*v;
    [0,.25,.5,.75,1].forEach(v=>{S('line',{x1:L,x2:R,y1:py(v),y2:py(v),stroke:'#2a2f3d'},svg);const t=S('text',{x:L-6,y:py(v)+4,'text-anchor':'end'},svg);t.textContent=v*100+'%'});
    let pts=`${px(lo)},${py(0)}`;d.forEach((v,i)=>{pts+=` ${px(v)},${py(i/n)} ${px(v)},${py((i+1)/n)}`});pts+=` ${px(hi)},${py(1)}`;S('polyline',{points:pts,fill:'none',stroke:'#4aa3ff','stroke-width':2.5},svg);
    const v=q2(PESOS,p/100);S('line',{x1:L,x2:px(v),y1:py(p/100),y2:py(p/100),stroke:'#ffd166','stroke-dasharray':'4 3'},svg);S('line',{x1:px(v),x2:px(v),y1:py(p/100),y2:B,stroke:'#ffd166','stroke-dasharray':'4 3'},svg);S('circle',{cx:px(v),cy:py(p/100),r:6,fill:'#ffd166'},svg);
    [d[0],d[n-1]].forEach(x=>{const t=S('text',{x:px(x),y:B+16,'text-anchor':'middle'},svg);t.textContent=x});
    r.innerHTML=`<b>P${p}</b> = <b>${fm(v,0)} g</b>: cerca de ${p}% dos ${n} bebês pesam esse valor ou menos.<br><small>P25 = Q1, P50 = mediana, P75 = Q3. A escada azul é a frequência acumulada de cada bebê.</small>`}
  go();
};

W.cv=function(el){
  const {c,s,r}=mk(el,'Quem varia mais? Compare desvio padrão e CV');
  const A={n:'Peso do bebê (g)',m:3200,sd:450},B={n:'Idade da mãe (anos)',m:27,sd:6.5};
  sl(c,'DP do peso:',100,1500,450,10,v=>{A.sd=v;go()});sl(c,'DP da idade:',1,20,6.5,.5,v=>{B.sd=v;go()});
  const svg=mkSvg(s,130);
  function go(){svg.innerHTML='';[A,B].forEach((q,i)=>{const cv=q.sd/q.m*100,y=18+i*58;const t=S('text',{x:10,y:y+12},svg);t.textContent=q.n+' · média '+fm(q.m,0)+' · DP '+fm(q.sd,1);S('rect',{x:10,y:y+20,width:Math.min(cv*10,610),height:18,fill:cv>30?'#ff7b7b':cv>15?'#ffd166':'#7ee07e',rx:4},svg);const t2=S('text',{x:16+Math.min(cv*10,610),y:y+34},svg);t2.textContent='CV = '+fm(cv,1)+'%'});
    const c1=A.sd/A.m*100,c2=B.sd/B.m*100;r.innerHTML=`O DP do peso (${fm(A.sd,0)}) parece enorme perto do da idade (${fm(B.sd,1)}), mas isso é só por causa da <b>unidade</b> (gramas × anos). Em termos relativos: CV do peso = <b>${fm(c1,1)}%</b> e CV da idade = <b>${fm(c2,1)}%</b> → <b>${c1>c2?'o peso':'a idade'}</b> varia mais em relação à sua média.<br><small>Verde &lt; 15% · amarelo 15–30% · vermelho &gt; 30% (regra prática).</small>`}
  go();
};

W.empirica=function(el){
  const {c,s,r}=mk(el,'Regra empírica (68 – 95 – 99,7)');
  const svg=mkSvg(s,200);let k=1,mu=50,sg=10;
  [1,2,3].forEach(v=>btn(c,'± '+v+' desvio'+(v>1?'s':''),()=>{k=v;go()}));
  sl(c,'Média:',20,80,50,1,v=>{mu=v;go()});sl(c,'Desvio padrão:',2,20,10,1,v=>{sg=v;go()});
  function go(){[...c.querySelectorAll('.vb')].forEach((b,i)=>b.classList.toggle('on',i===k-1));svg.innerHTML='';const L=20,R=620,B=170,T=20,px=v=>L+(R-L)*(v-(-10))/(110),f=v=>Math.exp(-0.5*((v-mu)/sg)**2)/(sg*Math.sqrt(2*Math.PI)),mx=f(mu),py=v=>B-(B-T)*v/mx;
    let area=`M${px(mu-k*sg)},${B}`,line='';for(let v=-10;v<=100;v+=.5){line+=(line?' L':'M')+px(v)+','+py(f(v));if(v>=mu-k*sg&&v<=mu+k*sg)area+=` L${px(v)},${py(f(v))}`}area+=` L${px(mu+k*sg)},${B} Z`;
    S('path',{d:area,fill:'#4aa3ff66'},svg);S('path',{d:line,fill:'none',stroke:'#4aa3ff','stroke-width':2.5},svg);S('line',{x1:L,x2:R,y1:B,y2:B,stroke:'#6b7389'},svg);
    for(let i=-3;i<=3;i++){const x=px(mu+i*sg);S('line',{x1:x,x2:x,y1:B,y2:B+5,stroke:'#6b7389'},svg);const t=S('text',{x:x,y:B+19,'text-anchor':'middle'},svg);t.textContent=i===0?'x̄':(i>0?'+':'−')+Math.abs(i)+'dp'}
    const p=erf(k/Math.SQRT2)*100;r.innerHTML=`Entre <b>${fm(mu-k*sg,0)}</b> e <b>${fm(mu+k*sg,0)}</b> (média ± ${k} dp) ficam, aproximadamente, <b>${[68,95,99.7][k-1].toString().replace('.',',')}%</b> dos dados <small>(valor exato da curva normal: ${fm(p,2)}%)</small>.<br><small>Vale para distribuições em forma de sino (aproximadamente simétricas). Em distribuições muito assimétricas, não vale.</small>`}
  go();
};

/* ---- Duas variáveis ---- */
W.cruzada=function(el,def){
  const {c,s,r}=mk(el,'Tabela cruzada: mude as contagens e o tipo de percentual');
  const v=[3,2,1,2],inp=[];let mode=def||'n';
  [['F e fuma',0],['F e não fuma',1],['M e fuma',2],['M e não fuma',3]].forEach(([l,i])=>{const w=X('label','vsl',l+' ',c);const e=X('input','vin','',w);e.type='number';e.min=0;e.value=v[i];e.style.width='56px';e.oninput=go;inp.push(e)});
  const row=X('div','vctl','',c.parentNode);c.parentNode.insertBefore(row,s);
  [['n','Contagens'],['t','% do total'],['l','% da linha'],['c','% da coluna']].forEach(([k,l])=>btn(row,l,()=>{mode=k;go()}));
  function go(){const a=inp.map(e=>Math.max(0,+e.value||0)),N=sum(a),rl=[a[0]+a[1],a[2]+a[3]],cl=[a[0]+a[2],a[1]+a[3]];
    [...row.querySelectorAll('.vb')].forEach((b,i)=>b.classList.toggle('on','ntlc'[i]===mode));
    const den=(i,j)=>mode==='t'?N:mode==='l'?rl[i]:cl[j],val=(i,j)=>{const x=a[i*2+j];return mode==='n'?x:fm(den(i,j)?x/den(i,j)*100:0,1)+'%'};
    const tot=(x,d)=>mode==='n'?x:fm(d?x/d*100:0,1)+'%';
    const rt=i=>mode==='n'?rl[i]:(mode==='l'?'100%':tot(rl[i],N)),ct=j=>mode==='n'?cl[j]:(mode==='c'?'100%':tot(cl[j],N));
    s.innerHTML=`<table class="tb cx"><tr><th></th><th>Fuma</th><th>Não fuma</th><th>Total</th></tr><tr><th>Feminino</th><td>${val(0,0)}</td><td>${val(0,1)}</td><td class="tt">${rt(0)}</td></tr><tr><th>Masculino</th><td>${val(1,0)}</td><td>${val(1,1)}</td><td class="tt">${rt(1)}</td></tr><tr><th>Total</th><td class="tt">${ct(0)}</td><td class="tt">${ct(1)}</td><td class="tt">${mode==='n'?N:'100%'}</td></tr></table>`;
    r.innerHTML={n:'Contagens: quantas pessoas em cada combinação. Os totais (margens) dizem quantos há em cada categoria sozinha.',t:`Cada célula ÷ total geral (${N}). Responde: “do conjunto todo, que parte é mulher e fuma?”.`,l:`Cada célula ÷ total da <b>linha</b>. Cada linha soma 100%. Responde: “<b>entre as mulheres</b>, quantas fumam?” → ${fm(rl[0]?a[0]/rl[0]*100:0,1)}%.`,c:`Cada célula ÷ total da <b>coluna</b>. Cada coluna soma 100%. Responde: “<b>entre as fumantes</b>, quantas são mulheres?” → ${fm(cl[0]?a[0]/cl[0]*100:0,1)}%.`}[mode]}
  go();
};
W.cruzada2=el=>W.cruzada(el,'l');

W.dispersao=function(el){
  const {c,s,r}=mk(el,'Arraste os pontos: a nuvem muda, e o r também');
  const svg=mkSvg(s,260);let pts=[[1,2],[2,3],[3,3.5],[4,5],[5,5],[6,7],[7,6.5],[8,8.5]],drag=-1;const L=40,R=620,T=10,B=230,px=v=>L+(R-L)*v/10,py=v=>B-(B-T)*v/10;
  function render(){svg.innerHTML='';S('line',{x1:L,x2:R,y1:B,y2:B,stroke:'#6b7389'},svg);S('line',{x1:L,x2:L,y1:T,y2:B,stroke:'#6b7389'},svg);for(let i=0;i<=10;i+=2){const t=S('text',{x:px(i),y:B+16,'text-anchor':'middle'},svg);t.textContent=i;const t2=S('text',{x:L-8,y:py(i)+4,'text-anchor':'end'},svg);t2.textContent=i}
    pts.forEach((p,i)=>{const ci=S('circle',{cx:px(p[0]),cy:py(p[1]),r:8,fill:i===drag?'#ffd166':'#7ee07e',stroke:'#0b0d13',style:'cursor:grab'},svg);ci.addEventListener('pointerdown',e=>{drag=i;svg.setPointerCapture(e.pointerId);e.preventDefault()})});
    const rr=corr(pts.map(p=>p[0]),pts.map(p=>p[1]));r.innerHTML=`Correlação r = <b>${fm(rr,2)}</b> → `+(isNaN(rr)?'(pontos alinhados na vertical/horizontal)':Math.abs(rr)>=.7?'relação <b>forte</b>':Math.abs(rr)>=.4?'relação <b>moderada</b>':'relação <b>fraca</b>')+(rr>0.1?' e <b>positiva</b> (x sobe, y sobe).':rr<-0.1?' e <b>negativa</b> (x sobe, y desce).':' (praticamente nenhuma relação linear).')}
  svg.addEventListener('pointermove',e=>{if(drag<0)return;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(svg.getScreenCTM().inverse());pts[drag]=[Math.max(0,Math.min(10,Math.round((q.x-L)/(R-L)*100)/10)),Math.max(0,Math.min(10,Math.round((B-q.y)/(B-T)*100)/10))];render()});
  const end=()=>{drag=-1;render()};svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);
  btn(c,'↺ Reiniciar',()=>{pts=[[1,2],[2,3],[3,3.5],[4,5],[5,5],[6,7],[7,6.5],[8,8.5]];render()});
  btn(c,'Formar um “U”',()=>{pts=[[1,9],[2,6],[3,3.5],[4,1.5],[5,1],[6,1.5],[7,3.5],[8,6],[9,9]];render()});
  render();
};

W.correlacao=function(el){
  const {c,s,r}=mk(el,'Escolha a força da relação e veja a nuvem');
  const z1=normals(50,21),z2=normals(50,22),svg=mkSvg(s,260);let rho=0.8,out=false;
  sl(c,'Correlação desejada:',-1,1,0.8,0.1,v=>{rho=v;go()});
  const b=btn(c,'Adicionar 1 outlier',()=>{out=!out;b.classList.toggle('on',out);go()});
  function go(){svg.innerHTML='';const x=z1.slice(),y=z1.map((v,i)=>rho*v+Math.sqrt(Math.max(0,1-rho*rho))*z2[i]);if(out){x.push(3);y.push(-3)}
    const L=40,R=620,T=10,B=240,px=v=>L+(R-L)*(v+4)/8,py=v=>B-(B-T)*(v+4)/8;S('line',{x1:L,x2:R,y1:py(0),y2:py(0),stroke:'#2a2f3d'},svg);S('line',{x1:px(0),x2:px(0),y1:T,y2:B,stroke:'#2a2f3d'},svg);
    x.forEach((v,i)=>S('circle',{cx:px(v),cy:py(y[i]),r:5,fill:(out&&i===x.length-1)?'#ff7b7b':'#7ee07e',opacity:.85},svg));
    const rr=corr(x,y);r.innerHTML=`r calculado = <b>${fm(rr,2)}</b><br>`+(Math.abs(rho)>.95?'Quase uma reta perfeita.':Math.abs(rho)<.15?'Nuvem “redonda”: sem relação linear.':'')+(out?'<br><small>Um único ponto fora do padrão pode mudar bastante o r: correlação é sensível a outliers.</small>':'<br><small>r varia de −1 (reta descendente perfeita) a +1 (reta ascendente perfeita). Perto de 0: sem relação em linha reta.</small>')}
  go();
};

W.comparativo=function(el){
  const {c,s,r}=mk(el,'Compare dois grupos com box-plots');
  const z=normals(40,31),w=normals(40,32),svg=mkSvg(s,200);let sh=0,sp=1;
  sl(c,'Deslocar o grupo B:',-30,30,0,1,v=>{sh=v;go()});sl(c,'Espalhamento de B:',.4,2.5,1,.1,v=>{sp=v;go()});
  function go(){svg.innerHTML='';const A=z.map(v=>50+8*v),Bv=w.map(v=>50+sh+8*sp*v),L=50,R=620,px=v=>L+(R-L)*(v-0)/100;axis(svg,L,R,175,0,100,10,px);
    [[A,'Grupo A',45,'#4aa3ff'],[Bv,'Grupo B',105,'#ff9f43']].forEach(([d,n,y,col])=>{const q1=q2(d,.25),m=q2(d,.5),q3=q2(d,.75),di=q3-q1,lo=q1-1.5*di,hi=q3+1.5*di,inn=d.filter(v=>v>=lo&&v<=hi),wl=Math.min(...inn),wh=Math.max(...inn);
      const t=S('text',{x:4,y:y+22,fill:col},svg);t.textContent=n;S('line',{x1:px(wl),x2:px(q1),y1:y+18,y2:y+18,stroke:'#cfd5e3','stroke-width':2},svg);S('line',{x1:px(q3),x2:px(wh),y1:y+18,y2:y+18,stroke:'#cfd5e3','stroke-width':2},svg);S('rect',{x:px(q1),y:y,width:px(q3)-px(q1),height:36,fill:col+'55',stroke:col,'stroke-width':2},svg);S('line',{x1:px(m),x2:px(m),y1:y,y2:y+36,stroke:'#ffd166','stroke-width':3},svg);d.filter(v=>v<lo||v>hi).forEach(v=>S('circle',{cx:px(v),cy:y+18,r:4,fill:'none',stroke:'#ff7b7b','stroke-width':2},svg))});
    const mA=q2(A,.5),mB=q2(Bv,.5),dA=q2(A,.75)-q2(A,.25),dB=q2(Bv,.75)-q2(Bv,.25);r.innerHTML=`Mediana A = <b>${fm(mA,1)}</b> · mediana B = <b>${fm(mB,1)}</b> → ${Math.abs(mB-mA)<2?'<b>posição parecida</b>':mB>mA?'B tem valores <b>maiores</b>':'B tem valores <b>menores</b>'}.<br>DI de A = ${fm(dA,1)} · DI de B = ${fm(dB,1)} → ${Math.abs(dB-dA)<2?'<b>dispersão parecida</b>':dB>dA?'B é <b>mais espalhado</b>':'B é <b>mais concentrado</b>'}.<br><small>Ao comparar grupos olhe 3 coisas: onde está o centro, quão larga é a caixa e se há outliers.</small>`}
  go();
};


/* ===== Módulo II: probabilidade e inferência ===== */
function lgam(x){const g=7,c=[0.99999999999980993,676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];if(x<0.5)return Math.log(Math.PI/Math.abs(Math.sin(Math.PI*x)))-lgam(1-x);x-=1;let a=c[0];const t=x+g+0.5;for(let i=1;i<9;i++)a+=c[i]/(x+i);return 0.5*Math.log(2*Math.PI)+(x+0.5)*Math.log(t)-t+Math.log(a)}
const dnormJ=(x,m=0,s=1)=>Math.exp(-0.5*((x-m)/s)**2)/(s*Math.sqrt(2*Math.PI));
const pnormJ=(x,m=0,s=1)=>0.5*(1+erf((x-m)/(s*Math.SQRT2)));
function qnormJ(p,m=0,s=1){let lo=-10,hi=10;for(let i=0;i<80;i++){const md=(lo+hi)/2;if(pnormJ(md)<p)lo=md;else hi=md}return m+s*(lo+hi)/2}
const dtJ=(x,v)=>Math.exp(lgam((v+1)/2)-lgam(v/2)-0.5*Math.log(v*Math.PI)-(v+1)/2*Math.log(1+x*x/v));
const dchiJ=(x,k)=>x<=0?0:Math.exp((k/2-1)*Math.log(x)-x/2-k/2*Math.log(2)-lgam(k/2));
function cdfNum(f,lo,x,n){n=n||600;if(x<=lo)return 0;const h=(x-lo)/n;let s=f(lo)+f(x);for(let i=1;i<n;i++)s+=f(lo+i*h)*(i%2?4:2);return s*h/3}
function qNum(f,lo,hi,p){let a=lo,b=hi;for(let i=0;i<60;i++){const m=(a+b)/2;if(cdfNum(f,lo,m)<p)a=m;else b=m}return (a+b)/2}
const ptJ=(x,v)=>x>=0?0.5+cdfNum(t=>dtJ(t,v),0,x):0.5-cdfNum(t=>dtJ(t,v),0,-x);
const qtJ=(p,v)=>p>=0.5?qNum(t=>dtJ(t,v),0,60,p-0.5):-qNum(t=>dtJ(t,v),0,60,0.5-p);
const pchiJ=(x,k)=>cdfNum(t=>dchiJ(t,k),1e-9,x,1000);
const qchiJ=(p,k)=>qNum(t=>dchiJ(t,k),1e-9,k+12*Math.sqrt(2*k)+20,p);
function lchoose(n,k){return lgam(n+1)-lgam(k+1)-lgam(n-k+1)}
const dbinomJ=(k,n,p)=>(p<=0?(k===0?1:0):p>=1?(k===n?1:0):Math.exp(lchoose(n,k)+k*Math.log(p)+(n-k)*Math.log(1-p)));
const dpoisJ=(k,l)=>Math.exp(-l+k*Math.log(l)-lgam(k+1));
function curveD(f,x0,x1,px,py,n){n=n||200;let d='';for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;d+=(i?' L':'M')+px(x).toFixed(1)+','+py(f(x)).toFixed(1)}return d}
function areaD(f,a,b,px,py,y0,n){n=n||120;let d=`M${px(a).toFixed(1)},${y0}`;for(let i=0;i<=n;i++){const x=a+(b-a)*i/n;d+=` L${px(x).toFixed(1)},${py(f(x)).toFixed(1)}`}return d+` L${px(b).toFixed(1)},${y0} Z`}
function tx(svg,x,y,t,at){const e=S('text',Object.assign({x,y},at||{}),svg);e.textContent=t;return e}
const nf=(x,d)=>fm(x,d===undefined?4:d);

/* ---- Lei dos Grandes Números ---- */
W.lgn=function(el){
  const {c,s,r}=mk(el,'Jogue a moeda e veja a frequência de caras');
  let res=[];const svg=mkSvg(s,220);
  [1,10,100,1000].forEach(k=>btn(c,'+'+k+(k===1?' lançamento':' lançamentos'),()=>{for(let i=0;i<k;i++)res.push(Math.random()<0.5?1:0);go()}));
  btn(c,'↺ Recomeçar',()=>{res=[];go()});
  function go(){svg.innerHTML='';const L=46,R=620,T=12,B=190,n=res.length,N=Math.max(n,10),px=i=>L+(R-L)*i/N,py=v=>B-(B-T)*v;
    [0,0.25,0.5,0.75,1].forEach(v=>{S('line',{x1:L,x2:R,y1:py(v),y2:py(v),stroke:'#2a2f3d'},svg);tx(svg,L-6,py(v)+4,fm(v),{'text-anchor':'end'})});
    S('line',{x1:L,x2:R,y1:py(0.5),y2:py(0.5),stroke:'#ff6b6b','stroke-dasharray':'6 4','stroke-width':2},svg);
    let acc=0,d='';const step=Math.max(1,Math.floor(n/600));res.forEach((v,i)=>{acc+=v;if(i%step===0||i===n-1)d+=(d?' L':'M')+px(i+1).toFixed(1)+','+py(acc/(i+1)).toFixed(1)});
    if(d)S('path',{d,fill:'none',stroke:'#4aa3ff','stroke-width':2},svg);
    tx(svg,L,B+18,'0');tx(svg,R,B+18,N+' lançamentos',{'text-anchor':'end'});
    const k=sum(res);r.innerHTML=n?`${n} lançamentos · ${k} caras · frequência relativa = ${k}/${n} = <b>${fm(k/n,3)}</b> (probabilidade verdadeira: 0,5)<br><small>${n<50?'Com poucos lançamentos a linha pula muito.':'Repare: quanto mais lançamentos, mais a linha azul se aproxima da tracejada, mas não precisa ficar exatamente em 0,5.'}</small>`:'Clique para lançar a moeda.'}
  go();
};

/* ---- Eventos com um dado: união, interseção, condicional, independência ---- */
W.eventos=function(el,mode){
  mode=mode||'uniao';
  const {c,s,r}=mk(el,'Clique nas faces para montar os eventos A e B (dado honesto)');
  let A=new Set([2,4,6]),B=new Set([5,6]);if(mode==='cond'){A=new Set([3,4]);B=new Set([1,3,5])}if(mode==='ind'){A=new Set([1,2,3]);B=new Set([3,4])}
  function row(lbl,set,col){const w=X('div','vctl','',s);X('b','',lbl+' = ',w).style.minWidth='44px';for(let f=1;f<=6;f++){const b=btn(w,['⚀','⚁','⚂','⚃','⚄','⚅'][f-1]+' '+f,()=>{set.has(f)?set.delete(f):set.add(f);go()});b.dataset.f=f;b.dataset.col=col}return w}
  s.innerHTML='';const ra=row('A',A,'a'),rb=row('B',B,'b');
  const fr=x=>{const n=x.size;return n+'/6'};
  function go(){[ra,rb].forEach((w,i)=>{const set=i?B:A;w.querySelectorAll('.vb').forEach(b=>{b.classList.toggle('on',set.has(+b.dataset.f))})});
    const U=new Set([...A,...B]),I=new Set([...A].filter(x=>B.has(x))),Ac=[1,2,3,4,5,6].filter(x=>!A.has(x));
    const P=x=>x.size/6,st=x=>'{'+[...x].sort().join(', ')+'}';
    let h=`A = ${st(A)} · B = ${st(B)}<br>`;
    if(mode==='uniao')h+=`<b>A ∪ B</b> (A ou B) = ${st(U)} → P = ${fr(U)} = <b>${fm(P(U),3)}</b><br>Pela regra: P(A) + P(B) − P(A ∩ B) = ${fr(A)} + ${fr(B)} − ${fr(I)} = ${fm(P(A)+P(B)-P(I),3)} ✔<br><b>A ∩ B</b> (A e B) = ${st(I)} → P = ${fr(I)}${I.size?'':' → <b>disjuntos</b> (não acontecem juntos)'}<br><b>Ā</b> (complementar de A) = ${st(new Set(Ac))} → P(Ā) = 1 − P(A) = ${fm(1-P(A),3)}`;
    if(mode==='cond')h+=`P(A ∩ B) = ${fr(I)}<br><b>P(A | B)</b> = P(A ∩ B) ÷ P(B) = ${fr(I)} ÷ ${fr(B)} = <b>${B.size?fm(I.size/B.size,3):'–'}</b> <small>(entre os ${B.size} resultados de B, ${I.size} também são A)</small><br><b>P(B | A)</b> = P(A ∩ B) ÷ P(A) = ${fr(I)} ÷ ${fr(A)} = <b>${A.size?fm(I.size/A.size,3):'–'}</b>`;
    if(mode==='ind'){const pa=P(A)*P(B),ok=Math.abs(pa-P(I))<1e-9;h+=`P(A ∩ B) = ${fr(I)} = ${fm(P(I),3)}<br>P(A) · P(B) = ${fr(A)} · ${fr(B)} = ${fm(pa,3)}<br>${ok?'✅ Iguais: A e B são <b>independentes</b> (saber que um ocorreu não muda a chance do outro).':'❌ Diferentes: A e B são <b>dependentes</b>.'}${!I.size&&A.size&&B.size?'<br><small>Disjuntos com probabilidade positiva nunca são independentes: se um ocorreu, o outro certamente não ocorreu.</small>':''}`}
    r.innerHTML=h}
  go();
};
W.eventosCond=el=>W.eventos(el,'cond');
W.eventosInd=el=>W.eventos(el,'ind');

/* ---- Teorema de Bayes: teste diagnóstico ---- */
W.bayes=function(el){
  const {c,s,r}=mk(el,'Teste diagnóstico: o resultado deu positivo. E agora?');
  let prev=0.02,sens=0.95,esp=0.90;const svg=mkSvg(s,190);
  sl(c,'Doença na população (%):',0.5,50,2,0.5,v=>{prev=v/100;go()});sl(c,'Sensibilidade P(+|doente) %:',50,100,95,1,v=>{sens=v/100;go()});sl(c,'Especificidade P(−|saudável) %:',50,100,90,1,v=>{esp=v/100;go()});
  function go(){svg.innerHTML='';const N=1000,d=Math.round(N*prev),vp=Math.round(d*sens),fn=d-vp,h=N-d,fp=Math.round(h*(1-esp)),vn=h-fp;
    const cols=[...Array(vp).fill('#ff6b6b'),...Array(fn).fill('#7a2e2e'),...Array(fp).fill('#ffd166'),...Array(vn).fill('#2a3348')];
    cols.forEach((col,i)=>S('rect',{x:10+(i%50)*12.4,y:6+Math.floor(i/50)*8.6,width:10,height:7,fill:col},svg));
    const pp=vp+fp;
    r.innerHTML=`Em 1000 pessoas: <span style="color:#ff6b6b">■</span> ${vp} doentes com teste + · <span style="color:#a55">■</span> ${fn} doentes com teste − · <span style="color:#ffd166">■</span> ${fp} saudáveis com teste + (falso positivo) · <span style="color:#6b7389">■</span> ${vn} saudáveis com teste −<br>Deram positivo: ${vp} + ${fp} = ${pp}. Destes, só ${vp} estão doentes.<br><b>P(doente | +)</b> = P(+|D)·P(D) ÷ [P(+|D)·P(D) + P(+|S)·P(S)] = ${fm(sens,2)}·${fm(prev,3)} ÷ (${fm(sens,2)}·${fm(prev,3)} + ${fm(1-esp,2)}·${fm(1-prev,3)}) = <b>${fm(sens*prev/(sens*prev+(1-esp)*(1-prev))*100,1)}%</b><br><small>Com doença rara, a maioria dos positivos pode ser falso positivo. Aumente a prevalência e veja a chance subir: é o "a priori" mudando o "a posteriori".</small>`}
  go();
};

/* ---- Métodos de contagem ---- */
W.contagem=function(el){
  const {c,s,r}=mk(el,'Quantas amostras possíveis? Escolha N e n');
  let N=4,n=2;const ln=X('div','',null,s);
  const iN=sl(c,'N (itens):',1,12,4,1,v=>{N=v;if(n>N){n=N;iN2.value=n;iN2.oninput()}go()});const iN2=sl(c,'n (tamanho da amostra):',1,12,2,1,v=>{n=Math.min(v,N);go()});
  function go(){const fact=k=>k<=1?1:k*fact(k-1),Cn=(a,b)=>Math.round(Math.exp(lchoose(a,b)));
    const rows=[['Ordenada, sem reposição','N! / (N − n)!',fact(N)/fact(N-n),`factorial(${N}) / factorial(${N-n})`,'senha com dígitos distintos'],['Ordenada, com reposição','N^n',N**n,`${N}^${n}`,'senha que pode repetir'],['Não ordenada, sem reposição','C(N, n)',Cn(N,n),`choose(${N}, ${n})`,'Mega-Sena'],['Não ordenada, com reposição','C(N + n − 1, n)',Cn(N+n-1,n),`choose(${N+n-1}, ${n})`,'peças de dominó']];
    let h='<table class="tb"><tr><th>Tipo de amostra</th><th>Fórmula</th><th>Resultado</th><th>No R</th><th>Exemplo</th></tr>';rows.forEach(x=>h+=`<tr><td>${x[0]}</td><td>${x[1]}</td><td><b>${x[2].toLocaleString('pt-BR')}</b></td><td><code>${x[3]}</code></td><td>${x[4]}</td></tr>`);
    let ex='';if(N<=4&&n<=2){const L='abcd'.slice(0,N).split(''),ord=[],ordr=[],nao=[],naor=[];L.forEach((a,i)=>L.forEach((b,j)=>{ordr.push(a+b);if(i!==j)ord.push(a+b);if(i<j)nao.push(a+b);if(i<=j)naor.push(a+b)}));ex=n===2?`<br><small>Com {${L.join(', ')}} e n = 2 → ordenadas sem reposição: ${ord.join(' ')} · com reposição: ${ordr.join(' ')} · não ordenadas sem reposição: ${nao.join(' ')} · com reposição: ${naor.join(' ')}</small>`:''}
    r.innerHTML=h+'</table>'+ex+'<br><small>Perguntas-chave: a ORDEM muda o resultado? O mesmo item pode aparecer DE NOVO?</small>'}
  go();
};

/* ---- Monty Hall ---- */
W.monty=function(el){
  const {c,s,r}=mk(el,'Jogue: escolha uma porta');
  let carro,esc,aberta,fase,placar={fica:[0,0],troca:[0,0]};
  const portas=X('div','vctl','',s);const msg=X('div','',null,s);
  function novo(){carro=1+Math.floor(Math.random()*3);esc=null;aberta=null;fase='escolher';draw()}
  function draw(){portas.innerHTML='';for(let p=1;p<=3;p++){let t='🚪 '+p;if(fase==='fim'||aberta===p)t=(p===carro?'🚗':'🐐')+' '+p;const b=btn(portas,t,()=>clique(p));b.style.fontSize='22px';b.style.padding='12px 22px';if(p===esc)b.classList.add('on');if(aberta===p)b.disabled=true}
    msg.innerHTML=fase==='escolher'?'Escolha uma porta.':fase==='decidir'?`O apresentador abriu a porta ${aberta}: tem um bode. Quer ficar com a ${esc} ou trocar?`:'';
    if(fase==='decidir'){const w=X('div','vctl','',msg);btn(w,'Ficar com a porta '+esc,()=>fim('fica'));btn(w,'Trocar de porta',()=>fim('troca'))}
    if(fase==='fim'){btn(msg,'Jogar de novo',novo)}
    const pc=k=>placar[k][1]?fm(placar[k][0]/placar[k][1]*100,1)+'%':'–';
    r.innerHTML=`<b>Placar</b> · ficando: ${placar.fica[0]} vitórias em ${placar.fica[1]} (${pc('fica')}) · trocando: ${placar.troca[0]} em ${placar.troca[1]} (${pc('troca')})<br><small>Teoria: ficar ganha 1/3 das vezes; trocar ganha 2/3. Jogue várias vezes ou use os botões de simulação.</small>`}
  function clique(p){if(fase!=='escolher')return;esc=p;const op=[1,2,3].filter(x=>x!==esc&&x!==carro);aberta=op[Math.floor(Math.random()*op.length)];fase='decidir';draw()}
  function fim(k){const final=k==='fica'?esc:[1,2,3].find(x=>x!==esc&&x!==aberta);const g=final===carro;placar[k][1]++;if(g)placar[k][0]++;fase='fim';draw();msg.insertAdjacentHTML('afterbegin',`<b>${g?'🎉 Você ganhou o carro!':'🐐 Você levou um bode.'}</b> `)}
  btn(c,'Simular 1000 jogos ficando',()=>{for(let i=0;i<1000;i++){const ca=1+Math.floor(Math.random()*3),e=1+Math.floor(Math.random()*3);placar.fica[1]++;if(e===ca)placar.fica[0]++}draw()});
  btn(c,'Simular 1000 jogos trocando',()=>{for(let i=0;i<1000;i++){const ca=1+Math.floor(Math.random()*3),e=1+Math.floor(Math.random()*3);placar.troca[1]++;if(e!==ca)placar.troca[0]++}draw()});
  btn(c,'Zerar placar',()=>{placar={fica:[0,0],troca:[0,0]};draw()});
  novo();
};

/* ---- Variável aleatória: 3 peças ---- */
W.va=function(el){
  const {c,s,r}=mk(el,'Retiro 3 peças: X = nº de defeituosas');
  let pd=1/3;const svg=mkSvg(s,160);
  sl(c,'P(defeituosa):',0.05,0.95,0.33,0.01,v=>{pd=v;go()});
  function go(){svg.innerHTML='';const res=[];['B','D'].forEach(a=>['B','D'].forEach(b=>['B','D'].forEach(d=>res.push(a+b+d))));
    const pr=w=>[...w].reduce((p,ch)=>p*(ch==='D'?pd:1-pd),1),xs=w=>[...w].filter(ch=>ch==='D').length;
    const px=[0,1,2,3].map(k=>res.filter(w=>xs(w)===k).reduce((s2,w)=>s2+pr(w),0)),mx=Math.max(...px);
    px.forEach((p,k)=>{const x=360+k*65,h=110*p/mx;S('rect',{x,y:130-h,width:44,height:h,fill:'#2a9d8f'},svg);tx(svg,x+22,124-h,fm(p,3),{'text-anchor':'middle'});tx(svg,x+22,148,'x = '+k,{'text-anchor':'middle'})});
    res.forEach((w,i)=>{tx(svg,14,16+i*17,`${w}  →  X = ${xs(w)}   P = ${fm(pr(w),3)}`,{fill:xs(w)?'#ffd166':'#cfd5e3','font-family':'monospace'})});
    const E=sum(px.map((p,k)=>p*k));r.innerHTML=`A variável aleatória X transforma cada resultado (BBD, DDB...) num número. Somando as probabilidades dos resultados com o mesmo X, obtemos a <b>função de probabilidade</b>: P(X=0) = ${fm(px[0],3)}, P(X=1) = ${fm(px[1],3)}, P(X=2) = ${fm(px[2],3)}, P(X=3) = ${fm(px[3],3)} (soma = 1).<br>E(X) = Σ x·p(x) = <b>${fm(E,3)}</b> ( = n·p = 3 × ${fm(pd,2)} ) · No R: <code>dbinom(0:3, 3, ${fm(pd,2).replace(',','.')})</code>`}
  go();
};

/* ---- Motor de distribuições discretas (binomial e Poisson) ---- */
function DiscDist(el,o){
  const {c,s,r}=mk(el,o.title);let mode=o.mode||'eq',k=o.k;const P=o.params;
  Object.keys(P).forEach(key=>{const q=P[key];sl(c,q.label,q.min,q.max,q.val,q.step,v=>{q.val=v;go()})});
  const ks=sl(c,'k:',0,o.kmax,k,1,v=>{k=v;go()});
  const mb=X('div','vctl','',c.parentNode);c.parentNode.insertBefore(mb,s);
  [['eq','P(X = k)'],['le','P(X ≤ k)  (acumulada)'],['ge','P(X ≥ k)']].forEach(([m,l])=>btn(mb,l,()=>{mode=m;go()}));
  const svg=mkSvg(s,200);
  function go(){const xmax=o.xmax(P);ks.max=xmax;if(k>xmax){k=xmax}svg.innerHTML='';[...mb.children].forEach((b,i)=>b.classList.toggle('on',['eq','le','ge'][i]===mode));
    const ps=[];for(let x=0;x<=xmax;x++)ps.push(o.pmf(x,P));const mx=Math.max(...ps)*1.15,L=40,R=620,B=170,w=(R-L)/(xmax+1);
    let tot=0;ps.forEach((p,x)=>{const sel=mode==='eq'?x===k:mode==='le'?x<=k:x>=k;if(sel)tot+=p;const h=(B-12)*p/mx;S('rect',{x:L+x*w+w*0.12,y:B-h,width:w*0.76,height:h,fill:sel?'#ffd166':'#2a9d8f'},svg);if(xmax<=25||x%Math.ceil(xmax/25)===0)tx(svg,L+x*w+w/2,B+15,String(x),{'text-anchor':'middle'})});
    if(o.acum&&mode==='le'){let acc=0,d='';ps.forEach((p,x)=>{acc+=p;const y=B-(B-12)*acc;d+=(d?' L':'M')+(L+x*w).toFixed(1)+','+y.toFixed(1)+' L'+(L+(x+1)*w).toFixed(1)+','+y.toFixed(1)});S('path',{d,fill:'none',stroke:'#ff6b6b','stroke-width':2},svg);tx(svg,R,20,'linha vermelha: F(x) = P(X ≤ x), de 0 a 1',{'text-anchor':'end',fill:'#ff6b6b'})}
    const lbl={eq:`P(X = ${k})`,le:`P(X ≤ ${k})`,ge:`P(X ≥ ${k})`}[mode];
    r.innerHTML=`<b>${lbl} = ${nf(tot)}</b> · No R: <code>${o.code(mode,k,P)}</code><br>${o.info(P)}`}
  go();
}
W.binom=el=>DiscDist(el,{title:'Binomial: n tentativas, probabilidade p de sucesso',k:3,kmax:40,params:{n:{label:'n:',min:1,max:40,val:5,step:1},p:{label:'p:',min:0.01,max:0.99,val:0.8,step:0.01}},xmax:P=>P.n.val,pmf:(x,P)=>dbinomJ(x,P.n.val,P.p.val),
  code:(m,k,P)=>{const a=`size = ${P.n.val}, prob = ${String(P.p.val)}`;return m==='eq'?`dbinom(${k}, ${a})`:m==='le'?`pbinom(${k}, ${a})`:`1 - pbinom(${k-1}, ${a})`},
  info:P=>`E(X) = n·p = ${fm(P.n.val*P.p.val,2)} · Var(X) = n·p·(1 − p) = ${fm(P.n.val*P.p.val*(1-P.p.val),2)}. Com n = 1 você tem a <b>Bernoulli</b> (só 0 ou 1).`});
W.binomAcum=el=>DiscDist(el,{title:'Função de probabilidade (barras) e acumulada F(x)',k:2,kmax:40,mode:'le',acum:true,params:{n:{label:'n:',min:1,max:40,val:3,step:1},p:{label:'p:',min:0.01,max:0.99,val:0.33,step:0.01}},xmax:P=>P.n.val,pmf:(x,P)=>dbinomJ(x,P.n.val,P.p.val),
  code:(m,k,P)=>{const a=`${P.n.val}, ${String(P.p.val)}`;return m==='eq'?`dbinom(${k}, ${a})`:m==='le'?`pbinom(${k}, ${a})`:`1 - pbinom(${k-1}, ${a})`},
  info:P=>'As barras são p(x) = P(X = x). A escada vermelha soma as barras da esquerda para a direita: F(x) = P(X ≤ x). Ela só sobe, em degraus, e termina em 1.'});
W.poisson=el=>DiscDist(el,{title:'Poisson: contagem de ocorrências com taxa λ',k:4,kmax:40,params:{l:{label:'λ (taxa média):',min:0.5,max:20,val:2,step:0.5}},xmax:P=>Math.max(8,Math.ceil(P.l.val+4*Math.sqrt(P.l.val))),pmf:(x,P)=>dpoisJ(x,P.l.val),
  code:(m,k,P)=>{const a=`lambda = ${String(P.l.val)}`;return m==='eq'?`dpois(${k}, ${a})`:m==='le'?`ppois(${k}, ${a})`:`1 - ppois(${k-1}, ${a})`},
  info:P=>`E(X) = Var(X) = λ = ${fm(P.l.val,1)}. Repare que com λ grande a Poisson fica parecida com um sino.`});

/* ---- Esperança e variância ---- */
W.esperanca=function(el){
  const {c,s,r}=mk(el,'Mude as probabilidades das faces e veja E(X) e Var(X)');
  const w=[1,1,1,1,1,1];const svg=mkSvg(s,180);const ins=[];
  const box=X('div','vctl','',c);for(let f=0;f<6;f++){const i=sl(box,'face '+(f+1)+':',0,10,1,1,v=>{w[f]=v;go()});ins.push(i)}
  btn(c,'Dado honesto',()=>{w.fill(1);ins.forEach(i=>{i.value=1;i.oninput()})});btn(c,'Dado viciado no 6',()=>{[1,1,1,1,1,5].forEach((v,i)=>{w[i]=v;ins[i].value=v;ins[i].oninput()})});
  function go(){svg.innerHTML='';const T=sum(w)||1,p=w.map(v=>v/T),E=sum(p.map((q,i)=>q*(i+1))),V=sum(p.map((q,i)=>q*(i+1-E)**2)),L=60,R=600,B=140,px=x=>L+(R-L)*(x-0.5)/6,mx=Math.max(...p)||1;
    p.forEach((q,i)=>{const h=100*q/mx;S('rect',{x:px(i+1)-28,y:B-h,width:56,height:h,fill:'#2a9d8f'},svg);tx(svg,px(i+1),B-h-4,fm(q,3),{'text-anchor':'middle'});tx(svg,px(i+1),B+16,String(i+1),{'text-anchor':'middle'})});
    S('polygon',{points:`${px(E)},${B+20} ${px(E)-9},${B+38} ${px(E)+9},${B+38}`,fill:'#ff6b6b'},svg);tx(svg,px(E)+14,B+34,'E(X) = '+fm(E,3),{fill:'#ff6b6b'});
    r.innerHTML=`E(X) = Σ x·p(x) = ${p.map((q,i)=>(i+1)+'·'+fm(q,2)).join(' + ')} = <b>${fm(E,3)}</b><br>Var(X) = Σ (x − E)²·p(x) = <b>${fm(V,3)}</b> · desvio padrão = ${fm(Math.sqrt(V),3)}<br><small>A esperança é o ponto de equilíbrio das barras (o triângulo). Não precisa ser um valor possível: num dado honesto é 3,5.</small>`}
  go();
};

/* ---- Uniforme contínua ---- */
W.uniforme=function(el){
  const {c,s,r}=mk(el,'Uniforme U(α, β): probabilidade = área do retângulo');
  let al=50,be=52,a=51.5,b=52;const svg=mkSvg(s,190);
  sl(c,'α:',40,55,50,0.5,v=>{al=v;go()});sl(c,'β:',45,60,52,0.5,v=>{be=v;go()});sl(c,'a:',40,60,51.5,0.1,v=>{a=v;go()});sl(c,'b:',40,60,52,0.1,v=>{b=v;go()});
  function go(){svg.innerHTML='';if(be<=al){r.innerHTML='β precisa ser maior que α.';return}const L=40,R=620,B=150,px=x=>L+(R-L)*(x-40)/20,h=1/(be-al),py=v=>B-100*v/Math.max(h,0.25);
    S('line',{x1:L,x2:R,y1:B,y2:B,stroke:'#6b7389'},svg);for(let x=40;x<=60;x+=2)tx(svg,px(x),B+16,String(x),{'text-anchor':'middle'});
    S('rect',{x:px(al),y:py(h),width:px(be)-px(al),height:B-py(h),fill:'#2a9d8f44',stroke:'#2a9d8f'},svg);
    const lo=Math.max(a,al),hi=Math.min(b,be);if(hi>lo)S('rect',{x:px(lo),y:py(h),width:px(hi)-px(lo),height:B-py(h),fill:'#ffd166aa'},svg);
    tx(svg,px(be)+6,py(h)+4,'altura = 1/(β−α) = '+fm(h,3),{fill:'#cfd5e3'});
    const pr=Math.max(0,hi-lo)*h;r.innerHTML=`P(${fm(a,1)} ≤ X ≤ ${fm(b,1)}) = largura × altura = ${fm(Math.max(0,hi-lo),2)} × ${fm(h,3)} = <b>${fm(pr,4)}</b><br>No R: <code>punif(${b}, ${al}, ${be}) - punif(${a}, ${al}, ${be})</code> · média = (α+β)/2 = ${fm((al+be)/2,2)} · variância = (β−α)²/12 = ${fm((be-al)**2/12,3)}<br><small>Numa variável contínua, a probabilidade é sempre uma ÁREA. A altura sozinha (dunif) não é probabilidade.</small>`}
  go();
};

/* ---- Normal: área entre a e b ---- */
W.normal=function(el){
  const {c,s,r}=mk(el,'Normal N(μ, σ²): probabilidade = área sob a curva');
  let mu=120,sg=5,a=110,b=129,mode='le';const svg=mkSvg(s,210);
  sl(c,'μ:',50,150,120,1,v=>{mu=v;go()});sl(c,'σ:',1,30,5,0.5,v=>{sg=v;go()});sl(c,'a:',40,200,110,0.5,v=>{a=v;go()});sl(c,'b:',40,200,129,0.5,v=>{b=v;go()});
  const mb=X('div','vctl','',c.parentNode);c.parentNode.insertBefore(mb,s);
  [['le','P(X ≤ b)'],['ge','P(X ≥ a)'],['ab','P(a ≤ X ≤ b)']].forEach(([m,l])=>btn(mb,l,()=>{mode=m;go()}));
  function go(){[...mb.children].forEach((x,i)=>x.classList.toggle('on',['le','ge','ab'][i]===mode));svg.innerHTML='';const lo=mu-4*sg,hi=mu+4*sg,L=30,R=620,B=170,px=x=>L+(R-L)*(x-lo)/(hi-lo),f=x=>dnormJ(x,mu,sg),py=v=>B-140*v/f(mu);
    const A0=mode==='ge'?a:mode==='ab'?a:lo,B0=mode==='le'?b:mode==='ab'?b:hi;
    if(B0>A0)S('path',{d:areaD(f,Math.max(lo,A0),Math.min(hi,B0),px,py,B),fill:'#ffd166aa'},svg);
    S('path',{d:curveD(f,lo,hi,px,py),fill:'none',stroke:'#2a9d8f','stroke-width':2.5},svg);S('line',{x1:L,x2:R,y1:B,y2:B,stroke:'#6b7389'},svg);
    for(let i=-3;i<=3;i++){const x=mu+i*sg;tx(svg,px(x),B+15,fm(x,1),{'text-anchor':'middle'});tx(svg,px(x),B+30,'z='+i,{'text-anchor':'middle',fill:'#9aa1b4'})}
    const za=(a-mu)/sg,zb=(b-mu)/sg;let pr,code,zt;
    if(mode==='le'){pr=pnormJ(b,mu,sg);code=`pnorm(${b}, mean = ${mu}, sd = ${sg})`;zt=`z = (${b} − ${mu}) / ${sg} = ${fm(zb,2)} → P(Z ≤ ${fm(zb,2)})`}
    if(mode==='ge'){pr=1-pnormJ(a,mu,sg);code=`1 - pnorm(${a}, mean = ${mu}, sd = ${sg})`;zt=`z = (${a} − ${mu}) / ${sg} = ${fm(za,2)} → 1 − P(Z ≤ ${fm(za,2)})`}
    if(mode==='ab'){pr=Math.max(0,pnormJ(b,mu,sg)-pnormJ(a,mu,sg));code=`pnorm(${b}, ${mu}, ${sg}) - pnorm(${a}, ${mu}, ${sg})`;zt=`P(${fm(za,2)} ≤ Z ≤ ${fm(zb,2)})`}
    r.innerHTML=`<b>Probabilidade = ${nf(pr)}</b> (área amarela)<br>Padronizando: ${zt}<br>No R: <code>${code}</code><br><small>O R pede o DESVIO PADRÃO (sd), não a variância: N(120, 25) → sd = 5.</small>`}
  go();
};

/* ---- d, p, q, r ---- */
W.dpqr=function(el){
  const {c,s,r}=mk(el,'O que cada função faz (normal padrão N(0, 1))');
  let f='p',x=1.0,p=0.975,pts=[];const svg=mkSvg(s,200);
  const mb=X('div','vctl','',c);[['d','dnorm(x): altura'],['p','pnorm(q): área à esquerda'],['q','qnorm(p): ponto de corte'],['r','rnorm(n): sorteio']].forEach(([k,l])=>btn(mb,l,()=>{f=k;if(k==='r')pts=normals(30,Math.floor(Math.random()*1e6));go()}));
  sl(c,'x ou q:',-3.5,3.5,1,0.05,v=>{x=v;go()});sl(c,'p:',0.01,0.99,0.975,0.005,v=>{p=v;go()});
  function go(){[...mb.children].forEach(b=>b.classList.toggle('on',b.textContent.startsWith(f+'norm')));svg.innerHTML='';const L=30,R=620,B=165,px=v=>L+(R-L)*(v+4)/8,py=v=>B-140*v/dnormJ(0);
    if(f==='p')S('path',{d:areaD(dnormJ,-4,x,px,py,B),fill:'#ffd166aa'},svg);
    if(f==='q'){const q=qnormJ(p);S('path',{d:areaD(dnormJ,-4,q,px,py,B),fill:'#ffd16666'},svg);S('line',{x1:px(q),x2:px(q),y1:B,y2:py(dnormJ(q))-10,stroke:'#ff6b6b','stroke-width':3},svg)}
    S('path',{d:curveD(dnormJ,-4,4,px,py),fill:'none',stroke:'#2a9d8f','stroke-width':2.5},svg);S('line',{x1:L,x2:R,y1:B,y2:B,stroke:'#6b7389'},svg);
    for(let i=-3;i<=3;i++)tx(svg,px(i),B+16,String(i),{'text-anchor':'middle'});
    if(f==='d'){S('line',{x1:px(x),x2:px(x),y1:B,y2:py(dnormJ(x)),stroke:'#ff6b6b','stroke-width':3},svg);S('circle',{cx:px(x),cy:py(dnormJ(x)),r:5,fill:'#ff6b6b'},svg)}
    if(f==='r')pts.forEach(v=>S('line',{x1:px(v),x2:px(v),y1:B-14,y2:B,stroke:'#ff6b6b','stroke-width':2},svg));
    r.innerHTML={d:`<code>dnorm(${x})</code> = <b>${nf(dnormJ(x))}</b>: a ALTURA da curva em x (linha vermelha). Não é probabilidade.`,p:`<code>pnorm(${x})</code> = <b>${nf(pnormJ(x))}</b>: a ÁREA à esquerda de q, ou seja, P(Z ≤ ${fm(x,2)}). É o valor da tabela da normal.`,q:`<code>qnorm(${p})</code> = <b>${nf(qnormJ(p),3)}</b>: o ponto que deixa ${fm(p*100,1)}% da área à esquerda. É o inverso do pnorm (de área para ponto).`,r:`<code>rnorm(30)</code>: 30 valores sorteados (tracinhos vermelhos). Repare que caem mais perto do centro, onde a curva é mais alta. Clique de novo para outro sorteio.`}[f]+'<br><small>O mesmo padrão vale para todas as distribuições: dbinom/pbinom/qbinom/rbinom, dpois..., dunif..., dt..., dchisq...</small>'}
  go();
};

/* ---- Teorema do Limite Central ---- */
W.tlc=function(el){
  const {c,s,r}=mk(el,'Médias de muitas amostras formam um sino');
  const pops={'Uniforme (0 a 10)':{g:R=>10*R(),mu:5,sd:10/Math.sqrt(12)},'Assimétrica (exponencial, média 2)':{g:R=>-2*Math.log(1-R()),mu:2,sd:2},'Poisson (λ = 3)':{g:R=>{let L=Math.exp(-3),k=0,p=1;do{k++;p*=R()}while(p>L);return k-1},mu:3,sd:Math.sqrt(3)},'Dois picos (bimodal)':{g:R=>R()<0.5?2+R():8+R(),mu:5.5,sd:Math.sqrt(9.0+1/12)}};
  let pop='Assimétrica (exponencial, média 2)',n=2,meds=[];const svg=mkSvg(s,260);
  const mb=X('div','vctl','',c);Object.keys(pops).forEach(k=>btn(mb,k,()=>{pop=k;meds=[];go()}));
  sl(c,'Tamanho de cada amostra (n):',1,60,2,1,v=>{n=v;meds=[];go()});
  btn(c,'🎲 Sortear 1000 amostras',()=>{const R=Math.random,P=pops[pop];meds=[];for(let i=0;i<1000;i++){let s2=0;for(let j=0;j<n;j++)s2+=P.g(R);meds.push(s2/n)}go()});
  function go(){[...mb.children].forEach(b=>b.classList.toggle('on',b.textContent===pop));svg.innerHTML='';const P=pops[pop],R=Math.random;
    const popS=[];const rr=rng(5);for(let i=0;i<3000;i++)popS.push(P.g(rr));const lo=Math.min(...popS),hi=Math.max(...popS);
    const e1=evenEdges(lo,hi,30),c1=bins(popS,e1),m1=Math.max(...c1);tx(svg,8,14,'População (cada valor individual):',{fill:'#9aa1b4'});
    c1.forEach((v,i)=>{const x=30+590*(e1[i]-lo)/(hi-lo),w=590*(e1[i+1]-e1[i])/(hi-lo),h=70*v/m1;S('rect',{x,y:96-h,width:Math.max(1,w-1),height:h,fill:'#6b7389'},svg)});
    tx(svg,8,122,meds.length?`Distribuição das 1000 médias (n = ${n}) e a normal prevista pelo TLC:`:'Clique em “Sortear 1000 amostras”.',{fill:'#9aa1b4'});
    if(meds.length){const e2=evenEdges(lo,hi,60),c2=bins(meds,e2),w2=(hi-lo)/60,sdm=P.sd/Math.sqrt(n),peak=dnormJ(P.mu,P.mu,sdm)*1000*w2,m2=Math.max(Math.max(...c2),peak);
      c2.forEach((v,i)=>{const x=30+590*(e2[i]-lo)/(hi-lo),w=590*w2/(hi-lo),h=110*v/m2;S('rect',{x,y:245-h,width:Math.max(1,w-1),height:h,fill:'#2a9d8f'},svg)});
      S('path',{d:curveD(x=>dnormJ(x,P.mu,sdm)*1000*w2,lo,hi,x=>30+590*(x-lo)/(hi-lo),y=>245-110*y/m2,300),fill:'none',stroke:'#ff6b6b','stroke-width':2},svg);
      r.innerHTML=`Média das médias = <b>${fm(mean(meds),3)}</b> (μ = ${fm(P.mu,2)}) · desvio das médias = <b>${fm(sdev(meds),3)}</b> (σ/√n = ${fm(sdm,3)})<br><small>Com n pequeno, as médias ainda lembram a população. Aumente n (por exemplo, 30): o histograma vira um sino e fica mais estreito, não importa o formato da população.</small>`}
    else r.innerHTML='Escolha uma população, um n e sorteie.'}
  go();
};

/* ---- t de Student ---- */
W.tdist=function(el){
  const {c,s,r}=mk(el,'t de Student × normal: mude os graus de liberdade');
  let v=3;const svg=mkSvg(s,200);sl(c,'Graus de liberdade (n − 1):',1,60,3,1,x=>{v=x;go()});
  function go(){svg.innerHTML='';const L=30,R=620,B=170,px=x=>L+(R-L)*(x+5)/10,py=y=>B-150*y/dnormJ(0);
    S('path',{d:curveD(dnormJ,-5,5,px,py),fill:'none',stroke:'#9aa1b4','stroke-width':2,'stroke-dasharray':'6 4'},svg);
    S('path',{d:curveD(x=>dtJ(x,v),-5,5,px,py),fill:'none',stroke:'#9d4edd','stroke-width':3},svg);S('line',{x1:L,x2:R,y1:B,y2:B,stroke:'#6b7389'},svg);
    for(let i=-4;i<=4;i++)tx(svg,px(i),B+16,String(i),{'text-anchor':'middle'});
    const q=qtJ(0.975,v);[q,-q].forEach(x=>S('line',{x1:px(x),x2:px(x),y1:B,y2:B-40,stroke:'#9d4edd','stroke-width':2},svg));[1.96,-1.96].forEach(x=>S('line',{x1:px(x),x2:px(x),y1:B,y2:B-25,stroke:'#9aa1b4','stroke-width':2},svg));
    tx(svg,R,18,'roxo: t com '+v+' gl · tracejado: normal padrão',{'text-anchor':'end'});
    r.innerHTML=`Valor crítico para 95% de confiança: <b>t = ${fm(q,3)}</b> (<code>qt(0.975, df = ${v})</code>) contra z = 1,96 da normal.<br><small>Com poucos graus de liberdade, a t tem caudas mais "pesadas": o intervalo fica mais largo para compensar a incerteza de estimar σ por s. Com muitos gl (n grande), a t praticamente vira a normal.</small>`}
  go();
};

/* ---- Intervalos de confiança simulados ---- */
W.icsim=function(el){
  const {c,s,r}=mk(el,'Gere vários intervalos: quantos acertam o p verdadeiro?');
  let n=100,conf=0.95,ics=[],tot=[0,0];const p=0.5;const svg=mkSvg(s,260);
  sl(c,'n (tamanho de cada amostra):',20,1000,100,10,v=>{n=v});
  const mb=X('div','vctl','',c);[0.90,0.95,0.99].forEach(k=>btn(mb,fm(k*100,0)+'%',()=>{conf=k;[...mb.children].forEach(b=>b.classList.toggle('on',b.textContent===fm(k*100,0)+'%'))}));mb.children[1].classList.add('on');
  btn(c,'Gerar 20 intervalos',()=>gera(20));btn(c,'Gerar 100',()=>gera(100));
  function gera(k){const z=qnormJ(1-(1-conf)/2);ics=[];for(let i=0;i<k;i++){let x=0;for(let j=0;j<n;j++)if(Math.random()<p)x++;const ph=x/n,E=z*Math.sqrt(ph*(1-ph)/n);ics.push([ph-E,ph+E,ph]);tot[1]++;if(ph-E<=p&&p<=ph+E)tot[0]++}go()}
  function go(){svg.innerHTML='';const L=40,R=620,px=x=>L+(R-L)*(x-0.25)/0.5;S('line',{x1:px(p),x2:px(p),y1:4,y2:240,stroke:'#ffd166','stroke-width':2,'stroke-dasharray':'5 4'},svg);
    [0.3,0.4,0.5,0.6,0.7].forEach(x=>tx(svg,px(x),255,fm(x,1),{'text-anchor':'middle'}));
    const h=Math.min(11,232/Math.max(ics.length,1));let ok=0;ics.forEach((ic,i)=>{const hit=ic[0]<=p&&p<=ic[1];if(hit)ok++;const y=8+i*h*1.0;S('line',{x1:px(Math.max(0.25,ic[0])),x2:px(Math.min(0.75,ic[1])),y1:y,y2:y,stroke:hit?'#2a9d8f':'#ff6b6b','stroke-width':Math.max(1.5,h*0.5)},svg);S('circle',{cx:px(ic[2]),cy:y,r:Math.max(1.5,h*0.3),fill:'#cfd5e3'},svg)});
    r.innerHTML=ics.length?`Nesta rodada: <b>${ok} de ${ics.length}</b> intervalos contêm p = 0,5 (${fm(ok/ics.length*100,0)}%). No total: ${tot[0]} de ${tot[1]} (${fm(tot[0]/tot[1]*100,1)}%).<br><small>Cada linha é o IC de uma amostra diferente; os vermelhos "erraram". O nível de confiança (${fm(conf*100,0)}%) é a taxa de acerto do MÉTODO a longo prazo, não a chance de um intervalo específico estar certo. Aumente n: as linhas ficam mais curtas.</small>`:'Clique em “Gerar 20 intervalos”.'}
  go();
};

/* ---- Margem de erro ---- */
W.margem=function(el){
  const {c,s,r}=mk(el,'Margem de erro de uma pesquisa (proporção)');
  let n=280,ph=0.44,conf=0.95,Ed=0.02;
  sl(c,'n:',30,5000,280,10,v=>{n=v;go()});sl(c,'p̂:',0.05,0.95,0.44,0.01,v=>{ph=v;go()});
  const mb=X('div','vctl','',c);[0.90,0.95,0.99].forEach(k=>btn(mb,fm(k*100,0)+'%',()=>{conf=k;go()}));
  sl(c,'Margem desejada (pontos %):',0.5,10,2,0.5,v=>{Ed=v/100;go()});
  const svg=mkSvg(s,70);
  function go(){[...mb.children].forEach(b=>b.classList.toggle('on',b.textContent===fm(conf*100,0)+'%'));const z=qnormJ(1-(1-conf)/2),E=z*Math.sqrt(ph*(1-ph)/n);svg.innerHTML='';
    const L=30,R=620,px=x=>L+(R-L)*x;S('line',{x1:L,x2:R,y1:40,y2:40,stroke:'#6b7389'},svg);S('rect',{x:px(Math.max(0,ph-E)),y:30,width:px(Math.min(1,ph+E))-px(Math.max(0,ph-E)),height:20,fill:'#9d4edd88',stroke:'#9d4edd'},svg);S('circle',{cx:px(ph),cy:40,r:5,fill:'#ffd166'},svg);[0,0.25,0.5,0.75,1].forEach(x=>tx(svg,px(x),66,fm(x*100,0)+'%',{'text-anchor':'middle'}));
    const nn=Math.ceil(z*z*0.25/(Ed*Ed));
    r.innerHTML=`E = z·√(p̂(1−p̂)/n) = ${fm(z,3)} × √(${fm(ph,2)} × ${fm(1-ph,2)} / ${n}) = <b>${fm(E*100,1)} pontos percentuais</b><br>Intervalo: ${fm((ph-E)*100,1)}% a ${fm((ph+E)*100,1)}%<br>Para uma margem de ${fm(Ed*100,1)} pontos com ${fm(conf*100,0)}% de confiança (no pior caso, p = 0,5), seriam necessárias cerca de <b>${nn.toLocaleString('pt-BR')}</b> entrevistas (n = z²·0,25 / E²).<br><small>Para cortar a margem pela metade, é preciso QUADRUPLICAR a amostra.</small>`}
  go();
};

/* ---- Qui-quadrado ---- */
W.chi=function(el){
  const {c,s,r}=mk(el,'Distribuição qui-quadrado e os dois valores críticos do IC da variância');
  let k=21;const svg=mkSvg(s,200);sl(c,'Graus de liberdade (n − 1):',1,60,21,1,v=>{k=v;go()});
  function go(){svg.innerHTML='';const hi=k+5*Math.sqrt(2*k)+5,L=30,R=620,B=170,px=x=>L+(R-L)*x/hi,f=x=>dchiJ(x,k);let mx=0;for(let i=1;i<=200;i++)mx=Math.max(mx,f(hi*i/200));const py=y=>B-150*y/mx;
    const qE=qchiJ(0.025,k),qD=qchiJ(0.975,k);
    S('path',{d:areaD(f,0.0001,qE,px,py,B),fill:'#ff6b6b88'},svg);S('path',{d:areaD(f,qD,hi,px,py,B),fill:'#ff6b6b88'},svg);S('path',{d:areaD(f,qE,qD,px,py,B),fill:'#9d4edd33'},svg);
    S('path',{d:curveD(f,0.0001,hi,px,py,300),fill:'none',stroke:'#9d4edd','stroke-width':2.5},svg);S('line',{x1:L,x2:R,y1:B,y2:B,stroke:'#6b7389'},svg);
    [qE,qD].forEach((q,i)=>tx(svg,px(q),B+16,(i?'χ²D = ':'χ²E = ')+fm(q,2),{'text-anchor':'middle',fill:'#ff9b9b'}));
    r.innerHTML=`χ²E = <code>qchisq(0.025, ${k})</code> = <b>${fm(qE,3)}</b> · χ²D = <code>qchisq(0.975, ${k})</code> = <b>${fm(qD,3)}</b><br>IC 95% para σ²: ( (n−1)s² / ${fm(qD,2)} ; (n−1)s² / ${fm(qE,2)} )<br><small>A curva não é simétrica (cauda longa à direita) e só tem valores positivos, como uma variância. Por isso os dois valores críticos são diferentes e o intervalo não é "estimativa ± margem". Com muitos gl, ela vai ficando simétrica.</small>`}
  go();
};

/* ---- Hipóteses nula e alternativa ---- */
W.hipoteses=function(el){
  const {c,s,r}=mk(el,'Clique numa afirmação e monte H0 e H1');
  const L=[['A maioria dos trabalhadores consegue emprego por amigos.','p > 0,5','p ≤ 0,5','p = 0,5','p > 0,5','unilateral à direita'],['O peso médio dos passageiros é no máximo 195 lb.','μ ≤ 195','μ > 195','μ = 195','μ > 195','unilateral à direita'],['A temperatura média do corpo não é igual a 37 °C.','μ ≠ 37','μ = 37','μ = 37','μ ≠ 37','bilateral'],['A nova máquina tem desvio padrão menor que 0,051 oz.','σ < 0,051','σ ≥ 0,051','σ = 0,051','σ < 0,051','unilateral à esquerda'],['Metade dos bebês nascidos são meninas.','p = 0,5','p ≠ 0,5','p = 0,5','p ≠ 0,5','bilateral'],['As balas pesam, em média, mais que 0,8535 g.','μ > 0,8535','μ ≤ 0,8535','μ = 0,8535','μ > 0,8535','unilateral à direita']];
  L.forEach(x=>btn(c,x[0],()=>{[...c.children].forEach(b=>b.classList.toggle('on',b.textContent===x[0]));r.innerHTML=`<table class="tb"><tr><th>1. Afirmação em símbolos</th><td>${x[1]}</td></tr><tr><th>2. O que vale se ela for falsa</th><td>${x[2]}</td></tr><tr><th>H0 (sempre com =)</th><td><b>${x[3]}</b></td></tr><tr><th>H1 (o lado sem igualdade)</th><td><b>${x[4]}</b></td></tr><tr><th>Tipo de teste</th><td>${x[5]}</td></tr></table><small>No R, o tipo vira o argumento alternative: ≠ → "two.sided", &lt; → "less", &gt; → "greater". Repare: a afirmação pode estar em H0 ou em H1.</small>`}));
  r.innerHTML='<small>Regra: H1 é a expressão que NÃO tem igualdade (&lt;, &gt; ou ≠); H0 é "parâmetro = valor".</small>';
};

/* ---- Região crítica e valor-p ---- */
W.regiao=function(el,foco){
  const {c,s,r}=mk(el,foco==='p'?'Valor-p: a área "tão ou mais extrema" que a sua estatística':'Região crítica: onde a estatística de teste nos faz rejeitar H0');
  let tipo='dir',alfa=0.05,z=1.2;const svg=mkSvg(s,210);
  const mb=X('div','vctl','',c);[['esq','H1: < (esquerda)'],['bi','H1: ≠ (bilateral)'],['dir','H1: > (direita)']].forEach(([k,l])=>btn(mb,l,()=>{tipo=k;go()}));
  sl(c,'α:',0.01,0.10,0.05,0.01,v=>{alfa=v;go()});sl(c,'Estatística z observada:',-4,4,1.2,0.05,v=>{z=v;go()});
  function go(){[...mb.children].forEach((b,i)=>b.classList.toggle('on',['esq','bi','dir'][i]===tipo));svg.innerHTML='';const L=30,R=620,B=165,px=x=>L+(R-L)*(x+4)/8,py=y=>B-140*y/dnormJ(0);
    const zc=tipo==='bi'?qnormJ(1-alfa/2):qnormJ(1-alfa);
    const crit=tipo==='dir'?[[zc,4]]:tipo==='esq'?[[-4,-zc]]:[[-4,-zc],[zc,4]];
    const pv=tipo==='dir'?1-pnormJ(z):tipo==='esq'?pnormJ(z):2*(1-pnormJ(Math.abs(z)));
    const pr=tipo==='dir'?[[z,4]]:tipo==='esq'?[[-4,z]]:[[-4,-Math.abs(z)],[Math.abs(z),4]];
    pr.forEach(([a,b])=>{if(b>a)S('path',{d:areaD(dnormJ,a,b,px,py,B),fill:'#4aa3ff55',stroke:'#4aa3ff','stroke-width':2},svg)});
    crit.forEach(([a,b])=>S('path',{d:areaD(dnormJ,a,b,px,py,B),fill:'#ff6b6bb0'},svg));
    S('path',{d:curveD(dnormJ,-4,4,px,py),fill:'none',stroke:'#cfd5e3','stroke-width':2},svg);S('line',{x1:L,x2:R,y1:B,y2:B,stroke:'#6b7389'},svg);
    for(let i=-3;i<=3;i++)tx(svg,px(i),B+16,String(i),{'text-anchor':'middle'});
    S('line',{x1:px(z),x2:px(z),y1:B+2,y2:22,stroke:'#ffd166','stroke-width':3},svg);tx(svg,px(z),16,'z = '+fm(z,2),{'text-anchor':'middle',fill:'#ffd166'});
    const rej=pv<=alfa;
    r.innerHTML=`<span style="color:#ff9b9b">■</span> região crítica (área total α = ${fm(alfa,2)}): valor crítico = <b>${tipo==='esq'?'−':tipo==='bi'?'±':''}${fm(zc,3)}</b> (<code>qnorm(${tipo==='bi'?fm(1-alfa/2,3).replace(',','.'):fm(1-alfa,2).replace(',','.')})</code>)<br><span style="color:#4aa3ff">■</span> valor-p = <b>${nf(pv)}</b> (<code>${tipo==='dir'?'1 - pnorm(z)':tipo==='esq'?'pnorm(z)':'2 * (1 - pnorm(abs(z)))'}</code>)<br><b>${rej?'✅ Rejeitamos H0':'❌ Não rejeitamos H0'}</b>: ${rej?`a estatística caiu na região crítica, e o valor-p (${nf(pv)}) ≤ α.`:`a estatística ficou fora da região crítica, e o valor-p (${nf(pv)}) > α.`}<br><small>Os dois métodos (tradicional e valor-p) sempre levam à mesma decisão.</small>`}
  go();
};
W.valorp=el=>W.regiao(el,'p');

/* ---- Erros tipo I e II ---- */
W.erros=function(el){
  const {c,s,r}=mk(el,'Erro tipo I (α) e erro tipo II (β): um puxa o outro');
  let alfa=0.05,ef=2;const svg=mkSvg(s,210);
  sl(c,'α:',0.01,0.20,0.05,0.01,v=>{alfa=v;go()});sl(c,'Distância real entre H0 e a verdade (efeito, em erros padrão):',0,4,2,0.1,v=>{ef=v;go()});
  function go(){svg.innerHTML='';const L=30,R=620,B=165,px=x=>L+(R-L)*(x+3.5)/(ef+7),py=y=>B-140*y/dnormJ(0);const zc=qnormJ(1-alfa),f1=x=>dnormJ(x,ef,1);
    S('path',{d:areaD(dnormJ,zc,ef+3.5,px,py,B),fill:'#ff6b6b99'},svg);S('path',{d:areaD(f1,-3.5,zc,px,py,B),fill:'#ffb34788'},svg);
    S('path',{d:curveD(dnormJ,-3.5,ef+3.5,px,py),fill:'none',stroke:'#cfd5e3','stroke-width':2},svg);S('path',{d:curveD(f1,-3.5,ef+3.5,px,py),fill:'none',stroke:'#2a9d8f','stroke-width':2.5},svg);
    S('line',{x1:px(zc),x2:px(zc),y1:B,y2:14,stroke:'#ffd166','stroke-width':2,'stroke-dasharray':'5 4'},svg);S('line',{x1:L,x2:R,y1:B,y2:B,stroke:'#6b7389'},svg);
    tx(svg,px(0),py(dnormJ(0))-6,'se H0 for verdade',{'text-anchor':'middle'});tx(svg,px(ef),py(dnormJ(0))+14,'se H1 for verdade',{'text-anchor':'middle',fill:'#2a9d8f'});
    const beta=pnormJ(zc,ef,1);
    r.innerHTML=`<span style="color:#ff6b6b">■</span> <b>α = ${fm(alfa,2)}</b>: rejeitar H0 quando ela é verdadeira (erro tipo I) · <span style="color:#ffb347">■</span> <b>β = ${fm(beta,3)}</b>: não rejeitar H0 quando ela é falsa (erro tipo II) · poder = 1 − β = ${fm(1-beta,3)}<br><small>Diminuir α (ser mais exigente) aumenta β. Com um efeito real maior (ou uma amostra maior), as curvas se separam e β cai. Exemplo: concluir que um remédio funciona quando não funciona é tipo I; deixar de reconhecer um remédio que funciona é tipo II.</small>`}
  go();
};

/* ===== NOVOS INICIO ===== */

/* ===================== Módulo III em diante: comparação de populações ===================== */
/* funções acumuladas exatas (gama e beta incompletas regularizadas) */
function gincP(a,x){if(x<=0)return 0;if(x<a+1){let ap=a,sm=1/a,del=sm;for(let i=0;i<500;i++){ap++;del*=x/ap;sm+=del;if(Math.abs(del)<Math.abs(sm)*1e-14)break}return sm*Math.exp(-x+a*Math.log(x)-lgam(a))}
  let b=x+1-a,cc=1e300,d=1/b,h=d;for(let i=1;i<500;i++){const an=-i*(i-a);b+=2;d=an*d+b;if(Math.abs(d)<1e-300)d=1e-300;cc=b+an/cc;if(Math.abs(cc)<1e-300)cc=1e-300;d=1/d;const del=d*cc;h*=del;if(Math.abs(del-1)<1e-14)break}return 1-Math.exp(-x+a*Math.log(x)-lgam(a))*h}
function betacf(a,b,x){let qab=a+b,qap=a+1,qam=a-1,c=1,d=1-qab*x/qap;if(Math.abs(d)<1e-300)d=1e-300;d=1/d;let h=d;for(let m=1;m<=500;m++){const m2=2*m;let aa=m*(b-m)*x/((qam+m2)*(a+m2));d=1+aa*d;if(Math.abs(d)<1e-300)d=1e-300;c=1+aa/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;h*=d*c;aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2));d=1+aa*d;if(Math.abs(d)<1e-300)d=1e-300;c=1+aa/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;const del=d*c;h*=del;if(Math.abs(del-1)<1e-14)break}return h}
function ibeta(x,a,b){if(x<=0)return 0;if(x>=1)return 1;const bt=Math.exp(lgam(a+b)-lgam(a)-lgam(b)+a*Math.log(x)+b*Math.log(1-x));return x<(a+1)/(a+b+2)?bt*betacf(a,b,x)/a:1-bt*betacf(b,a,1-x)/b}
const pchiX=(x,k)=>gincP(k/2,x/2);
function qbis(F,lo,hi,p){for(let i=0;i<80;i++){const m=(lo+hi)/2;if(F(m)<p)lo=m;else hi=m}return (lo+hi)/2}
const qchiX=(p,k)=>qbis(x=>pchiX(x,k),0,k+20*Math.sqrt(2*k)+40,p);
const ptX=(t,v)=>{const x=v/(v+t*t),ib=ibeta(x,v/2,0.5);return t>=0?1-ib/2:ib/2};
const qtX=(p,v)=>qbis(t=>ptX(t,v),-60,60,p);
const dfJ=(x,m,n)=>x<=0?0:Math.exp(lgam((m+n)/2)-lgam(m/2)-lgam(n/2)+(m/2)*Math.log(m/n)+(m/2-1)*Math.log(x)-((m+n)/2)*Math.log(1+m*x/n));
const pfJ=(x,m,n)=>x<=0?0:ibeta(m*x/(m*x+n),m/2,n/2);
const qfJ=(p,m,n)=>qbis(x=>pfJ(x,m,n),0,1000,p);
const fp=p=>p<0.0001?'&lt; 0,0001':fm(p,4);
function trow(par,cells,head){const tr=X('tr','',null,par);cells.forEach(c=>X(head?'th':'td','',c,tr));return tr}

/* ---- Distribuição F ---- */
W.fdist=function(el){
  const {c,s,r}=mk(el,'Distribuição F: mude os graus de liberdade e a razão observada');
  let m=19,n=19,f=2.5,alfa=0.05;const svg=mkSvg(s,210);
  sl(c,'gl do numerador (m):',2,60,19,1,v=>{m=v;go()});sl(c,'gl do denominador (n):',2,60,19,1,v=>{n=v;go()});
  sl(c,'F observado (razão das variâncias):',0.1,6,2.5,0.05,v=>{f=v;go()});
  const mb=X('div','vctl','',c);[0.01,0.05,0.10].forEach(a=>btn(mb,'α = '+fm(a*100,0)+'%',()=>{alfa=a;go()}));
  function go(){[...mb.children].forEach((b,i)=>b.classList.toggle('on',[0.01,0.05,0.10][i]===alfa));svg.innerHTML='';
    const L=30,R=620,B=175,hi=6,px=x=>L+(R-L)*x/hi,g=x=>dfJ(x,m,n);let mx=0;for(let i=1;i<=240;i++)mx=Math.max(mx,g(hi*i/240));const py=y=>B-150*y/mx;
    const qc=qfJ(1-alfa,m,n),pr=1-pfJ(f,m,n),pb=2*Math.min(pr,1-pr);
    if(qc<hi)S('path',{d:areaD(g,qc,hi,px,py,B),fill:'#ff6b6b99'},svg);
    if(f<hi)S('path',{d:areaD(g,f,hi,px,py,B),fill:'#4aa3ff55',stroke:'#4aa3ff'},svg);
    S('path',{d:curveD(g,0.01,hi,px,py,300),fill:'none',stroke:'#00c2a8','stroke-width':3},svg);S('line',{x1:L,x2:R,y1:B,y2:B,stroke:'#6b7389'},svg);
    for(let i=0;i<=6;i++)tx(svg,px(i),B+16,String(i),{'text-anchor':'middle'});
    S('line',{x1:px(1),x2:px(1),y1:B,y2:20,stroke:'#9aa1b4','stroke-dasharray':'4 4'},svg);tx(svg,px(1),14,'1 = variâncias iguais',{'text-anchor':'middle',fill:'#9aa1b4'});
    S('line',{x1:px(f),x2:px(f),y1:B+2,y2:40,stroke:'#ffd166','stroke-width':3},svg);tx(svg,Math.min(px(f),560),34,'F = '+fm(f,2),{'text-anchor':'middle',fill:'#ffd166'});
    r.innerHTML=`<span style="color:#ff9b9b">■</span> valor crítico (cauda direita, α = ${fm(alfa*100,0)}%): <b>${fm(qc,3)}</b> (<code>qf(${1-alfa}, ${m}, ${n})</code>)<br><span style="color:#4aa3ff">■</span> P(F &gt; ${fm(f,2)}) = <b>${fp(pr)}</b> (<code>pf(${f}, ${m}, ${n}, lower.tail = FALSE)</code>) · valor-p bilateral = 2 × mín = <b>${fp(pb)}</b><br>${pb<alfa?'➡️ Rejeita H₀: as variâncias parecem diferentes.':'➡️ Não rejeita H₀: a razão é compatível com variâncias iguais.'}<br><small>Aumente m e n: a curva se concentra perto de 1 e até razões como 1,5 já ficam "raras". Com poucos graus de liberdade, a razão pode passar de 3 só por acaso.</small>`}
  go();
};

/* ---- Teste de aderência ---- */
W.chiader=function(el){
  const {c,s,r}=mk(el,'Teste de aderência: os 4 sabores vendem igual? Mude as vendas');
  const nomes=['🍫 chocolate','🍓 morango','🍋 limão','🍦 baunilha'];let O=[80,55,20,45];
  O.forEach((v,i)=>sl(c,nomes[i]+':',0,120,v,1,x=>{O[i]=x;go()}));
  const svg=mkSvg(s,190);
  function go(){svg.innerHTML='';const n=sum(O),E=n/4,k=4;const q=sum(O.map(o=>E?(o-E)**2/E:0)),p=1-pchiX(q,k-1);
    const L=60,B=160,mx=Math.max(...O,E,1);O.forEach((o,i)=>{const x=L+i*140;S('rect',{x:x,y:B-130*o/mx,width:44,height:130*o/mx,fill:'#ff8c42'},svg);S('rect',{x:x+50,y:B-130*E/mx,width:44,height:130*E/mx,fill:'#9aa1b4'},svg);tx(svg,x+47,B+16,nomes[i],{'text-anchor':'middle'});tx(svg,x+22,B-130*o/mx-4,String(o),{'text-anchor':'middle',fill:'#ffd166'});});
    tx(svg,620,14,'laranja: observado · cinza: esperado (n ÷ 4)',{'text-anchor':'end'});
    r.innerHTML=`n = ${n} · esperado por sabor E = ${fm(E,1)}<br>χ² = Σ (O − E)² / E = ${O.map(o=>`(${o} − ${fm(E,1)})²/${fm(E,1)}`).join(' + ')} = <b>${fm(q,3)}</b><br>gl = k − 1 = 3 · valor-p = P(χ²₃ &gt; ${fm(q,2)}) = <b>${fp(p)}</b> → ${p<0.05?'rejeita H₀: os sabores não vendem igual.':'não rejeita H₀: pode ser que vendam igual.'}<br><small>Deixe as quatro barras laranja da mesma altura: o χ² vai a 0. Cada classe contribui com (O − E)²/E: diferenças grandes pesam MUITO, porque são elevadas ao quadrado.</small>`}
  go();
};

/* ---- Tabela 2x2: independência / homogeneidade ---- */
W.chiind=function(el){
  const {c,s,r}=mk(el,'Tabela 2×2: mude as contagens e veja os esperados e o χ²');
  let a=15,b=20,cc=25,d=40,yates=false;
  sl(c,'Vacinado e infectado:',0,80,15,1,v=>{a=v;go()});sl(c,'Vacinado e não infectado:',0,80,20,1,v=>{b=v;go()});
  sl(c,'Não vacinado e infectado:',0,80,25,1,v=>{cc=v;go()});sl(c,'Não vacinado e não infectado:',0,80,40,1,v=>{d=v;go()});
  const yb=btn(c,'Correção de Yates: desligada',()=>{yates=!yates;go()});
  const box=X('div','',null,s);
  function go(){yb.textContent='Correção de Yates: '+(yates?'ligada':'desligada');yb.classList.toggle('on',yates);
    const O=[[a,b],[cc,d]],n=a+b+cc+d,rs=[a+b,cc+d],cs=[a+cc,b+d];
    if(!n||rs.includes(0)||cs.includes(0)){box.innerHTML='';r.innerHTML='Alguma linha ou coluna ficou zerada: não dá para calcular.';return}
    const E=[[rs[0]*cs[0]/n,rs[0]*cs[1]/n],[rs[1]*cs[0]/n,rs[1]*cs[1]/n]];let q=0,minE=1e9;
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){const dlt=Math.abs(O[i][j]-E[i][j])-(yates?0.5:0);q+=Math.max(0,dlt)**2/E[i][j];minE=Math.min(minE,E[i][j])}
    const p=1-pchiX(q,1);
    box.innerHTML=`<table class="tb"><tr><th></th><th>Infectado</th><th>Não infectado</th><th>Total</th></tr><tr><th>Vacinado</th><td><b>${a}</b> <span style="color:#4aa3ff">(${fm(E[0][0],1)})</span></td><td><b>${b}</b> <span style="color:#4aa3ff">(${fm(E[0][1],1)})</span></td><td>${rs[0]}</td></tr><tr><th>Não vacinado</th><td><b>${cc}</b> <span style="color:#4aa3ff">(${fm(E[1][0],1)})</span></td><td><b>${d}</b> <span style="color:#4aa3ff">(${fm(E[1][1],1)})</span></td><td>${rs[1]}</td></tr><tr><th>Total</th><td>${cs[0]}</td><td>${cs[1]}</td><td>${n}</td></tr></table>`;
    r.innerHTML=`Em azul, o esperado sob H₀: total da linha × total da coluna ÷ ${n}. Ex.: ${rs[0]} × ${cs[0]} ÷ ${n} = ${fm(E[0][0],2)}.<br>χ²${yates?' (Yates)':''} = <b>${fm(q,4)}</b> · gl = (2 − 1)(2 − 1) = 1 · valor-p = <b>${fp(p)}</b> → ${p<0.05?'rejeita H₀: há associação.':'não rejeita H₀: podem ser independentes.'}<br>% de infectados: vacinados ${fm(100*a/rs[0],1)}% × não vacinados ${fm(100*cc/rs[1],1)}%.${minE<5?' <span style="color:#ff9b9b">⚠️ Há esperado menor que 5: o χ² pode não ser confiável (regra de Cochran).</span>':''}<br><small>Deixe as duas porcentagens de infectados iguais: o χ² vai a 0. A correção de Yates sempre diminui o χ² (teste mais conservador).</small>`}
  go();
};

/* ---- ANOVA: entre × dentro ---- */
W.anova=function(el){
  const {c,s,r}=mk(el,'ANOVA: afaste as médias ou aumente o espalhamento e veja o F');
  const Z=normals(30,11);let dist=5.8,esp=1.5;const k=3,n=10,cores=['#4aa3ff','#ff8c42','#00c2a8'],nomes=['Caminhada','Corrida','Natação'];
  sl(c,'Distância entre as médias dos grupos:',0,8,5.8,0.1,v=>{dist=v;go()});sl(c,'Espalhamento dentro dos grupos:',0.3,6,1.5,0.1,v=>{esp=v;go()});
  const svg=mkSvg(s,230);
  function go(){svg.innerHTML='';const G=[0,1,2].map(g=>Z.slice(g*n,g*n+n).map(z=>15+(g-1)*dist+esp*z));const todos=G.flat(),mg=mean(todos);
    const mi=G.map(mean),sqt=sum(todos.map(v=>(v-mg)**2)),sqtr=n*sum(mi.map(v=>(v-mg)**2)),sqe=sqt-sqtr,qmt=sqtr/(k-1),qme=sqe/(k*(n-1)),F=qmt/qme,p=1-pfJ(F,k-1,k*(n-1));
    const lo=Math.min(...todos,0),hi=Math.max(...todos,30),py=v=>200-180*(v-lo)/(hi-lo);
    S('line',{x1:40,x2:620,y1:py(mg),y2:py(mg),stroke:'#ffd166','stroke-dasharray':'6 4'},svg);tx(svg,620,py(mg)-5,'média geral',{'text-anchor':'end',fill:'#ffd166'});
    G.forEach((g,i)=>{const x0=110+i*190;g.forEach((v,j)=>S('circle',{cx:x0+(j-4.5)*9,cy:py(v),r:5,fill:cores[i]},svg));S('line',{x1:x0-55,x2:x0+55,y1:py(mi[i]),y2:py(mi[i]),stroke:cores[i],'stroke-width':3},svg);tx(svg,x0,224,nomes[i]+' (x̄ = '+fm(mi[i],1)+')',{'text-anchor':'middle'})});
    r.innerHTML=`SQTrat (entre) = <b>${fm(sqtr,1)}</b> · SQE (dentro) = <b>${fm(sqe,1)}</b> · SQT = ${fm(sqt,1)}<br>QMTrat = ${fm(sqtr,1)} ÷ 2 = ${fm(qmt,2)} · QME = ${fm(sqe,1)} ÷ 27 = ${fm(qme,2)}<br><b>F = ${fm(F,2)}</b> · valor-p = P(F(2, 27) &gt; F) ${p<0.0001?'&lt; 0,0001':'= '+fm(p,4)} → ${p<0.05?'rejeita H₀: alguma média difere.':'não rejeita H₀: as médias podem ser iguais.'}<br><small>Aproximar as médias derruba a parte "entre"; espalhar os pontos aumenta a parte "dentro". Nos dois casos o F cai. Os valores iniciais lembram o exemplo da aula (F ≈ 160).</small>`}
  go();
};


/* ===================== Classificador genérico (clique na categoria certa) ===================== */
function Classificador(el,titulo,cats,itens){
  const {c,s,r}=mk(el,titulo);let i=0,ok=0,feitos=0;const ordem=itens.map((_,k)=>k);
  const card=X('div','',null,s);card.style.cssText='font-size:1.08em;padding:14px 16px;border:1px dashed #3a4157;border-radius:10px;margin:6px 0;min-height:52px';
  const bt=X('div','vctl','',s);const fb=X('div','',null,s);fb.style.cssText='min-height:40px;margin-top:6px';
  const prox=btn(c,'Próximo ▶',()=>{i=(i+1)%ordem.length;mostra()});btn(c,'Recomeçar ↺',()=>{i=0;ok=0;feitos=0;mostra()});
  cats.forEach((nome,k)=>btn(bt,nome,()=>responde(k)));
  let respondido=false;
  function mostra(){respondido=false;const it=itens[ordem[i]];card.innerHTML=`<small style="color:#9aa1b4">${i+1} de ${itens.length}</small><br>${it[0]}`;fb.innerHTML='';[...bt.children].forEach(b=>{b.classList.remove('on');b.style.outline=''});placar()}
  function responde(k){if(respondido)return;respondido=true;const it=itens[ordem[i]];feitos++;const certo=k===it[1];if(certo)ok++;
    [...bt.children].forEach((b,j)=>{if(j===it[1])b.style.outline='2px solid #7ee07e';if(j===k&&!certo)b.style.outline='2px solid #ff6b6b'});
    fb.innerHTML=(certo?'✅ <b>Isso!</b> ':'❌ <b>Não foi dessa vez.</b> A resposta é <b>'+cats[it[1]]+'</b>. ')+(it[2]||'');placar()}
  function placar(){r.innerHTML=`Acertos: <b>${ok}</b> de ${feitos} respondidos · ${itens.length} situações no total. <small>Clique numa categoria; depois em “Próximo”.</small>`}
  mostra();
}
W.censo=el=>Classificador(el,'Censo ou amostra? Escolha para cada situação',['Censo','Amostra'],[
 ['Testar quantas horas duram as lâmpadas de um lote (o teste queima a lâmpada).',1,'Teste destrutivo: só dá para fazer com amostra.'],
 ['Saber a população de cada município, até os menores, para repartir verbas por lei.',0,'Áreas muito pequenas e exigência legal pedem censo.'],
 ['Medir trabalho e renda no Brasil a cada trimestre (PNAD Contínua).',1,'Seria caro e lento demais visitar todos os domicílios a cada trimestre.'],
 ['Questionário longo e detalhado sobre saúde, com aferição de pressão.',1,'Com amostra dá para ter questionário longo e equipe bem treinada (menos erro não amostral).'],
 ['Montar a lista de todos os endereços do país para futuras pesquisas (cadastro).',0,'Cadastros completos exigem visitar tudo: é o que o Censo faz com o CNEFE.'],
 ['Pesquisa de satisfação com uma base de 3 milhões de clientes, com resultado em uma semana.',1,'Prazo e custo: uma amostra bem sorteada responde com margem de erro conhecida.']]);
W.cadastro=el=>Classificador(el,'Que problema de cadastro é este?',['Subcobertura','Supercobertura','Duplicidade','Desatualização'],[
 ['Domicílios construídos depois da listagem do Censo não estão no CNEFE.',0,'Fazem parte da população-alvo, mas não estão na lista.'],
 ['Estabelecimentos de saúde que fecharam continuam no CNES.',1,'Estão na lista, mas não pertencem mais à população-alvo.'],
 ['A mesma pessoa aparece com dois cadastros diferentes.',2,'Ela teria o dobro da chance de ser sorteada.'],
 ['O telefone e o endereço de muitos registros são antigos.',3,'A unidade existe, mas o contato não funciona.'],
 ['Uma lista de alunos da escola não inclui os que se matricularam este mês.',0,'Faltam unidades da população-alvo na lista.'],
 ['A lista de pais tem números de famílias de ex-alunos.',1,'Unidades que não fazem parte da população-alvo.']]);
W.probab=el=>Classificador(el,'Probabilística ou não probabilística?',['Probabilística','Não probabilística'],[
 ['Sortear 200 municípios da lista dos 5.570 com sample.int().',0,'Todos com chance conhecida (200/5570).'],
 ['Formulário na internet respondido por quem quiser.',1,'Voluntários: quem responde decide participar.'],
 ['Entrevistar as pessoas que estão na praça às 10h.',1,'Conveniência: os mais acessíveis.'],
 ['Sortear setores censitários e, dentro deles, domicílios.',0,'Plano em estágios, com probabilidades conhecidas em cada um.'],
 ['O entrevistador escolhe quem preenche as cotas de sexo e idade.',1,'Cotas: a escolha de quem entra é do entrevistador.'],
 ['Cada participante indica outros (bola de neve).',1,'Chances desconhecidas; útil para populações raras.'],
 ['Sortear 30 alunos de cada série, com a lista completa de cada série.',0,'Amostragem estratificada: AAS em cada estrato.']]);
W.erros=el=>Classificador(el,'Que tipo de erro é este?',['Amostral','Cobertura','Não resposta','Mensuração','Processamento'],[
 ['A estimativa varia um pouco de uma amostra sorteada para outra.',0,'É o único que diminui aumentando n.'],
 ['O cadastro telefônico não tem quem só usa celular.',1,'Parte da população-alvo não pode ser sorteada.'],
 ['Muitos sorteados não atenderam a porta, e eles são diferentes de quem atendeu.',2,'O viés fica mesmo se você sortear mais gente.'],
 ['A pergunta foi mal formulada e as pessoas entenderam coisas diferentes.',3,'Erro na medição (questionário, entrevistador, respondente).'],
 ['Um digitador trocou 1.500 por 15.000 ao passar os dados.',4,'Erro de digitação, codificação ou imputação.'],
 ['Pessoas arredondam o próprio peso para baixo ao responder.',3,'Erro do respondente na medição.']]);

/* ---- Horvitz-Thompson: todas as amostras ---- */
W.ht=function(el){
  const {c,s,r}=mk(el,'Todas as amostras possíveis: o estimador N·ȳ acerta na média?');
  const y=[0,0,2,1,3];let n=2;sl(c,'Tamanho da amostra n:',1,4,2,1,v=>{n=v;go()});const box=X('div','',null,s);
  function comb(N,k){const o=[];(function f(st,a){if(a.length===k){o.push(a.slice());return}for(let i=st;i<N;i++){a.push(i);f(i+1,a);a.pop()}})(0,[]);return o}
  function go(){const N=y.length,A=comb(N,n),Y=sum(y);let html='<table class="tb"><tr><th>amostra s</th><th>valores</th><th>ȳ</th><th>Ŷ = N·ȳ</th></tr>';const est=[];
    A.forEach(a=>{const v=a.map(i=>y[i]),m=mean(v);est.push(N*m);html+=`<tr><td>{${a.map(i=>i+1).join(', ')}}</td><td>${v.join(', ')}</td><td>${fm(m,2)}</td><td><b>${fm(N*m,2)}</b></td></tr>`});box.innerHTML=html+'</table>';
    const E=mean(est),V=mean(est.map(e=>(e-Y)**2));
    r.innerHTML=`População y = (${y.join(', ')}), N = ${N}, total Y = <b>${Y}</b>. Há C(${N}, ${n}) = ${A.length} amostras, cada uma com p(s) = 1/${A.length}.<br>πᵢ = n/N = ${fm(n/N,2)} → peso dᵢ = ${fm(N/n,2)}.<br>Média das ${A.length} estimativas: <b>${fm(E,2)}</b> = Y → não viciado. Variância do estimador: ${fm(V,2)} (diminui quando n cresce).<br><small>Quase nenhuma amostra acerta Y em cheio, mas na média de todas elas o estimador acerta. Aumente n e veja as estimativas se aproximarem de ${Y}.</small>`}
  go();
};

/* ---- Viés e variância: alvo ---- */
W.alvo=function(el){
  const {c,s,r}=mk(el,'Viés × variância: mexa e veja o EQM');
  const Z=normals(80,21);let b=0,d=1.2;sl(c,'Viés (deslocamento do centro):',0,3,0,0.1,v=>{b=v;go()});sl(c,'Desvio padrão (espalhamento):',0.2,3,1.2,0.1,v=>{d=v;go()});
  const svg=mkSvg(s,250);
  function go(){svg.innerHTML='';const cx=320,cy=125,u=34;[4,3,2,1].forEach((k,i)=>S('circle',{cx,cy,r:k*u,fill:i%2?'#2a2f3f':'#1d2230',stroke:'#3a4157'},svg));S('circle',{cx,cy,r:6,fill:'#ffd166'},svg);
    const pts=[];for(let i=0;i<40;i++){const x=b+d*Z[2*i],y=d*Z[2*i+1];pts.push([x,y]);S('circle',{cx:cx+u*x,cy:cy-u*y,r:4,fill:'#4aa3ff',opacity:0.85},svg)}
    const eqm=b*b+d*d;tx(svg,630,20,'cada ponto = estimativa de uma amostra',{'text-anchor':'end'});tx(svg,630,38,'centro amarelo = parâmetro',{'text-anchor':'end',fill:'#ffd166'});
    r.innerHTML=`Viés B = <b>${fm(b,1)}</b> · variância V = d² = <b>${fm(d*d,2)}</b> · <b>EQM = V + B² = ${fm(eqm,2)}</b> · √EQM = ${fm(Math.sqrt(eqm),2)}<br><small>Teste: viés 0 e desvio 2 (EQM = 4) × viés 1 e desvio 1 (EQM = 2). O estimador "torto mas firme" erra menos em média: ser não viciado não basta.</small>`}
  go();
};

/* ---- AAS na prática ---- */
W.aas=function(el){
  const {c,s,r}=mk(el,'Sorteie AAS de uma população de 100 e veja o IC acertar (ou não)');
  const N=100,R0=rng(5),Y=[];for(let i=0;i<N;i++)Y.push(Math.round(Math.exp(2.5+0.6*normals(1,i+3)[0])));const mu=mean(Y),S2=vari(Y);
  let n=20,amo=[],tot=[0,0];sl(c,'n:',2,95,20,1,v=>{n=v;amo=[];go()});btn(c,'🎲 Sortear uma AAS',()=>{sorteia(1)});btn(c,'Sortear 100 vezes',()=>{sorteia(100)});
  const svg=mkSvg(s,190);let ult=null;
  function sorteia(k){for(let t=0;t<k;t++){const idx=[...Array(N).keys()];for(let i=N-1;i>0;i--){const j=Math.floor(R0()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]]}amo=idx.slice(0,n);const v=amo.map(i=>Y[i]),m=mean(v),EP=Math.sqrt((1/n-1/N)*vari(v));ult={m,EP};tot[1]++;if(Math.abs(m-mu)<=1.96*EP)tot[0]++}go()}
  function go(){svg.innerHTML='';const set=new Set(amo);Y.forEach((v,i)=>{const x=20+(i%25)*24.4,y=22+Math.floor(i/25)*38;S('circle',{cx:x,cy:y,r:Math.min(14,3+v/6),fill:set.has(i)?'#b5e48c':'#3a4157'},svg);if(set.has(i))tx(svg,x,y+4,String(v),{'text-anchor':'middle',fill:'#0f1117','font-size':'10'})});
    let txt=`População: N = 100, média verdadeira Ȳ = <b>${fm(mu,2)}</b>. πᵢ = n/N = ${fm(n/N,2)}, peso = ${fm(N/n,2)}, f = ${fm(100*n/N,0)}%.`;
    if(ult){const li=ult.m-1.96*ult.EP,ls=ult.m+1.96*ult.EP,acertou=li<=mu&&mu<=ls;txt+=`<br>Última amostra: ȳ = <b>${fm(ult.m,2)}</b>, EP = √((1/n − 1/N)s²) = ${fm(ult.EP,2)}, IC 95% = [${fm(li,2)}; ${fm(ls,2)}] ${acertou?'✅ contém Ȳ':'❌ não contém Ȳ'}.<br>Intervalos que acertaram até agora: <b>${tot[0]} de ${tot[1]}</b> (${fm(100*tot[0]/tot[1],1)}%).`}
    else txt+='<br>Clique em “Sortear uma AAS”.';
    r.innerHTML=txt+`<br><small>Com n perto de N, o fator (1 − f) encolhe o EP. Com n pequeno e população torta, a cobertura pode ficar abaixo de 95%.</small>`}
  go();
};

/* ---- fator de correção: a precisão quase não depende de N ---- */
W.fcpf=function(el){
  const {c,s,r}=mk(el,'Uma amostra de n serve para uma cidade ou para o país?');
  let n=1000,e=4;sl(c,'Tamanho da amostra n:',100,5000,1000,50,v=>{n=v;go()});sl(c,'População N = 10^',3,8.3,4,0.1,v=>{e=v;go()});
  const box=X('div','',null,s);
  function go(){const N=Math.max(Math.round(10**e),n+1),f=n/N,ep=Math.sqrt((1/n-1/N)*N/(N-1)*0.25),ep0=Math.sqrt(0.25/n);
    let t='<table class="tb"><tr><th>N</th><th>f</th><th>1 − f</th><th>EP de p̂ (p.p.)</th></tr>';[2000,10000,1e6,2e8].forEach(M=>{if(M<=n){t+=`<tr><td>${M.toLocaleString('pt-BR')}</td><td colspan="3">n maior que N</td></tr>`;return}const ff=n/M,e2=Math.sqrt((1/n-1/M)*M/(M-1)*0.25);t+=`<tr><td>${M.toLocaleString('pt-BR')}</td><td>${fm(100*ff,3)}%</td><td>${fm(1-ff,4)}</td><td>${fm(100*e2,2)}</td></tr>`});box.innerHTML=t+'</table>';
    r.innerHTML=`N = <b>${N.toLocaleString('pt-BR')}</b>, n = ${n}: f = ${fm(100*f,2)}%, fcpf = 1 − f = ${fm(1-f,4)}<br>EP de p̂ (p = 0,5) com fcpf: <b>${fm(100*ep,2)} p.p.</b> · sem fcpf: ${fm(100*ep0,2)} p.p.<br><small>Mude N de mil para 200 milhões: o EP praticamente não muda. Só quando f é grande (n perto de N) o fator ajuda. Regra prática: ignore o fcpf se f &lt; 5%.</small>`}
  go();
};

/* ---- eventos raros ---- */
W.raro=function(el){
  const {c,s,r}=mk(el,'Proporções raras: o erro absoluto cai, mas o relativo explode');
  let lp=-1,n=1000;sl(c,'p = 10^',-3,-0.301,-1,0.01,v=>{lp=v;go()});sl(c,'n:',100,10000,1000,100,v=>{n=v;go()});
  const svg=mkSvg(s,190);
  function go(){svg.innerHTML='';const p=10**lp,ep=Math.sqrt(p*(1-p)/n),cv=ep/p;const L=50,R=620,B=165,px=x=>L+(R-L)*(x+3)/2.7,cvf=q=>Math.sqrt((1-q)/(n*q)),mx=Math.min(3,cvf(0.001)),py=y=>B-140*Math.min(y,mx)/mx;
    S('path',{d:curveD(x=>cvf(10**x),-3,-0.301,px,py,200),fill:'none',stroke:'#b5e48c','stroke-width':3},svg);S('line',{x1:L,x2:R,y1:B,y2:B,stroke:'#6b7389'},svg);
    [[-3,'0,1%'],[-2,'1%'],[-1,'10%'],[-0.301,'50%']].forEach(([x,l])=>tx(svg,px(x),B+16,l,{'text-anchor':'middle'}));
    S('line',{x1:L,x2:R,y1:py(0.15),y2:py(0.15),stroke:'#ffd166','stroke-dasharray':'5 4'},svg);tx(svg,R,py(0.15)-4,'CV = 15%',{'text-anchor':'end',fill:'#ffd166'});
    S('circle',{cx:px(lp),cy:py(cv),r:6,fill:'#ff6b6b'},svg);tx(svg,L,16,'CV de p̂ em função de p (escala log)',{});
    r.innerHTML=`p = <b>${fm(100*p,2)}%</b>, n = ${n}: casos esperados na amostra ≈ ${fm(n*p,1)} · EP = ${fm(100*ep,3)} p.p. · <b>CV = ${fm(100*cv,1)}%</b> ${cv<=0.15?'✅ confiável':cv<=0.3?'⚠️ usar com cautela':'❌ não divulgar'}<br><small>Para p pequeno, prefira intervalos que respeitam [0, 1] (svyciprop com "logit" ou "beta") e planeje pela margem RELATIVA.</small>`}
  go();
};

/* ---- tamanho da amostra ---- */
W.tamanho=function(el){
  const {c,s,r}=mk(el,'Calculadora de tamanho da amostra (proporção, AAS)');
  let D=3,p=0.25,le=4.3,conf=0.95;sl(c,'Margem D (p.p.):',0.5,10,3,0.5,v=>{D=v;go()});sl(c,'p esperado (0,5 = pior caso):',0.01,0.5,0.25,0.01,v=>{p=v;go()});sl(c,'N = 10^',2,8,4.3,0.1,v=>{le=v;go()});
  const mb=X('div','vctl','',c);[0.90,0.95,0.99].forEach(k=>btn(mb,fm(k*100,0)+'%',()=>{conf=k;go()}));
  function go(){[...mb.children].forEach((b,i)=>b.classList.toggle('on',[0.90,0.95,0.99][i]===conf));const N=Math.round(10**le),z=qnormJ(1-(1-conf)/2),d=D/100;
    const n0=z*z*p*(1-p)/(d*d),nn=Math.ceil(n0/(1+n0/N)),pc=Math.ceil((z*z*0.25/(d*d))/(1+z*z*0.25/(d*d)/N)),n2=Math.ceil(z*z*p*(1-p)/(d*d/4)/(1+z*z*p*(1-p)/(d*d/4)/N));
    r.innerHTML=`z = ${fm(z,3)} · N = ${N.toLocaleString('pt-BR')}<br>n₀ = z²·p(1 − p)/D² = ${fm(z,3)}² × ${fm(p,2)} × ${fm(1-p,2)} / ${fm(d,3)}² = <b>${fm(n0,1)}</b><br>n = n₀/(1 + n₀/N) = <b>${nn.toLocaleString('pt-BR')}</b> (arredondado para cima) · pior caso (p = 0,5): ${pc.toLocaleString('pt-BR')}<br>Com a margem pela metade (${fm(D/2,2)} p.p.): ${n2.toLocaleString('pt-BR')} (≈ 4 vezes mais).<br><small>Exemplo da aula: D = 3, p = 0,25, N = 20.000 (10^4,3) → 770. Repare que, para N grande, mudar N quase não muda n.</small>`}
  go();
};

/* ---- efeito do plano ---- */
W.epa=function(el){
  const {c,s,r}=mk(el,'Efeito do plano (Kish) e quantos endereços sortear');
  let rho=0.04,m=20,resp=0.8,eleg=0.9,nA=801;sl(c,'ρ (o quanto vizinhos se parecem):',0,0.2,0.04,0.005,v=>{rho=v;go()});sl(c,'m̄ (entrevistas por setor):',1,40,20,1,v=>{m=v;go()});
  sl(c,'taxa de resposta:',0.3,1,0.8,0.05,v=>{resp=v;go()});sl(c,'taxa de elegibilidade:',0.5,1,0.9,0.05,v=>{eleg=v;go()});
  const svg=mkSvg(s,70);
  function go(){const E=1+(m-1)*rho,np=Math.ceil(nA*E),ns=Math.ceil(np/(resp*eleg));svg.innerHTML='';const tot=ns,px=v=>20+430*v/Math.max(tot,1);
    [['AAS',nA,'#b5e48c'],['plano',np,'#ffd166'],['selecionar',ns,'#ff8c42']].forEach(([l,v,cor],i)=>{S('rect',{x:20,y:4+i*22,width:px(v)-20,height:16,fill:cor},svg);tx(svg,px(v)+6,16+i*22,l+': '+v.toLocaleString('pt-BR'),{})});
    r.innerHTML=`EPA ≈ 1 + (m̄ − 1)·ρ = 1 + ${m-1} × ${fm(rho,3)} = <b>${fm(E,2)}</b> → 1.000 entrevistas valem cerca de ${Math.round(1000/E).toLocaleString('pt-BR')} de uma AAS.<br>Inquérito de saúde: AAS ${nA} × ${fm(E,2)} = <b>${np}</b> entrevistas ÷ (${fm(resp,2)} × ${fm(eleg,2)}) = <b>${ns.toLocaleString('pt-BR')}</b> endereços a sortear.<br><small>Com m̄ = 1 (sem conglomerados) o EPA é 1. Mesmo um ρ pequeno pesa quando há muitas entrevistas por setor. Lembre: dividir pela taxa de resposta repõe o tamanho, não corrige o viés.</small>`}
  go();
};

/* ---- estratificação: entre × dentro ---- */
W.estrat=function(el){
  const {c,s,r}=mk(el,'Estratificar compensa? Afaste as médias dos estratos');
  let k=1,sd=1;sl(c,'Diferença entre as médias dos estratos (× exemplo):',0,2,1,0.05,v=>{k=v;go()});sl(c,'Espalhamento dentro dos estratos (× exemplo):',0.2,3,1,0.05,v=>{sd=v;go()});
  const svg=mkSvg(s,150);const Nh=[500,300,200],Mb=[10,20,40],Sb=[2,4,10],Z=normals(60,31);
  function go(){svg.innerHTML='';const N=1000,n=100,W=Nh.map(x=>x/N),Mg=19;const Mh=Mb.map(m=>Mg+k*(m-Mg)),Sh=Sb.map(x=>x*sd);
    const Vaes=sum(W.map((w,h)=>w*w*(1/(n*w)-1/Nh[h])*Sh[h]**2)),S2=(sum(Nh.map((x,h)=>(x-1)*Sh[h]**2))+sum(Nh.map((x,h)=>x*(Mh[h]-Mg)**2)))/(N-1),Vaas=(1/n-1/N)*S2;
    const cores=['#4aa3ff','#ff8c42','#b5e48c'],px=v=>20+600*(v+20)/110;
    for(let h=0;h<3;h++){for(let j=0;j<20;j++){S('circle',{cx:px(Mh[h]+Sh[h]*Z[h*20+j]),cy:30+h*40,r:4,fill:cores[h],opacity:0.8},svg)}S('line',{x1:px(Mh[h]),x2:px(Mh[h]),y1:16+h*40,y2:44+h*40,stroke:'#fff','stroke-width':2},svg);tx(svg,8,34+h*40,'h'+(h+1),{})}
    r.innerHTML=`Média geral Ȳ = 19 · AES proporcional (n = 100): V(ȳ_AES) = <b>${fm(Vaes,3)}</b> · AAS: S² = ${fm(S2,1)}, V(ȳ) = <b>${fm(Vaas,3)}</b><br><b>EPA = ${fm(Vaes/Vaas,2)}</b> ${Vaes/Vaas<0.5?'→ ganho grande!':Vaes/Vaas<0.95?'→ algum ganho':'→ quase nenhum ganho'}<br><small>Só a variação DENTRO dos estratos entra na variância da AES. Médias bem diferentes entre os estratos e pouca variação dentro deles = estratificação muito eficiente (exemplo da aula: EPA = 0,17).</small>`}
  go();
};

/* ---- alocação nos estratos ---- */
W.alocacao=function(el){
  const {c,s,r}=mk(el,'Alocação da amostra por região (área dos municípios)');
  const nomes=['Norte','Nordeste','Sudeste','Sul','C.-Oeste'],Nh=[450,1794,1668,1191,467],Sh=[17018,1366,751,667,5225],Y=1526.536;let n=500;
  sl(c,'n total:',100,2000,500,10,v=>{n=v;go()});const box=X('div','',null,s);
  function aloca(w){const H=Nh.length;let nh=Array(H).fill(0),livre=Array(H).fill(true);for(let it=0;it<10;it++){const resto=n-sum(nh.filter((_,h)=>!livre[h])),sw=sum(w.filter((_,h)=>livre[h]));let cheio=false;for(let h=0;h<H;h++)if(livre[h]){nh[h]=resto*w[h]/sw;if(nh[h]>=Nh[h]){nh[h]=Nh[h];livre[h]=false;cheio=true}}if(!cheio)break}return nh}
  const cvA=(nh)=>{const N=sum(Nh);return Math.sqrt(sum(Nh.map((x,h)=>(x/N)**2*(1/nh[h]-1/x)*Sh[h]**2)))/Y};
  function go(){const al={igual:aloca(Nh.map(()=>1)),proporcional:aloca(Nh),Neyman:aloca(Nh.map((x,h)=>x*Sh[h]))};const N=sum(Nh);
    let t='<table class="tb"><tr><th>alocação</th>'+nomes.map(x=>`<th>${x}</th>`).join('')+'<th>CV da área média</th></tr>';
    for(const [k,v] of Object.entries(al))t+=`<tr><th>${k}</th>${v.map(x=>`<td>${Math.round(x)}</td>`).join('')}<td><b>${fm(cvA(v),3)}</b></td></tr>`;
    box.innerHTML=t+`<tr><th>Nₕ</th>${Nh.map(x=>`<td>${x}</td>`).join('')}<td></td></tr><tr><th>Sₕ (km²)</th>${Sh.map(x=>`<td>${x.toLocaleString('pt-BR')}</td>`).join('')}<td></td></tr></table>`;
    r.innerHTML=`Neyman põe a amostra onde NₕSₕ é grande: o Norte (só 8% dos municípios, mas Sₕ enorme) recebe ${Math.round(al.Neyman[0])} de ${n}. Se nₕ passaria de Nₕ, o estrato é recenseado e o resto, realocado.<br><small>Com n = 500, os CVs da aula são: igual 0,090; proporcional 0,145; Neyman 0,062 (AAS: 0,157).</small>`}
  go();
};


/* ===================== Big Data e aprendizado de máquina ===================== */
W.cincov=el=>Classificador(el,'Qual dos 5 Vs está em jogo?',['Volume','Velocidade','Variedade','Veracidade','Valor'],[
 ['Uma UTI gera petabytes de registros por ano.',0,'Quantidade massiva de dados.'],
 ['Transações de cartão precisam ser checadas contra fraude em milissegundos.',1,'Rapidez de geração e de processamento (tempo real).'],
 ['A empresa junta tabelas de vendas, áudios do SAC e fotos de produtos.',2,'Formatos diferentes.'],
 ['O mesmo paciente aparece três vezes, com idades diferentes.',3,'Confiabilidade e qualidade dos dados.'],
 ['A análise mostrou que mudar o horário da promoção aumenta as vendas em 8%.',4,'Os dados viraram decisão útil.'],
 ['Sensores de uma fábrica enviam leituras a cada segundo.',1,'Fluxo contínuo e rápido (IoT).'],
 ['Posts de redes sociais misturam texto, emojis, imagens e vídeos.',2,'Dados não estruturados e semiestruturados juntos.']]);
W.tiposdados=el=>Classificador(el,'Estruturado, semiestruturado ou não estruturado?',['Estruturado','Semiestruturado','Não estruturado'],[
 ['Tabela de pacientes com colunas id, idade e pressão.',0,'Linhas e colunas fixas.'],
 ['Log de servidor: {"hora": "10:02", "erro": 404, "url": "/login"}.',1,'JSON: chaves e valores, campos flexíveis.'],
 ['Vídeo de uma câmera de segurança.',2,'Sem esquema: precisa de pré-processamento.'],
 ['Planilha de notas dos alunos.',0,'Tabela clássica.'],
 ['Arquivo XML de nota fiscal eletrônica.',1,'Marcações organizam os campos.'],
 ['Áudio de uma ligação ao SAC.',2,'Precisa ser transcrito para virar dado analisável.'],
 ['Texto livre de avaliações de clientes.',2,'Texto sem estrutura (Bag of Words e TF-IDF ajudam).']]);
W.lakedw=el=>Classificador(el,'Data lake ou data warehouse?',['Data lake','Data warehouse'],[
 ['Guardar todos os logs e imagens das câmeras, sem saber ainda como serão usados.',0,'Dados brutos de vários formatos para uso futuro.'],
 ['Relatório semanal de vendas por loja, consultado toda segunda-feira.',1,'Dados estruturados e consultas frequentes.'],
 ['Treinar um modelo de visão computacional com fotos originais.',0,'ML costuma usar os dados brutos.'],
 ['Painel de BI com indicadores financeiros do mês.',1,'Dados limpos e organizados para relatórios.'],
 ['Google Cloud Storage recebendo arquivos de sensores.',0,'Exemplo de data lake da aula.'],
 ['Tabela no BigQuery pronta para consultas SQL rápidas.',1,'Exemplo de data warehouse da aula.']]);
W.etl=el=>Classificador(el,'Extração, transformação ou carga?',['Extração','Transformação','Carga'],[
 ['Ler a tabela de pacientes do sistema de cadastro.',0,'Obter os dados da fonte.'],
 ['Padronizar as datas para AAAA-MM-DD.',1,'Mudar a representação para o padrão.'],
 ['Juntar cadastro e exames pelo identificador do paciente.',1,'Integrar tabelas faz parte da transformação.'],
 ['Gravar a base consolidada numa tabela do BigQuery.',2,'Disponibilizar no destino.'],
 ['Conferir se o arquivo lido tem todas as linhas esperadas.',0,'Verificação logo após a extração.'],
 ['Remover registros duplicados.',1,'Tratamento de inconsistências.'],
 ['Atualizar o data warehouse todo dia com os dados novos (carga incremental).',2,'Carga periódica, mantendo o histórico.']]);
W.analises=el=>Classificador(el,'Que tipo de análise é esta?',['Descritiva','Diagnóstica','Preditiva','Prescritiva'],[
 ['Quantas vendas fizemos em cada mês do ano passado?',0,'O que aconteceu.'],
 ['Por que as vendas caíram em março?',1,'Por que aconteceu.'],
 ['Quantas vendas teremos no próximo trimestre?',2,'O que pode acontecer.'],
 ['Qual preço devemos cobrar para maximizar o lucro?',3,'O que deve ser feito.'],
 ['Prever a ocorrência de doenças com base no histórico de atendimentos.',2,'Modelo preditivo.'],
 ['Painel com o total de casos de COVID-19 por estado.',0,'Resumo do que ocorreu.'],
 ['Sugerir a melhor rota para cada entregador amanhã.',3,'Recomenda uma ação.']]);
W.escalas=el=>Classificador(el,'Qual é a escala deste atributo?',['Nominal','Ordinal','Intervalar','Racional'],[
 ['Cor dos olhos.',0,'Categorias sem ordem.'],
 ['Dor: leve, moderada ou intensa.',1,'Tem ordem, mas sem distância definida.'],
 ['Temperatura em graus Celsius.',2,'Diferenças fazem sentido; o zero não é ausência de calor.'],
 ['Frequência cardíaca (bpm).',3,'0 bpm é ausência de batimentos: dá para dizer "o dobro".'],
 ['Data de nascimento.',2,'Diferença entre datas faz sentido; não existe "o dobro de uma data".'],
 ['Peso em quilos.',3,'Zero absoluto.'],
 ['Sexo (feminino/masculino).',0,'Nominal binário.'],
 ['Escolaridade: fundamental, médio, superior.',1,'Categorias ordenadas.']]);
W.kdd=el=>Classificador(el,'Isto é mineração de dados?',['É mineração','Não é mineração'],[
 ['Listar os produtos mais vendidos no último trimestre.',1,'É uma consulta direta ao banco.'],
 ['Descobrir produtos que costumam ser comprados juntos.',0,'Padrão não óbvio (associação).'],
 ['Identificar padrões de uso que indicam que um cliente vai cancelar (churn).',0,'Modelo preditivo a partir de padrões.'],
 ['Calcular o saldo atual da conta de um cliente.',1,'Cálculo/consulta, não descoberta.'],
 ['Agrupar usuários com gostos parecidos para recomendar filmes.',0,'Agrupamento.'],
 ['Gerar um gráfico com as vendas por mês.',1,'Visualização e resumo.'],
 ['Detectar transações atípicas associadas a fraudes.',0,'Detecção de anomalias.']]);
W.crisp=el=>Classificador(el,'Em que fase do CRISP-DM estamos?',['Negócio','Dados','Preparação','Modelagem','Avaliação','Implantação'],[
 ['Definir que a estimativa será de atendimentos por dia, para a próxima semana.',0,'Compreensão do problema e critério de sucesso.'],
 ['Verificar quais fontes existem e quanto falta em cada variável.',1,'Compreensão dos dados.'],
 ['Juntar tabelas, tratar ausentes e criar a variável "dia da semana".',2,'Preparação dos dados.'],
 ['Ajustar uma regressão e uma Random Forest.',3,'Modelagem.'],
 ['Medir o erro num conjunto de teste e checar se responde à pergunta.',4,'Avaliação.'],
 ['Publicar um painel para a gestão, com as limitações do modelo.',5,'Implantação e comunicação.']]);
W.qualidade=el=>Classificador(el,'Que problema de qualidade é este?',['Ausente','Duplicado','Inconsistente','Atípico'],[
 ['O campo "renda" está vazio para 30% dos clientes.',0,'Valor faltante (NA).'],
 ['A mesma venda aparece duas vezes, idêntica.',1,'Objeto duplicado.'],
 ['Uma criança de 2 anos com 60 kg.',2,'Conflito lógico entre atributos.'],
 ['Um imóvel com terreno de 400.000 m² numa base de casas urbanas.',3,'Valor muito diferente dos demais (ruído ou outlier).'],
 ['Pacientes com os mesmos sintomas e diagnósticos diferentes.',2,'Contradição.'],
 ['A mesma pessoa com dois endereços diferentes.',1,'Quase duplicado (inconsistência de identificação).'],
 ['Pessoas que se recusaram a informar o peso.',0,'Ausente não aleatório (MNAR).']]);
W.paradigmas=el=>Classificador(el,'Que tipo de aprendizado?',['Supervisionado (regressão)','Supervisionado (classificação)','Não supervisionado','Por reforço'],[
 ['Prever o preço de um imóvel a partir de área e quartos.',0,'Saída numérica com rótulo.'],
 ['Decidir se um e-mail é spam ou não, com e-mails já marcados.',1,'Saída é uma classe.'],
 ['Separar clientes em grupos parecidos, sem nenhum rótulo.',2,'Agrupamento (clusterização).'],
 ['Um robô aprende o caminho no labirinto ganhando pontos ao avançar.',3,'Recompensas e punições.'],
 ['Reconhecer dígitos escritos à mão (0 a 9).',1,'Classificação multiclasse.'],
 ['Reduzir 50 variáveis a 3 componentes principais.',2,'Redução de dimensionalidade, sem rótulo.']]);
W.ferramentas=el=>Classificador(el,'BigQuery, R ou Power BI: qual é o forte de cada um?',['BigQuery','R','Power BI'],[
 ['Somar casos de COVID-19 por estado numa tabela de bilhões de linhas.',0,'Consulta SQL distribuída em larga escala.'],
 ['Ajustar uma Random Forest e testar hipóteses.',1,'Análises estatísticas e modelos.'],
 ['Montar um painel interativo com filtros para a diretoria.',2,'Visualização interativa e compartilhamento.'],
 ['Limpar e transformar dados com código reproduzível.',1,'Processamento programável.'],
 ['Guardar tabelas grandes e consultar sem gerenciar servidores.',0,'Data warehouse serverless.'],
 ['Compartilhar relatórios que se atualizam com os dados.',2,'Relatórios e dashboards.']]);

/* ---- speedup ---- */
W.speedup=function(el){
  const {c,s,r}=mk(el,'Sequencial × paralelo: quanto se ganha?');
  let n=10,t=2,p=4,ov=1;sl(c,'Número de tarefas:',1,40,10,1,v=>{n=v;go()});sl(c,'Tempo de cada tarefa (s):',0.1,5,2,0.1,v=>{t=v;go()});
  sl(c,'Processos (núcleos):',1,16,4,1,v=>{p=v;go()});sl(c,'Custo para criar/distribuir (s):',0,5,1,0.1,v=>{ov=v;go()});
  const svg=mkSvg(s,180);
  function go(){svg.innerHTML='';const Ts=n*t,rod=Math.ceil(n/p),Tp=rod*t+ov,sp=Ts/Tp;
    for(let k=0;k<p;k++){const ntar=Math.floor(n/p)+(k<n%p?1:0);for(let j=0;j<ntar;j++)S('rect',{x:120+j*480/Math.max(rod,1),y:12+k*(150/p),width:480/Math.max(rod,1)-3,height:Math.max(4,150/p-4),fill:'#48cae4',rx:3},svg);tx(svg,110,12+k*(150/p)+Math.max(4,150/p-4)/2+4,'núcleo '+(k+1),{'text-anchor':'end','font-size':p>8?'9':'12'})}
    r.innerHTML=`Sequencial: Tₛ = ${n} × ${fm(t,1)} = <b>${fm(Ts,1)} s</b> · Paralelo: ${rod} rodada(s) × ${fm(t,1)} + ${fm(ov,1)} de custo = <b>${fm(Tp,1)} s</b><br><b>Speedup S(${p}) = ${fm(Ts,1)} ÷ ${fm(Tp,1)} = ${fm(sp,2)}</b> ${sp<1?'→ ficou MAIS LENTO':sp<1.1?'→ quase sem ganho':'→ mais rápido'} (o ideal seria ${p}).<br><small>Teste tarefas curtas (0,1 s) com custo de 1 s: o paralelo perde. E com 10 tarefas em 4 núcleos, um núcleo trabalha mais que os outros (desequilíbrio de carga).</small>`}
  go();
};

/* ---- MapReduce ---- */
W.mapreduce=function(el){
  const {c,s,r}=mk(el,'MapReduce: conte as palavras de vários "documentos"');
  const ta=X('textarea','',null,c);ta.value='apple banana apple\ncherry apple\nbanana cherry banana';ta.rows=3;ta.style.cssText='width:100%;background:#12151d;color:#e6e9ef;border:1px solid #3a4157;border-radius:8px;padding:8px;font-family:monospace';ta.oninput=go;
  const box=X('div','',null,s);
  function go(){const docs=ta.value.split('\n').map(x=>x.trim()).filter(Boolean);const pares=docs.map(d=>d.toLowerCase().split(/\s+/).filter(Boolean).map(w=>[w,1]));const red={};pares.flat().forEach(([w])=>red[w]=(red[w]||0)+1);
    box.innerHTML=`<table class="tb"><tr><th>nó (documento)</th><th>MAP: pares (chave, valor)</th></tr>${docs.map((d,i)=>`<tr><td>${i+1}: ${d}</td><td>${pares[i].map(p=>`(${p[0]}, 1)`).join(' ')}</td></tr>`).join('')}</table><table class="tb" style="margin-top:8px"><tr><th>REDUCE: chave</th><th>soma</th></tr>${Object.entries(red).sort((a,b)=>b[1]-a[1]).map(([w,n])=>`<tr><td>${w}</td><td><b>${n}</b></td></tr>`).join('')}</table>`;
    r.innerHTML=`<small>Cada linha seria processada por uma máquina diferente (Map). Depois, os pares de mesma chave são agrupados (shuffle) e somados (Reduce). Escreva outras frases e veja a contagem mudar.</small>`}
  go();
};

/* ---- normalização ---- */
W.normaliza=function(el){
  const {c,s,r}=mk(el,'Normalização min-max × padronização z-score');
  let out=0;const base=[150,158,163,170,176,181,188];sl(c,'Valor do último ponto (outlier):',190,400,190,5,v=>{out=v;go()});
  const svg=mkSvg(s,190);
  function go(){svg.innerHTML='';const x=base.concat([Math.max(190,out||190)]),mn=Math.min(...x),mx=Math.max(...x),m=mean(x),sd=sdev(x);const mm=x.map(v=>(v-mn)/(mx-mn)),z=x.map(v=>(v-m)/sd);
    const linha=(y,vals,lo,hi,lab,cor)=>{tx(svg,10,y+4,lab,{});S('line',{x1:140,x2:620,y1:y,y2:y,stroke:'#3a4157'},svg);vals.forEach((v,i)=>S('circle',{cx:140+480*(v-lo)/(hi-lo),cy:y,r:6,fill:i===vals.length-1?'#ff6b6b':cor},svg));tx(svg,140,y+20,fm(lo,lo%1?2:0),{});tx(svg,620,y+20,fm(hi,hi%1?2:0),{'text-anchor':'end'})};
    linha(30,x,140,410,'original (cm)','#9aa1b4');linha(95,mm,0,1,'min-max [0,1]','#48cae4');linha(160,z,-3,3,'z-score','#f4845f');
    r.innerHTML=`Média = ${fm(m,1)} · desvio = ${fm(sd,1)} · mín = ${mn} · máx = ${mx}<br>Min-max dos 7 primeiros: de 0 a ${fm(mm[6],2)} · z-score dos 7 primeiros: de ${fm(z[0],2)} a ${fm(z[6],2)}<br><small>Puxe o outlier para 400: no min-max, os outros pontos ficam espremidos perto de 0; no z-score eles também se aproximam, mas menos. Calcule mín, máx, média e desvio só no TREINO.</small>`}
  go();
};

/* ---- one-hot ---- */
W.codifica=function(el){
  const {c,s,r}=mk(el,'Digite categorias e veja o one-hot e o ordinal');
  const ta=X('input','',null,c);ta.value='Goiânia, Anápolis, Goiânia, Rio Verde, Anápolis';ta.style.cssText='width:100%;background:#12151d;color:#e6e9ef;border:1px solid #3a4157;border-radius:8px;padding:8px';ta.oninput=go;
  const box=X('div','',null,s);
  function go(){const v=ta.value.split(',').map(x=>x.trim()).filter(Boolean);const cats=[...new Set(v)].sort((a,b)=>a.localeCompare(b,'pt'));
    box.innerHTML=`<table class="tb"><tr><th>valor</th><th>código (label)</th>${cats.map(k=>`<th>${k}</th>`).join('')}</tr>${v.map(x=>`<tr><td>${x}</td><td>${cats.indexOf(x)}</td>${cats.map(k=>`<td>${k===x?'<b>1</b>':'0'}</td>`).join('')}</tr>`).join('')}</table>`;
    r.innerHTML=`${cats.length} categorias → ${cats.length} colunas 0/1 (one-hot). O código numérico (0, 1, 2...) só faz sentido se houver ORDEM real entre as categorias (ordinal), como escolaridade; para cidades, ele inventaria uma ordem que não existe.<br><small>No R: model.matrix(~ cidade − 1) faz o one-hot.</small>`}
  go();
};

/* ---- TF-IDF ---- */
W.dimensao=function(el){
  const {c,s,r}=mk(el,'Bag of Words e TF-IDF: digite documentos (um por linha)');
  const ta=X('textarea','',null,c);ta.value='dados grandes dados\ndados na nuvem\nnuvem grande';ta.rows=3;ta.style.cssText='width:100%;background:#12151d;color:#e6e9ef;border:1px solid #3a4157;border-radius:8px;padding:8px;font-family:monospace';ta.oninput=go;
  const box=X('div','',null,s);
  function go(){const docs=ta.value.split('\n').map(x=>x.toLowerCase().trim().split(/\s+/).filter(Boolean)).filter(d=>d.length);const voc=[...new Set(docs.flat())].sort();const N=docs.length;
    const df=voc.map(w=>docs.filter(d=>d.includes(w)).length),idf=df.map(n=>Math.log(N/n));
    let h='<table class="tb"><tr><th>doc</th>'+voc.map(w=>`<th>${w}</th>`).join('')+'</tr>';docs.forEach((d,i)=>{h+=`<tr><td>d${i+1} (BoW)</td>${voc.map(w=>`<td>${d.filter(x=>x===w).length}</td>`).join('')}</tr>`});
    docs.forEach((d,i)=>{h+=`<tr><td>d${i+1} (TF-IDF)</td>${voc.map((w,j)=>{const tf=d.filter(x=>x===w).length/d.length,v=tf*idf[j];return `<td style="color:${v>0?'#ffd166':'#6b7389'}">${fm(v,3)}</td>`}).join('')}</tr>`});
    box.innerHTML=h+`<tr><th>IDF</th>${idf.map(v=>`<td>${fm(v,3)}</td>`).join('')}</tr></table>`;
    r.innerHTML=`<small>TF = contagem ÷ palavras do documento; IDF = log(N ÷ documentos que têm a palavra). Uma palavra presente em TODOS os documentos tem IDF = 0: não ajuda a distingui-los. ${voc.length} palavras viram ${voc.length} colunas: com textos reais, são milhares (alta dimensionalidade!).</small>`}
  go();
};

/* ---- desbalanceamento ---- */
W.desbal=function(el){
  const {c,s,r}=mk(el,'Classe rara: o modelo que sempre diz "não" parece ótimo?');
  let prev=1,sens=0.8,esp=0.95;sl(c,'% de positivos (classe rara):',0.1,50,1,0.1,v=>{prev=v;go()});sl(c,'Sensibilidade do bom modelo:',0.1,1,0.8,0.01,v=>{sens=v;go()});sl(c,'Especificidade do bom modelo:',0.5,1,0.95,0.01,v=>{esp=v;go()});
  function go(){const p=prev/100,acc0=1-p,accB=sens*p+esp*(1-p),bal0=0.5,balB=(sens+esp)/2,prec=sens*p/(sens*p+(1-esp)*(1-p));
    r.innerHTML=`<table class="tb"><tr><th></th><th>acurácia</th><th>recall</th><th>acurácia balanceada</th><th>precisão</th></tr><tr><th>"sempre não"</th><td><b>${fm(100*acc0,1)}%</b></td><td>0%</td><td>${fm(100*bal0,0)}%</td><td>–</td></tr><tr><th>modelo bom</th><td>${fm(100*accB,1)}%</td><td>${fm(100*sens,0)}%</td><td><b>${fm(100*balB,1)}%</b></td><td>${fm(100*prec,1)}%</td></tr></table><small>Com 1% de positivos, o "sempre não" tem acurácia de 99% e não encontra NENHUM caso. A acurácia balanceada desmascara: 50%, igual a um chute. Repare também como a precisão cai quando a classe é muito rara (muitos alarmes falsos).</small>`}
  go();
};

/* ---- regressão linear ---- */
W.regressao=function(el){
  const {c,s,r}=mk(el,'Ajuste a reta à mão e compare com a de mínimos quadrados');
  const R0=rng(8),P=[];for(let i=0;i<14;i++){const x=1+i*0.6+R0()*0.4;P.push([x,5+3*x+(R0()-0.5)*6])}
  let t0=8,t1=2;sl(c,'θ₀ (intercepto):',-5,20,8,0.1,v=>{t0=v;go()});sl(c,'θ₁ (inclinação):',-1,6,2,0.05,v=>{t1=v;go()});
  const svg=mkSvg(s,240);const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),mx=mean(xs),my=mean(ys),b1=sum(xs.map((x,i)=>(x-mx)*(ys[i]-my)))/sum(xs.map(x=>(x-mx)**2)),b0=my-b1*mx;
  btn(c,'Mostrar a melhor reta',()=>{t0=b0;t1=b1;go()});
  function go(){svg.innerHTML='';const px=x=>40+580*x/10,py=y=>220-200*y/40;S('line',{x1:40,x2:620,y1:220,y2:220,stroke:'#6b7389'},svg);S('line',{x1:40,x2:40,y1:10,y2:220,stroke:'#6b7389'},svg);
    let sq=0;P.forEach(([x,y])=>{const h=t0+t1*x;sq+=(y-h)**2;S('line',{x1:px(x),x2:px(x),y1:py(y),y2:py(h),stroke:'#ff6b6b','stroke-dasharray':'3 3'},svg);S('circle',{cx:px(x),cy:py(y),r:5,fill:'#48cae4'},svg)});
    S('line',{x1:px(0),x2:px(10),y1:py(t0),y2:py(t0+10*t1),stroke:'#ffd166','stroke-width':3},svg);
    const mse=sq/P.length,best=mean(P.map(([x,y])=>(y-b0-b1*x)**2));
    r.innerHTML=`h(x) = ${fm(t0,2)} + ${fm(t1,2)}·x → <b>MSE = ${fm(mse,2)}</b> (o mínimo possível é ${fm(best,2)}, com θ₀ = ${fm(b0,2)} e θ₁ = ${fm(b1,2)})<br><small>As linhas vermelhas são os desvios yᵢ − h(xᵢ). Mexa nos parâmetros para deixar o MSE o menor possível: é exatamente o que lm() e o gradiente descendente fazem.</small>`}
  go();
};

/* ---- gradiente descendente ---- */
W.gradiente=function(el){
  const {c,s,r}=mk(el,'Gradiente descendente: escolha α e dê passos');
  let a=0.1,th=-4,hist=[];const J=t=>(t-1.5)**2+0.5,dJ=t=>2*(t-1.5);
  sl(c,'Taxa de aprendizagem α:',0.01,1.1,0.1,0.01,v=>{a=v;reset()});btn(c,'Dar 1 passo',()=>passo(1));btn(c,'Dar 10 passos',()=>passo(10));btn(c,'Recomeçar',()=>reset());
  const svg=mkSvg(s,220);
  function reset(){th=-4;hist=[th];go()}
  function passo(k){for(let i=0;i<k;i++){th=th-a*dJ(th);if(!isFinite(th)||Math.abs(th)>1e6)break;hist.push(th)}go()}
  function go(){svg.innerHTML='';const px=t=>40+580*(t+5)/12,py=y=>200-180*Math.min(y,45)/45;S('path',{d:curveD(J,-5,7,px,py,200),fill:'none',stroke:'#9aa1b4','stroke-width':2},svg);
    hist.forEach((t,i)=>{if(i>0){const t0=hist[i-1];S('line',{x1:px(Math.max(-5,Math.min(7,t0))),y1:py(J(t0)),x2:px(Math.max(-5,Math.min(7,t))),y2:py(J(t)),stroke:'#ffd166','stroke-width':1.5},svg)}S('circle',{cx:px(Math.max(-5,Math.min(7,t))),cy:py(J(t)),r:i===hist.length-1?7:4,fill:i===hist.length-1?'#f15bb5':'#ffd166'},svg)});
    tx(svg,px(1.5),215,'mínimo (θ = 1,5)',{'text-anchor':'middle',fill:'#7ee07e'});
    const ok=Math.abs(th-1.5)<0.01;r.innerHTML=`θ atual = <b>${isFinite(th)?fm(th,4):'divergiu'}</b> · custo J(θ) = ${isFinite(th)?fm(J(th),4):'∞'} · passos: ${hist.length-1}<br>Atualização: θ := θ − α·dJ/dθ = θ − ${fm(a,2)} × 2(θ − 1,5)${ok?' ✅ chegou ao mínimo!':''}<br><small>α = 0,1: desce direitinho. α = 0,01: lento demais. α perto de 1: pula de um lado para o outro. α &gt; 1: diverge (os passos aumentam).</small>`}
  reset();
};

/* ---- sigmoide ---- */
W.sigmoide=function(el){
  const {c,s,r}=mk(el,'Regressão logística: a curva em S e o limiar de 0,5');
  const X0=[1,1.5,2,2.4,2.8,3.1,3.4,3.6,4,4.4,4.8,5.2,5.5,6],Y0=[0,0,0,0,1,0,0,1,1,0,1,1,1,1];let b0=-6,b1=1.6;
  sl(c,'θ₀:',-15,5,-6,0.1,v=>{b0=v;go()});sl(c,'θ₁:',0,5,1.6,0.05,v=>{b1=v;go()});const svg=mkSvg(s,220);
  function go(){svg.innerHTML='';const g=z=>1/(1+Math.exp(-z)),px=x=>40+580*x/7,py=p=>200-180*p;S('line',{x1:40,x2:620,y1:py(0.5),y2:py(0.5),stroke:'#6b7389','stroke-dasharray':'5 4'},svg);tx(svg,620,py(0.5)-4,'0,5',{'text-anchor':'end'});
    S('path',{d:curveD(x=>g(b0+b1*x),0,7,px,py,200),fill:'none',stroke:'#f15bb5','stroke-width':3},svg);let ac=0,ll=0;
    X0.forEach((x,i)=>{const p=g(b0+b1*x),pr=p>=0.5?1:0;if(pr===Y0[i])ac++;ll+=Y0[i]?-Math.log(Math.max(p,1e-9)):-Math.log(Math.max(1-p,1e-9));S('circle',{cx:px(x),cy:py(Y0[i]),r:6,fill:pr===Y0[i]?'#7ee07e':'#ff6b6b'},svg)});
    const fr=-b0/b1;if(b1>0&&fr>0&&fr<7){S('line',{x1:px(fr),x2:px(fr),y1:15,y2:200,stroke:'#ffd166'},svg);tx(svg,px(fr),12,'fronteira x = '+fm(fr,2),{'text-anchor':'middle',fill:'#ffd166'})}
    r.innerHTML=`h(x) = 1/(1 + e^−(${fm(b0,1)} + ${fm(b1,2)}x)) · acertos: <b>${ac} de ${X0.length}</b> · custo (entropia cruzada) = ${fm(ll/X0.length,3)}<br><small>Verde = classificado certo; vermelho = errado. A fronteira (h = 0,5) fica onde θ₀ + θ₁x = 0, isto é, x = −θ₀/θ₁. Aumentar θ₁ deixa o S mais "em degrau".</small>`}
  go();
};

/* ---- árvore: entropia e ganho ---- */
W.arvore=function(el){
  const {c,s,r}=mk(el,'Entropia e ganho de informação de uma divisão');
  let a1=2,a2=3,b1=4,b2=0,c1=3,c2=2;
  [['Ramo 1 — joga:',2,v=>a1=v],['Ramo 1 — não joga:',3,v=>a2=v],['Ramo 2 — joga:',4,v=>b1=v],['Ramo 2 — não joga:',0,v=>b2=v],['Ramo 3 — joga:',3,v=>c1=v],['Ramo 3 — não joga:',2,v=>c2=v]].forEach(([l,v0,f])=>sl(c,l,0,10,v0,1,v=>{f(v);go()}));
  const svg=mkSvg(s,120);
  const H=(p,q)=>{const n=p+q;if(!n)return 0;return [p,q].filter(x=>x>0).reduce((s,x)=>s-(x/n)*Math.log2(x/n),0)};
  function go(){svg.innerHTML='';const R=[[a1,a2],[b1,b2],[c1,c2]],J=a1+b1+c1,N=a2+b2+c2,T=J+N;if(!T){r.innerHTML='Coloque algum exemplo.';return}
    const h0=H(J,N),hm=R.reduce((s,[p,q])=>s+(p+q)/T*H(p,q),0);
    R.forEach(([p,q],i)=>{const x=60+i*200;S('rect',{x,y:20,width:160,height:22,fill:'#2a2f3f'},svg);if(p+q){S('rect',{x,y:20,width:160*p/(p+q),height:22,fill:'#7ee07e'},svg)}tx(svg,x+80,62,`ramo ${i+1}: ${p} sim / ${q} não`,{'text-anchor':'middle'});tx(svg,x+80,82,`entropia = ${fm(H(p,q),3)}`,{'text-anchor':'middle',fill:'#ffd166'})});
    r.innerHTML=`Antes da divisão: ${J} sim e ${N} não → info(T) = <b>${fm(h0,3)}</b><br>Entropia média depois = Σ (|Tᵢ|/|T|)·info(Tᵢ) = ${fm(hm,3)} → <b>Ganho = ${fm(h0-hm,3)}</b><br><small>Valores iniciais = atributo "céu" do exemplo do tênis (sol 2/3, nublado 4/0, chuva 3/2): ganho 0,247. Ramos puros (só sim ou só não) têm entropia 0 e aumentam o ganho.</small>`}
  go();
};

/* ---- floresta: sabedoria da multidão ---- */
W.floresta=function(el){
  const {c,s,r}=mk(el,'Voto da maioria: quantas árvores e quão boa cada uma?');
  let pa=0.65,nt=25;sl(c,'Acerto de cada árvore sozinha:',0.4,0.9,0.65,0.01,v=>{pa=v;go()});sl(c,'Número de árvores (ímpar):',1,201,25,2,v=>{nt=v;go()});
  const svg=mkSvg(s,170);
  function maj(n,p){let s=0;for(let k=Math.floor(n/2)+1;k<=n;k++)s+=Math.exp(lchoose(n,k)+k*Math.log(p)+(n-k)*Math.log(1-p));return s}
  function go(){svg.innerHTML='';const px=n=>40+580*(n-1)/200,py=v=>150-130*v;S('line',{x1:40,x2:620,y1:150,y2:150,stroke:'#6b7389'},svg);
    let d='';for(let n=1;n<=201;n+=2){d+=(n===1?'M':'L')+px(n).toFixed(1)+','+py(maj(n,pa)).toFixed(1)}S('path',{d,fill:'none',stroke:'#7ee07e','stroke-width':3},svg);
    S('line',{x1:40,x2:620,y1:py(pa),y2:py(pa),stroke:'#ffd166','stroke-dasharray':'5 4'},svg);tx(svg,620,py(pa)-4,'uma árvore: '+fm(100*pa,0)+'%',{'text-anchor':'end',fill:'#ffd166'});
    const m=maj(nt,pa);S('circle',{cx:px(nt),cy:py(m),r:7,fill:'#f15bb5'},svg);[1,51,101,151,201].forEach(n=>tx(svg,px(n),166,String(n),{'text-anchor':'middle'}));
    r.innerHTML=`Com ${nt} árvores independentes que acertam ${fm(100*pa,0)}% cada, a maioria acerta <b>${fm(100*m,1)}%</b> das vezes.<br><small>Se cada árvore acerta menos que 50%, juntar mais árvores PIORA. E na vida real as árvores não são totalmente independentes: por isso a Random Forest sorteia amostras e atributos, para deixá-las diferentes entre si.</small>`}
  go();
};

/* ---- kNN ---- */
W.knn=function(el){
  const {c,s,r}=mk(el,'kNN: clique no gráfico para pôr um ponto novo');
  const R0=rng(3),P=[];for(let i=0;i<18;i++)P.push([2+R0()*3.5,2+R0()*3.5,0]);for(let i=0;i<18;i++)P.push([4.5+R0()*3.5,4.5+R0()*3.5,1]);
  let k=5,q=[5,5],met='euclidiana';sl(c,'k (vizinhos):',1,15,5,1,v=>{k=v;go()});const mb=X('div','vctl','',c);['euclidiana','manhattan'].forEach(m=>btn(mb,m,()=>{met=m;go()}));
  const svg=mkSvg(s,260);const px=x=>40+560*x/10,py=y=>240-220*y/10;
  svg.addEventListener('click',e=>{const b=svg.getBoundingClientRect(),sx=640/b.width;const x=((e.clientX-b.left)*sx-40)*10/560,y=(240-(e.clientY-b.top)*sx)*10/220;q=[Math.max(0,Math.min(10,x)),Math.max(0,Math.min(10,y))];go()});
  function go(){[...mb.children].forEach(b=>b.classList.toggle('on',b.textContent===met));svg.innerHTML='';const d=P.map(p=>met==='euclidiana'?Math.hypot(p[0]-q[0],p[1]-q[1]):Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1]));const ord=d.map((v,i)=>[v,i]).sort((a,b)=>a[0]-b[0]).slice(0,k);const viz=new Set(ord.map(o=>o[1]));const v1=ord.filter(o=>P[o[1]][2]===1).length,cl=v1>k-v1?1:v1<k-v1?0:-1;
    ord.forEach(([_,i])=>S('line',{x1:px(q[0]),y1:py(q[1]),x2:px(P[i][0]),y2:py(P[i][1]),stroke:'#ffd166','stroke-width':1},svg));
    P.forEach((p,i)=>S('circle',{cx:px(p[0]),cy:py(p[1]),r:viz.has(i)?7:5,fill:p[2]?'#48cae4':'#ff8c42',stroke:viz.has(i)?'#fff':'none'},svg));
    S('rect',{x:px(q[0])-7,y:py(q[1])-7,width:14,height:14,fill:cl===1?'#48cae4':cl===0?'#ff8c42':'#9aa1b4',stroke:'#fff','stroke-width':2},svg);
    r.innerHTML=`Entre os ${k} vizinhos mais próximos (${met}): <span style="color:#48cae4">${v1} azuis</span> e <span style="color:#ff8c42">${k-v1} laranjas</span> → o quadrado é <b>${cl===1?'azul':cl===0?'laranja':'empate!'}</b>.<br><small>Clique perto da fronteira entre as nuvens e mude k: a classe pode virar. k par pode dar empate; por isso usam-se 3, 5 ou 7.</small>`}
  go();
};

/* ---- perceptron ---- */
W.perceptron=function(el){
  const {c,s,r}=mk(el,'Perceptron aprendendo portas lógicas');
  const alvos={AND:[0,0,0,1],OR:[0,1,1,1],XOR:[0,1,1,0]};let porta='AND',w=[0,0,0],ep=0,eta=0.1;const Xs=[[0,0],[0,1],[1,0],[1,1]];
  const mb=X('div','vctl','',c);Object.keys(alvos).forEach(k=>btn(mb,k,()=>{porta=k;w=[0,0,0];ep=0;go()}));btn(c,'Treinar 1 época',()=>{treina(1)});btn(c,'Treinar 20 épocas',()=>{treina(20)});
  const svg=mkSvg(s,200);
  function saida(x){return (w[0]+w[1]*x[0]+w[2]*x[1])>=0?1:0}
  function treina(n){for(let e=0;e<n;e++){ep++;Xs.forEach((x,i)=>{const E=alvos[porta][i]-saida(x);w[0]+=eta*E;w[1]+=eta*E*x[0];w[2]+=eta*E*x[1]})}go()}
  function go(){[...mb.children].forEach(b=>b.classList.toggle('on',b.textContent===porta));svg.innerHTML='';const px=x=>200+x*240,py=y=>170-y*140;
    if(Math.abs(w[2])>1e-9){const y=x=>-(w[0]+w[1]*x)/w[2];S('line',{x1:px(-0.5),y1:py(y(-0.5)),x2:px(1.5),y2:py(y(1.5)),stroke:'#ffd166','stroke-width':2},svg)}else if(Math.abs(w[1])>1e-9){const x0=-w[0]/w[1];S('line',{x1:px(x0),x2:px(x0),y1:10,y2:190,stroke:'#ffd166','stroke-width':2},svg)}
    let ok=0;Xs.forEach((x,i)=>{const a=alvos[porta][i],s2=saida(x);if(a===s2)ok++;S('circle',{cx:px(x[0]),cy:py(x[1]),r:14,fill:a?'#48cae4':'#ff8c42',stroke:a===s2?'#7ee07e':'#ff6b6b','stroke-width':3},svg);tx(svg,px(x[0]),py(x[1])+5,String(a),{'text-anchor':'middle',fill:'#0f1117'})});
    r.innerHTML=`Porta ${porta} · época ${ep} · pesos w₀ = ${fm(w[0],2)}, w₁ = ${fm(w[1],2)}, w₂ = ${fm(w[2],2)} · acertos: <b>${ok} de 4</b>${ok===4?' ✅':''}<br><small>A linha amarela é a fronteira w₀ + w₁x₁ + w₂x₂ = 0. AND e OR são aprendidas em poucas épocas. Na XOR, por mais que você treine, nenhuma reta separa os azuis dos laranjas: é preciso uma camada oculta (MLP).</small>`}
  go();
};

/* ---- k-means passo a passo ---- */
W.kmeans=function(el){
  const {c,s,r}=mk(el,'k-means passo a passo');
  let k=3,P=[],C=[],lab=[],fase=0,it=0;const cores=['#48cae4','#ff8c42','#7ee07e','#f15bb5','#ffd166'];
  sl(c,'k (grupos):',2,5,3,1,v=>{k=v;novo()});btn(c,'Próximo passo ▶',()=>passo());btn(c,'Novos dados',()=>novo(true));
  const svg=mkSvg(s,240);let sem=4;
  function novo(nd){if(nd)sem++;const R0=rng(sem);P=[];const ctr=[[2.5,2.5],[7,3],[5,7.5]];ctr.forEach(([a,b])=>{for(let i=0;i<20;i++){const z=normals(2,Math.floor(R0()*1e6));P.push([a+0.9*z[0],b+0.9*z[1]])}});C=[];for(let i=0;i<k;i++)C.push([1+R0()*8,1+R0()*8]);lab=P.map(()=>-1);fase=0;it=0;go()}
  function passo(){if(fase===0){lab=P.map(p=>{let b=0,bd=1e9;C.forEach((q,j)=>{const d=(p[0]-q[0])**2+(p[1]-q[1])**2;if(d<bd){bd=d;b=j}});return b});fase=1}else{C=C.map((q,j)=>{const g=P.filter((_,i)=>lab[i]===j);return g.length?[mean(g.map(p=>p[0])),mean(g.map(p=>p[1]))]:q});fase=0;it++}go()}
  function go(){svg.innerHTML='';const px=x=>40+560*x/10,py=y=>230-220*y/10;let w=0;
    P.forEach((p,i)=>{if(lab[i]>=0)w+=(p[0]-C[lab[i]][0])**2+(p[1]-C[lab[i]][1])**2;S('circle',{cx:px(p[0]),cy:py(p[1]),r:5,fill:lab[i]>=0?cores[lab[i]]:'#6b7389'},svg)});
    C.forEach((q,j)=>{S('path',{d:`M${px(q[0])-9},${py(q[1])} L${px(q[0])+9},${py(q[1])} M${px(q[0])},${py(q[1])-9} L${px(q[0])},${py(q[1])+9}`,stroke:cores[j],'stroke-width':4},svg);S('circle',{cx:px(q[0]),cy:py(q[1]),r:10,fill:'none',stroke:'#fff','stroke-width':2},svg)});
    r.innerHTML=`Iteração ${it} · próximo passo: <b>${fase===0?'atribuir cada ponto ao centroide mais próximo':'mover cada centroide para a média do seu grupo'}</b>${lab[0]>=0?` · WCSS = ${fm(w,1)}`:''}<br><small>Repita até os pontos pararem de trocar de cor. Com k diferente do número "natural" de nuvens, o k-means ainda forma k grupos. Teste "Novos dados" para ver inícios diferentes.</small>`}
  novo();
};

/* ---- PCA 2D ---- */
W.pca=function(el){
  const {c,s,r}=mk(el,'PCA: gire o eixo e procure a direção de maior variância');
  const R0=rng(12),P=[];for(let i=0;i<60;i++){const z=normals(2,Math.floor(R0()*1e6));const a=1.6*z[0],b=0.5*z[1];P.push([a*Math.cos(0.6)-b*Math.sin(0.6),a*Math.sin(0.6)+b*Math.cos(0.6)])}
  let ang=0;sl(c,'Ângulo do eixo (graus):',0,180,0,1,v=>{ang=v;go()});const mx=mean(P.map(p=>p[0])),my=mean(P.map(p=>p[1]));
  const vt=sum(P.map(p=>(p[0]-mx)**2+(p[1]-my)**2))/(P.length-1);
  btn(c,'Ir para o 1º componente',()=>{let best=0,bv=0;for(let a=0;a<180;a+=0.5){const v=vr(a);if(v>bv){bv=v;best=a}}ang=best;go()});
  function vr(a){const u=[Math.cos(a*Math.PI/180),Math.sin(a*Math.PI/180)];return sum(P.map(p=>((p[0]-mx)*u[0]+(p[1]-my)*u[1])**2))/(P.length-1)}
  const svg=mkSvg(s,240);
  function go(){svg.innerHTML='';const px=x=>320+x*55,py=y=>120-y*55,u=[Math.cos(ang*Math.PI/180),Math.sin(ang*Math.PI/180)];
    S('line',{x1:px(mx-5*u[0]),y1:py(my-5*u[1]),x2:px(mx+5*u[0]),y2:py(my+5*u[1]),stroke:'#ffd166','stroke-width':2},svg);
    P.forEach(p=>{const t=(p[0]-mx)*u[0]+(p[1]-my)*u[1],q=[mx+t*u[0],my+t*u[1]];S('line',{x1:px(p[0]),y1:py(p[1]),x2:px(q[0]),y2:py(q[1]),stroke:'#3a4157'},svg);S('circle',{cx:px(q[0]),cy:py(q[1]),r:3,fill:'#ffd166'},svg);S('circle',{cx:px(p[0]),cy:py(p[1]),r:4,fill:'#48cae4'},svg)});
    const v=vr(ang);r.innerHTML=`Variância das projeções no eixo amarelo: <b>${fm(v,3)}</b> de ${fm(vt,3)} no total → <b>${fm(100*v/vt,1)}%</b> da variância.<br><small>O 1º componente principal é a direção que deixa as projeções (pontos amarelos) mais espalhadas. O 2º é perpendicular a ele e explica o resto. Com 2 atributos bem correlacionados, um eixo só guarda quase tudo.</small>`}
  go();
};

/* ---- validação: complexidade × erro ---- */
W.validacao=function(el){
  const {c,s,r}=mk(el,'Overfitting: complexidade do modelo × erro no treino e no teste');
  const R0=rng(21),tr=[],te=[];for(let i=0;i<16;i++){const x=i/15;tr.push([x,Math.sin(2*Math.PI*x)+(R0()-0.5)*0.6])}for(let i=0;i<40;i++){const x=R0();te.push([x,Math.sin(2*Math.PI*x)+(R0()-0.5)*0.6])}
  let g=3;sl(c,'Grau do polinômio (complexidade):',0,12,3,1,v=>{g=v;go()});const svg=mkSvg(s,220);
  function fit(gr){const n=gr+1,A=[],b=[];for(let i=0;i<n;i++){A.push(Array(n).fill(0));b.push(0)}tr.forEach(([x,y])=>{for(let i=0;i<n;i++){b[i]+=y*x**i;for(let j=0;j<n;j++)A[i][j]+=x**(i+j)}});for(let i=0;i<n;i++)A[i][i]+=1e-9;
    for(let i=0;i<n;i++){let p=i;for(let k=i+1;k<n;k++)if(Math.abs(A[k][i])>Math.abs(A[p][i]))p=k;[A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]];for(let k=i+1;k<n;k++){const f=A[k][i]/A[i][i];for(let j=i;j<n;j++)A[k][j]-=f*A[i][j];b[k]-=f*b[i]}}
    const w=Array(n).fill(0);for(let i=n-1;i>=0;i--){let s2=b[i];for(let j=i+1;j<n;j++)s2-=A[i][j]*w[j];w[i]=s2/A[i][i]}return x=>w.reduce((s2,c2,i)=>s2+c2*x**i,0)}
  function rm(f,D){return Math.sqrt(mean(D.map(([x,y])=>(y-f(x))**2)))}
  function go(){svg.innerHTML='';const f=fit(g),px=x=>40+300*x,py=y=>110-y*55;
    S('path',{d:curveD(x=>Math.max(-2,Math.min(2,f(x))),0,1,px,py,200),fill:'none',stroke:'#ffd166','stroke-width':2.5},svg);te.forEach(([x,y])=>S('circle',{cx:px(x),cy:py(y),r:3,fill:'#9aa1b4'},svg));tr.forEach(([x,y])=>S('circle',{cx:px(x),cy:py(y),r:5,fill:'#48cae4'},svg));
    const L=380,qx=d=>L+240*d/12,qy=v=>200-180*Math.min(v,1.2)/1.2;let d1='',d2='';for(let d=0;d<=12;d++){const ff=fit(d);d1+=(d?'L':'M')+qx(d)+','+qy(rm(ff,tr));d2+=(d?'L':'M')+qx(d)+','+qy(rm(ff,te))}
    S('path',{d:d1,fill:'none',stroke:'#48cae4','stroke-width':2.5},svg);S('path',{d:d2,fill:'none',stroke:'#f15bb5','stroke-width':2.5},svg);S('line',{x1:qx(g),x2:qx(g),y1:20,y2:200,stroke:'#ffd166','stroke-dasharray':'4 4'},svg);tx(svg,L,14,'erro (RMSE) × grau',{});tx(svg,L+240,14,'azul: treino · rosa: teste',{'text-anchor':'end'});
    const et=rm(f,tr),ev=rm(f,te);r.innerHTML=`Grau ${g}: RMSE no treino = <b>${fm(et,3)}</b> · no teste = <b>${fm(ev,3)}</b> → ${g<=1?'UNDERFITTING (simples demais)':ev>et*1.6&&g>=7?'OVERFITTING (decorou o treino)':'bom equilíbrio'}<br><small>O erro de treino só cai quando a complexidade sobe, mas o de teste volta a subir: o modelo passa a decorar o ruído. É por isso que a avaliação é sempre em dados que o modelo não viu.</small>`}
  go();
};

/* ---- matriz de confusão e ROC ---- */
W.confusao=function(el){
  const {c,s,r}=mk(el,'Mude o limiar e veja a matriz de confusão e a curva ROC');
  const R0=rng(9),D=[];for(let i=0;i<60;i++){const pos=i<20;const z=normals(1,i+50)[0];D.push([pos?1:0,1/(1+Math.exp(-(pos?1.2:-1.0)-1.1*z))])}
  let lim=0.5;sl(c,'Limiar de decisão:',0.05,0.95,0.5,0.01,v=>{lim=v;go()});const box=X('div','',null,s);const svg=mkSvg(s,200);
  function conta(t){let TP=0,FP=0,FN=0,TN=0;D.forEach(([y,p])=>{const h=p>=t?1:0;if(h&&y)TP++;else if(h&&!y)FP++;else if(!h&&y)FN++;else TN++});return{TP,FP,FN,TN}}
  function go(){const m=conta(lim),rec=m.TP/(m.TP+m.FN),esp=m.TN/(m.TN+m.FP),prec=m.TP+m.FP?m.TP/(m.TP+m.FP):NaN,acc=(m.TP+m.TN)/60,f1=prec+rec?2*prec*rec/(prec+rec):NaN;
    box.innerHTML=`<table class="tb"><tr><th></th><th>real 1</th><th>real 0</th></tr><tr><th>previsto 1</th><td style="color:#7ee07e"><b>TP = ${m.TP}</b></td><td style="color:#ffd166">FP = ${m.FP}</td></tr><tr><th>previsto 0</th><td style="color:#ff6b6b">FN = ${m.FN}</td><td style="color:#48cae4"><b>TN = ${m.TN}</b></td></tr></table>`;
    svg.innerHTML='';const px=v=>230+200*v,py=v=>190-180*v;S('rect',{x:230,y:10,width:200,height:180,fill:'none',stroke:'#3a4157'},svg);S('line',{x1:px(0),y1:py(0),x2:px(1),y2:py(1),stroke:'#6b7389','stroke-dasharray':'4 4'},svg);
    const pts=[];for(let t=1.01;t>=-0.01;t-=0.01){const q=conta(t);pts.push([q.FP/40,q.TP/20])}let auc=0;for(let i=1;i<pts.length;i++)auc+=(pts[i][0]-pts[i-1][0])*(pts[i][1]+pts[i-1][1])/2;
    S('path',{d:pts.map((p,i)=>(i?'L':'M')+px(p[0]).toFixed(1)+','+py(p[1]).toFixed(1)).join(' '),fill:'none',stroke:'#f15bb5','stroke-width':3},svg);S('circle',{cx:px(1-esp),cy:py(rec),r:7,fill:'#ffd166'},svg);
    tx(svg,330,205,'taxa de falsos positivos (1 − especificidade)',{'text-anchor':'middle','font-size':'10'});tx(svg,222,100,'recall',{'text-anchor':'end'});
    r.innerHTML=`Acurácia = ${fm(acc,3)} · recall = <b>${fm(rec,3)}</b> · especificidade = ${fm(esp,3)} · precisão = <b>${fm(prec,3)}</b> · F1 = ${fm(f1,3)} · <b>AUC = ${fm(auc,3)}</b><br><small>Baixar o limiar aumenta o recall (menos FN) mas traz mais FP. O ponto amarelo anda sobre a curva ROC; a área sob ela (AUC) não depende do limiar: 0,5 é chute, 1 é perfeito. (20 positivos e 40 negativos simulados.)</small>`}
  go();
};

/* ---- métricas de regressão ---- */
W.metricasreg=function(el){
  const {c,s,r}=mk(el,'MAE, RMSE e R²: aumente um erro e veja quem reage mais');
  const real=[20,22,25,30,27,24];let p=[21,20,25,29,28,24];
  p.forEach((v,i)=>sl(c,'previsão '+(i+1)+' (real '+real[i]+'):',10,45,v,0.5,x=>{p[i]=x;go()}));const svg=mkSvg(s,120);
  function go(){svg.innerHTML='';const e=real.map((y,i)=>y-p[i]),mae=mean(e.map(Math.abs)),rmse=Math.sqrt(mean(e.map(x=>x*x))),my=mean(real),r2=1-sum(e.map(x=>x*x))/sum(real.map(y=>(y-my)**2));
    real.forEach((y,i)=>{const x=60+i*95;S('circle',{cx:x,cy:110-2.2*y,r:6,fill:'#48cae4'},svg);S('circle',{cx:x+18,cy:110-2.2*p[i],r:6,fill:'#ffd166'},svg);S('line',{x1:x,x2:x+18,y1:110-2.2*y,y2:110-2.2*p[i],stroke:'#ff6b6b'},svg)});
    r.innerHTML=`MAE = <b>${fm(mae,2)}</b> · RMSE = <b>${fm(rmse,2)}</b> · R² = <b>${fm(r2,3)}</b><br><small>Azul = real, amarelo = previsto. Aumente muito UM erro: o RMSE sobe bem mais que o MAE (os erros são elevados ao quadrado). Se o modelo errar mais do que "chutar sempre a média" (${fm(my,1)}), o R² fica negativo.</small>`}
  go();
};

/* ---- nuvem: pagar pelo uso × servidor próprio ---- */
W.nuvem=function(el){
  const {c,s,r}=mk(el,'Nuvem × servidor próprio: quando compensa?');
  let h=120,ph=0.5,fixo=150;sl(c,'Horas de uso por mês:',0,744,120,4,v=>{h=v;go()});sl(c,'Preço por hora na nuvem (R$):',0.1,3,0.5,0.05,v=>{ph=v;go()});sl(c,'Custo mensal do servidor próprio (R$):',20,600,150,10,v=>{fixo=v;go()});
  const svg=mkSvg(s,180);
  function go(){svg.innerHTML='';const px=x=>40+580*x/744,mx=Math.max(744*ph,fixo)*1.1,py=y=>160-150*y/mx;S('line',{x1:40,x2:620,y1:160,y2:160,stroke:'#6b7389'},svg);
    S('line',{x1:px(0),y1:py(0),x2:px(744),y2:py(744*ph),stroke:'#48cae4','stroke-width':3},svg);S('line',{x1:px(0),y1:py(fixo),x2:px(744),y2:py(fixo),stroke:'#ff8c42','stroke-width':3},svg);
    S('line',{x1:px(h),x2:px(h),y1:10,y2:160,stroke:'#ffd166','stroke-dasharray':'4 4'},svg);[0,186,372,558,744].forEach(x=>tx(svg,px(x),174,x+' h',{'text-anchor':'middle'}));
    tx(svg,620,14,'azul: nuvem (pague pelo uso) · laranja: servidor próprio',{'text-anchor':'end'});
    const cn=h*ph,eq=fixo/ph;r.innerHTML=`Neste mês: nuvem R$ ${fm(cn,2)} × próprio R$ ${fm(fixo,2)} → <b>${cn<fixo?'a nuvem sai mais barata':'o servidor próprio sai mais barato'}</b>. Empate em ${fm(eq,0)} horas/mês.<br><small>Uso esporádico ou que varia muito favorece a nuvem (e ela ainda escala na hora); uso contínuo e intenso pode sair mais caro no longo prazo. Também pesam segurança, dependência de internet e manutenção.</small>`}
  go();
};

/* ===== NOVOS FIM ===== */

export { W };
