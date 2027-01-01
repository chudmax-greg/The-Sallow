// ---------- Warwick's weekly levy and county work fee ----------
const TAX={levy:4,sales:.06,fee:.08,treasury:0,debt:0,week:0,lastWeek:0,collected:0,spent:0,wallFund:0};
function taxWeek(){return Math.floor((Math.max(1,day)-1)/7)}
function taxRate(role){return{banker:6,trader:6,mayor:5,doctor:4,arms:4,tinker:4,barkeep:4,produce:3,guard:3,farmer:2,preacher:2,resident:2,scav:0,landlord:6,grocer:5,butcher:4,clothier:4,gunsmith:5,blacksmith:4,printer:2,registrar:2,seamstress:1,labourer:1,clerk:1,carpenter:2,laundress:1,hallkeeper:1}[role]??2}
function payFee(amt){if(P.cash>=amt){P.cash-=amt;return true}const rest=amt-P.cash;if(BANK_BAL>=rest){P.cash=0;BANK_BAL-=rest;return true}return false}
function countyPay(gross){const fee=Math.round(gross*TAX.fee);let net=gross-fee,debtPaid=0;if(TAX.debt>0){debtPaid=Math.min(TAX.debt,net);TAX.debt-=debtPaid;net-=debtPaid;TAX.treasury+=debtPaid;TAX.collected+=debtPaid}TAX.treasury+=fee;TAX.collected+=fee;BANK_BAL+=net;return{net,fee,debtPaid}}
function checkTax(){standDay();const w=taxWeek();if(w<=TAX.week){if(w<TAX.week)TAX.week=w;return}TAX.week=w;TAX.lastWeek=w;TAX.collected=0;TAX.spent=0;
  let npcTotal=0,grudges=0;
  for(const n of G){if(n.dead||n.settler)continue;const due=Math.round(taxRate(n.role)*TAX.levy/4);if(due<=0)continue;if(npcPay(n,due)){npcTotal+=due;n.taxPain=(n.taxPain||0)+1}else{n.taxDebt=(n.taxDebt||0)+due;n.taxPain=(n.taxPain||0)+2;grudges++;n.opinion=(n.opinion||0)-1}if(n.taxPain>1&&n.taxPain%2===0)grudges++}
  TAX.treasury+=npcTotal;TAX.collected+=npcTotal;
  let due=levyDue(TAX.debt+TAX.levy),paid=0;let c=Math.min(P.cash,due);P.cash-=c;due-=c;paid+=c;if(due>0){const b=Math.min(BANK_BAL,due);BANK_BAL-=b;due-=b;paid+=b}TAX.debt=due;TAX.treasury+=paid;TAX.collected+=paid;
  skimLevy();const stip=payPublic();
  let wall=0;const nr=WALL_REPAIRS.find(r=>r.id==='north');if(nr&&!nr.fixed){wall=Math.min(6,Math.floor(TAX.treasury));TAX.treasury-=wall;TAX.wallFund=(TAX.wallFund||0)+wall;TAX.spent+=wall}
  mayorDecides();
  msg(`The weekly levy is collected: $${paid} from you and $${npcTotal} from Warwick folk. $${stip} paid out in town wages${wall?`, $${wall} to the north wall fund`:''}.${TAX.debt>0?` You still owe $${TAX.debt}.`:''}`);
  if(grudges){};
  const mayor=G.find(n=>n.role==='mayor')||null;const r=addNews('The weekly levy came off everyone\'s pay again.','The mayor is sitting on a fat levy chest while the wall still leaks.',mayor,null,null,0);
  for(const n of G){if(n.dead||n.settler)continue;if(Math.random()<.35){n.knownNews=n.knownNews||[];if(!n.knownNews.includes(r.id))n.knownNews.push(r.id);n.taxPain=(n.taxPain||0)+1}}}


// ---- Warwick's public payroll: the treasury pays the watch and the town's own people. Short of money, some go unpaid ----
const PRIVATE_PAY=[['grocer','clerk',35]];   // shop staff are paid by their employer
const PUBLIC_PAY={guard:60,mayor:70,registrar:45,hallkeeper:35,doctor:20,labourer:30,resident:15,banker:30};
function publicStaff(){return G.filter(n=>!n.dead&&!n.settlement&&!n.settler&&PUBLIC_PAY[n.role])}
function payPublic(){let out=0;TAX.lastIncome=TAX.afterPay==null?null:Math.round(TAX.treasury-TAX.afterPay);   /* everything that came in since last payday */
  for(const [boss,role,amt] of PRIVATE_PAY){const b=G.find(n=>n.role===boss&&!n.dead),w=G.find(n=>n.role===role&&!n.dead);if(b&&w){if(npcPay(b,amt)){w.bank=(w.bank|0)+amt;w.unpaid=0}else w.unpaid=(w.unpaid|0)+1}}
  const staff=publicStaff().sort((a,b)=>(a.guard?0:1)-(b.guard?0:1));   // the watch is paid first
  for(const n of staff){const amt=PUBLIC_PAY[n.role];if(TAX.treasury>=amt){TAX.treasury-=amt;n.bank=(n.bank||0)+amt;out+=amt;n.unpaid=0}else{n.unpaid=(n.unpaid||0)+1;n.opinion=(n.opinion||0)-1}}
  TAX.spent+=out;TAX.lastPayroll=out;TAX.afterPay=TAX.treasury;
  // an unpaid watch stops showing up, then walks away
  for(const g of staff){if(!g.guard||!(g.unpaid>=4))continue;removeQuiet(g);addNews(`${g.name} has quit the watch. Nobody has paid them in a month.`,null,null,null,null,0);NPC_DEATHS.push({name:g.name,role:'guard',guard:true,settler:'',armed:true,day,hour:Math.round(clock*10)/10,near:false,cause:'quit the watch (unpaid)'})}
  return out}
// the mayor sets the levy and the sales tax each week from what the treasury needs; nobody can stop him
function mayorDecides(){const need=Object.entries(PUBLIC_PAY).reduce((a,[r,p])=>a+p*G.filter(n=>!n.dead&&!n.settlement&&!n.settler&&n.role===r).length,0),t=TAX.treasury,mayor=G.find(n=>n.role==='mayor'&&!n.dead);
  const inc=TAX.lastIncome==null?need:TAX.lastIncome;
  const was=[TAX.levy,TAX.sales];if(TAX.hadBreach){TAX.hadBreach=0;TAX.levy=Math.min(12,TAX.levy+2)}   /* the wall came down this week: the mayor wants money for it */
  else if(inc<need*.9&&t<need*.6){TAX.levy=Math.min(12,TAX.levy+1);TAX.sales=Math.min(.2,+(TAX.sales+.01).toFixed(2))}
  else if((inc>need*1.25||t>need*3)&&TAX.levy>2){TAX.levy=Math.max(2,TAX.levy-1);TAX.sales=Math.max(.03,+(TAX.sales-.01).toFixed(2))}
  if(TAX.levy!==was[0]||TAX.sales!==was[1]){const up=TAX.levy>was[0]||TAX.sales>was[1];
    addNews(`The mayor ${up?'raised':'lowered'} the levy to $${TAX.levy} and the sales tax to ${Math.round(TAX.sales*100)}%.`,up?'The mayor is lining his own pockets again.':null,mayor,null,null,0);
    if(started)msg(`Notice at the town hall: the weekly levy is now $${TAX.levy}, sales tax ${Math.round(TAX.sales*100)}%.`)}}
