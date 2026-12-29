const theme = document.body.className
const page = document.body.dataset.screen
const icon = name => '<svg aria-hidden="true" '+icons[name]
const join = (items, render) => items.map(render).join('')
const url = name => theme+'-'+name.toLowerCase()+'.html'
const money = n => '$'+n.toLocaleString('en-US')
const stages = ['New','Qualified','Proposal','Negotiation','Won','Lost']
const chances = [5,15,50,70,100,0]
const colors = ['#06D6A0','#FFC145','#F78C6B','#118AB2','#06D6A0','#CDD8DB']
const deals = [
  [['Store rollout','Northline',42000,'Feb 12'],['Team licenses','Fieldwork',18500,'Jan 22'],['Studio expansion','Forma',26000,'Feb 18'],['Service plan','Elm & Co.',12500,'Jan 15'],['Regional launch','Orbit Labs',21000,'Mar 10']],
  [['Annual renewal','Goodsoil',32000,'Dec 22'],['Fleet upgrade','Beacon',27500,'Jan 19'],['Onboarding','Cedar Works',14500,'Jan 28'],['Site survey','Waypoint',16000,'Feb 08']],
  [['Warehouse fit-out','Atlas Supply',36000,'Jan 08'],['Retail pilot','Juniper',18000,'Dec 24'],['Support contract','Meridian',14000,'Feb 02']],
  [['West coast launch','Summit',24500,'Dec 31'],['Platform renewal','Halcyon',16000,'Jan 05'],['Training series','Linden',9500,'Jan 14']],
  [['Flagship store','Fable',28500,'Dec 29'],['Systems audit','Tidewater',8500,'Dec 18'],['New offices','Mosaic',22000,'Dec 12'],['Yearly support','Pinecone',13000,'Dec 03']],
  [['Spring campaign','Aster',11000,'Dec 19'],['Data migration','Delta House',24000,'Dec 04']]
]
const totals = deals.map(list=>list.reduce((sum,d)=>sum+d[2],0))
const forecast = totals.map((n,i)=>n*chances[i]/100)
const open = list=>list.slice(0,4).reduce((a,b)=>a+b)
const count = open(deals.map(d=>d.length))
const late = (d,i)=>i<4 && d[3].startsWith('Dec') && +d[3].slice(4)<29
const nav = ['Dashboard','Organizations','Contacts','Deals','Pipeline']
const logo = `<svg width="37" height="36" viewBox="0 0 37 36" aria-hidden="true"><path fill="#06D6A0" d="M0 32 14 4h10L10 32Z"/><path fill="#FFC145" d="m16 32 10-20 5 10-5 10Z"/><path fill="#F78C6B" d="m29 32 4-8 4 8Z"/></svg>`
const sidebar = `<aside><div class="brand">${logo}<span>Accountable</span></div>
<nav>${join(nav,(n,i)=>`<a title="${n}" ${i===0||i===4?'href="'+url(n)+'"':''} class="${page===n?'active':''}">${icon(['layout-dashboard','building-2','users','circle-dollar-sign','columns-3'][i])}<span>${n}</span></a>`)}</nav>
<div class="local">${icon('hard-drive')}<span>Saved locally</span></div></aside>`

function summary(){
  const values=[money(open(totals)),money(open(forecast)),count]
  const labels=['Open value','Expected revenue','Open deals']
  const symbols=['briefcase-business','target','layers-3']
  const strip = join(totals.slice(0,4),(v,i)=>`<i style="flex:${v};background:${colors[i]}"></i>`)
  return `<a class="summary" href="${url('Pipeline')}">${join(labels,(l,i)=>`<div class="metric">
    <div class="symbol">${icon(symbols[i])}</div><div><div class="label">${l}</div><strong>${values[i]}</strong></div>
    ${theme==='horizon'&&i===0?'<div class="strip">'+strip+'</div>':''}
    </div>`)}</a>`
}

function chart(){
  const months=['Jul','Aug','Sep','Oct','Nov','Dec']
  const revenue=[24500,41500,29500,58000,46000,totals[4]]
  const wins=[2,3,2,4,3,deals[4].length]
  const overlay=theme==='horizon'
  const bar=theme==='folio'?'#F78C6B':overlay?'#FFC145':'#06D6A0'
  const line=theme==='folio'?'#08775f':'#118AB2'
  const split=theme==='folio'
  const baseline=split?127:202
  const x=i=>84+114*i, y=i=>baseline-revenue[i]/80000*(split?100:180)
  const path=months.map((m,i)=>i===0?'M84 '+y(i):theme==='harbor'?
    `C${x(i)-57} ${y(i-1)} ${x(i)-57} ${y(i)} ${x(i)} ${y(i)}`:`L${x(i)} ${y(i)}`).join(' ')
  return `<section class="trend"><div class="row"><h2>Sales won</h2><small>Jul – Dec 2026</small></div>
    <div class="legend"><i style="background:${line}"></i>Revenue won (USD)<i style="background:${bar}"></i>Deals won</div>
    <svg class="chart" viewBox="0 0 724 242">
    ${join([0,20,40,60,80],(v,i)=>`<text x="0" y="${baseline+5-i*(split?25:45)}">$${v?v+'k':0}</text><path d="M50 ${baseline-i*(split?25:45)}H700" stroke="#dae5e8" stroke-dasharray="4 4"/>`)}
    ${overlay?'':`<path d="${path}V${baseline}H84Z" fill="${line}" opacity=".07"/>`}
    ${join(months,(m,i)=>`<rect x="${x(i)-(overlay?29:18)}" y="${202-wins[i]*(overlay?24:13)}" width="${overlay?58:36}" height="${wins[i]*(overlay?24:13)}" rx="5" fill="${bar}"/><text text-anchor="middle" x="${x(i)}" y="194" class="num">${wins[i]}</text>
    <text text-anchor="middle" x="${x(i)}" y="229">${m}</text>`)}
    <path d="${path}" fill="none" stroke="${line}" stroke-width="3.5" stroke-linejoin="round"/>
    ${join(months,(m,i)=>`<g tabindex="0" aria-label="${m} 2026, ${money(revenue[i])}, ${wins[i]} deals">
    <circle cx="${x(i)}" cy="${y(i)}" r="5" fill="white" stroke="${line}" stroke-width="3"/>
    <rect x="${x(i)-52}" y="0" width="104" height="230" fill="transparent"/>
    <text class="tip num" text-anchor="middle" x="${x(i)}" y="${y(i)-13}">${money(revenue[i])}</text></g>`)}
    </svg></section>`
}

function funnel(){
  return `<section class="funnel"><h2>Open value by stage</h2><div class="bands">${join(stages.slice(0,4),(s,i)=>{
    const width=100*totals[i]/Math.max(...totals.slice(0,4))
    return `<div><div class="row"><b>${s} <em>${deals[i].length}</em></b><strong>${money(totals[i])}</strong></div>
      <div class="track"><div style="width:${width}%;background:${colors[i]}"></div></div></div>`
  })}</div></section>`
}

const tasks=[
 ['Overdue','Dec 22','Confirm renewal terms','Annual renewal'],
 ['Overdue','Dec 24','Send revised quote','Retail pilot'],
 ['Today','Dec 29','Review floor plan','Warehouse fit-out'],
 ['Today','Dec 29','Call purchasing lead','West coast launch'],
 ['Upcoming','Dec 30','Share rollout schedule','Store rollout'],
 ['Upcoming','Jan 05','Confirm license count','Platform renewal']
]
const events=[
 ['circle-check','Flagship store','Moved from Negotiation to Won','11:42 AM'],
 ['phone','Annual renewal','Called about renewal terms','10:18 AM'],
 ['arrow-right-left','Platform renewal','Moved from Proposal to Negotiation','9:34 AM'],
 ['mail','Retail pilot','Sent pricing options','Dec 28'],
 ['notebook-pen','Site survey','Confirmed site access','Dec 28'],
 ['phone','New offices','Scheduled handover','Dec 27'],
 ['mail','Fleet upgrade','Shared delivery dates','Dec 26'],
 ['arrow-right-left','Retail pilot','Moved from Qualified to Proposal','Dec 23'],
 ['phone','Service plan','Discussed coverage','Dec 22'],
 ['mail','Training series','Sent final outline','Dec 21']
]
const link = name=>`<a href="${url('Pipeline')}#${name.replaceAll(' ','-')}">${name}</a>`
function dashboard(){
 return `<div class="grid">${chart()}${funnel()}
 <section class="feed"><h2>Follow-ups <em>${tasks.length}</em></h2>
 ${join(tasks,([group,date,task,name],i)=>`${tasks[i-1]?.[0]!==group?'<h3>'+group+'</h3>':''}
 <div class="item"><input type="checkbox" aria-label="Mark done: ${task}"><div><b>${task}</b>${link(name)}</div><time class="${i<2?'alert':''}">${date}</time></div>`)}
 </section>
 <section class="feed"><h2>Recent activity</h2>${join(events,([symbol,name,desc,date])=>`<div class="item"><div class="badge ${symbol}">${icon(symbol)}</div><div>${link(name)}<small>${desc}</small></div><time>${date}</time></div>`)}
 </section></div>`
}

function card(d,i,j){
 const [name,org,value,date]=d
 const initials=org.split(' ').map(w=>w[0]).join('').slice(0,2)
 const company=`<div class="company"><span style="--tint:${colors[(i+j)%4]}">${initials}</span>${org}</div>`
 const price=`<div class="row price"><strong>${money(value)}</strong><em>${chances[i]}%</em></div>`
 const due=`<div class="due ${late(d,i)?'alert':''}">${icon(late(d,i)?'triangle-alert':'calendar-days')}${date}${late(d,i)?'<b>Late</b>':''}</div>`
 const title=`<b>${name}</b>`
 return `<article tabindex="0" id="${name.replaceAll(' ','-')}">${theme==='folio'?price+title+company+due:theme==='horizon'?company+title+price+due:title+company+price+due}</article>`
}

function pipeline(){
 return `<div class="board">${join(stages,(stage,i)=>`<div class="lane" style="--stage:${colors[i]}">
 <header><div class="row"><h2>${i===4?icon('circle-check'):'<i></i>'}${stage}</h2><em>${deals[i].length}</em></div>
 <strong>${money(totals[i])}</strong>
 <small>Expected <span>${money(forecast[i])}</span></small></header>
 ${i===0?'<button>'+icon('plus')+'Add deal</button>':''}
 ${join(deals[i],(d,j)=>card(d,i,j))}</div>`)}</div>`
}

document.body.insertAdjacentHTML('beforeend',sidebar+`<main>
<div class="heading"><h1>${page}</h1><div class="date">${icon('calendar-days')}Tuesday, Dec 29, 2026</div>
${page==='Dashboard'?`<a class="cta" href="${url('Pipeline')}">Open pipeline ${icon('arrow-right')}</a>`:''}</div>
${summary()}${page==='Dashboard'?dashboard():pipeline()}</main>`)

