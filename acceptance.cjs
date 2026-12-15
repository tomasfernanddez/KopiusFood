const { createServer } = require('./server.cjs');
const K = require('./core.js');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { existsSync } = require('node:fs');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

function modelChecks() {
  const day = '2026-11-24';
  const prior = K.add(day,-1);
  const at = K.instant(prior,'09:00');
  const s = K.seed(K.instant(day,'09:00'));
  s.checked=at;
  assert.equal(K.staff(s).length, 10);
  assert.equal(K.confirmed(s, day).length, 6);
  assert.equal(K.pending(s, day).length, 4);
  assert.throws(() => K.change(s, 'u0', { day, user:'u9', dish:'d0' }, at), /permiso|acceso/);
  assert.throws(() => K.change(s, 'u0', { day, dish:'d0', details:'a'.repeat(251) }, at), /250/);
  K.change(s, 'u0', { day, dish:'d0', details:'Sin sal' }, at);
  const id = K.order(s,day,'u0').id;
  assert.equal(K.change(s, 'u0', { day, dish:'d0', details:'Sin sal' }, at), false);
  s.dishes[0].name = 'Milanesa especial';
  K.change(s, 'u0', { day, dish:'d0', details:'Sin salsa' }, at);
  assert.equal(K.order(s,day,'u0').id, id);
  assert.equal(K.order(s,day,'u0').dishName, 'Milanesa de carne con papas fritas');
  const cutoff = K.instant(prior,'13:00');
  assert.equal(K.plan(s,day,at).cutoff,cutoff);
  assert.equal(K.plan(s,day,at).cutoffDay,prior);
  assert.throws(() => K.change(s,'u0',{day,cancel:true},cutoff), /Ya no/);
  assert.equal(K.tick(s,cutoff), true);
  assert.equal(s.sends.filter(e=>e.day===day).length,1);
  assert.throws(()=>K.reopen(s,'admin',day,day,'11:15',cutoff),/anteriores/);
  K.reopen(s, 'admin', day, prior, '13:15', cutoff);
  K.tick(s, K.instant(prior,'13:15'));
  assert.equal(s.sends.filter(e=>e.day===day).length,1);
  K.change(s, 'admin', {day,user:'u0',cancel:true}, K.instant(prior,'13:16'));
  assert.equal(K.sendStatus(s,day),'Desactualizado');
  const updated = K.send(s,day,'admin','Manual',K.instant(prior,'13:16'));
  assert.equal(updated.status,'Reenviado (simulado)');
  assert.ok(!updated.body.includes('Sin salsa'));
  assert.ok(!updated.body.includes('@example.com'));
  assert.throws(()=>K.exception(s,'admin',day,{enabled:false},false,at),/Confirmá/);
  K.exception(s,'admin',day,{enabled:false},true,at);
  assert.equal(K.confirmed(s,day).length,0);
  assert.equal(K.plan(s,day,at).status,'No habilitada');
  const thursday='2026-11-26', wednesday='2026-11-25';
  assert.throws(()=>K.exception(s,'admin',thursday,{enabled:true,cutoffDay:thursday,time:'13:00'},false,at),/anterior/);
  const early=K.seed(at);
  K.exception(early,'admin',thursday,{enabled:true,cutoffDay:wednesday,time:'13:00'},false,at);
  K.change(early,'u0',{day:thursday,dish:'d1'},at);
  K.tick(early,K.instant(wednesday,'12:01'));
  assert.ok(early.notices.some(n=>n.message.includes('26/11/2026')&&n.message.includes('60 min')));
  K.tick(early,K.instant(wednesday,'13:00'));
  assert.ok(early.sends.some(e=>e.day===thursday&&e.at===K.instant(wednesday,'13:00')));
  assert.throws(()=>K.change(early,'u0',{day:thursday,dish:'d0'},K.instant(thursday,'09:00')),/Ya no/);
  delete s.deadlineVersion;
  s.settings.cutoff='11:00';
  s.reopened[day]=K.instant(day,'15:00');
  const count=s.orders.length;
  K.migrate(s,at);
  assert.equal(s.settings.cutoff,'13:00');
  assert.equal(s.reopened[day],undefined);
  assert.equal(s.orders.length,count);
  console.log('✓ Reglas de negocio, límites, integridad, nombres históricos y deduplicación');
}

async function browserChecks(day) {
  const check = (condition, message) => { if(!condition) throw new Error(message); };
  const sleep = (ms=35) => new Promise(resolve=>setTimeout(resolve,ms));
  const frame = document.createElement('iframe');
  Object.assign(frame.style,{width:'100%',height:'100vh',border:'0'});
  document.body.style.margin='0';
  const blank = new Promise(resolve=>frame.addEventListener('load',resolve,{once:true}));
  frame.src='/';
  document.body.append(frame);
  await blank;
  const win = () => frame.contentWindow;
  const doc = () => frame.contentDocument;
  const get = selector => { const node=doc().querySelector(selector); check(node,'No existe '+selector); return node; };
  const all = selector => [...doc().querySelectorAll(selector)];
  const stored = () => JSON.parse(win().localStorage.getItem('kopius-food.v1'));
  async function click(selector) { const target=get(selector);check(!target.disabled,'Control deshabilitado '+selector);target.click();await sleep(); }
  async function submit(selector) { get(selector).requestSubmit();await sleep(60); }
  function fill(selector,value) { get(selector).value=value; }
  async function change(selector,value) {
    const el=get(selector);el.value=value;el.dispatchEvent(new (win().Event)('change',{bubbles:true}));await sleep();
  }
  const nav = async page => {
    if(frame.clientWidth<761) await click('.hamburger');
    await click('.sidebar [data-page="'+page+'"]');
  };
  const action = (key,context='') => click(context+'[data-action="'+key+'"]');
  const modal = () => submit('#modal-form');
  function title(text) {check(get('h1').textContent===text,'Pantalla esperada: '+text+'; actual: '+get('h1').textContent);}
  function textIncludes(selector,text) { check(get(selector).textContent.includes(text),'Falta «'+text+'» en '+selector); }
  function demo(role) { return click('[data-role="'+role+'"]'); }
  async function reload() {
    const loaded=new Promise(resolve=>frame.addEventListener('load',resolve,{once:true}));
    win().location.reload();await loaded;await sleep();
  }
  async function clock(time) {
    await click('.topbar [data-action="clock"]');
    fill('#modal-form [name=time]',time);
    await modal();
    check(!get('#dialog').open,'El reloj no se guardó');
  }
  const orders = () => stored().orders.filter(o=>o.day===day);
  const shipments = () => stored().sends.filter(e=>e.day===day);
  const employees = () => stored().users.filter(u=>u.role==='employee');
  const print = [];
  const K=win().Kopius;
  const prior=K.add(day,-1);
  const first=K.seed(K.instant(day,'09:00'));
  first.clock=K.instant(prior,'09:00');
  first.checked=first.clock;
  win().localStorage.setItem('kopius-food.appearance','light');
  win().localStorage.setItem('kopius-food.v1',JSON.stringify(first));
  await reload();
  await action('theme');
  check(doc().documentElement.dataset.theme==='dark'&&get('[data-action=theme]').getAttribute('aria-pressed')==='true','No se activó modo oscuro');
  await reload();
  check(doc().documentElement.dataset.theme==='dark','El tema no persistió tras recargar');
  const luminance = color => {
    const levels=color.match(/\d+(?:\.\d+)?/g).slice(0,3).map(x=>Number(x)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
    return .2126*levels[0]+.7152*levels[1]+.0722*levels[2];
  };
  const contrast = (text,background) => {
    const a=luminance(text),b=luminance(background);
    return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
  };
  const mainStyle=win().getComputedStyle(get('.login-layout'));
  const formButton=win().getComputedStyle(get('#login-form .primary'));
  check(contrast(mainStyle.color,mainStyle.backgroundColor)>=4.5 && contrast(formButton.color,formButton.backgroundColor)>=4.5,'Contraste insuficiente en modo oscuro');
  check(get('.brand-logo').naturalWidth>0,'No se cargó el logo entregado');
  check((await doc().fonts.load('16px Poppins')).length>0,'No se cargó la tipografía local');
  fill('[name=login]','admin');fill('[name=password]','no');
  await submit('#login-form');
  textIncludes('#login-error','incorrectos');
  fill('[name=password]','1234');await submit('#login-form');
  title('Dashboard');
  textIncludes('.day-banner','23/11/2026 a las 13:00');
  await action('skip');check(doc().activeElement.id==='main','El enlace de salto no enfocó el contenido');
  await action('theme');check(doc().documentElement.dataset.theme==='light','No volvió el modo claro');
  const sidebarStyle=win().getComputedStyle(get('.sidebar'));
  const linkStyle=win().getComputedStyle(get('.sidebar [data-page=dashboard]'));
  check(contrast(linkStyle.color,linkStyle.backgroundColor)>=4.5&&contrast(sidebarStyle.color,sidebarStyle.backgroundColor)>=4.5,'Contraste insuficiente en modo claro');
  check(all('.stat-number').map(el=>el.textContent).join(',')==='10,6,4,6','Indicadores iniciales incorrectos');
  check(all('.bar-row').length>=3,'Falta distribución dinámica');
  for(const width of [1300,1024,768]) {
    frame.style.width=width+'px';await sleep();
    check(doc().documentElement.scrollWidth<=width,'Desbordamiento del dashboard a '+width+' px');
  }
  frame.style.width='100%';
  await nav('mine');title('Hola, Alex');
  await action('logout');
  fill('[name=login]','empleado');fill('[name=password]','4321');await submit('#login-form');
  title('Hola, Juan');
  check(!doc().querySelector('.sidebar [data-page=dashboard]'),'Navegación de admin visible a empleado');
  win().location.hash='#employees';await sleep();
  title('Hola, Juan');
  check(get('[data-action=review]').disabled,'Se puede confirmar sin plato');
  check(all('.dish-card').length===8,'Faltan platos iniciales');
  const imageLoads=await Promise.all(all('.food-image img').map(img=>new Promise(resolve=>{
    const pic=new (win().Image)();pic.onload=()=>resolve(pic.naturalWidth>0);pic.onerror=()=>resolve(false);pic.src=img.src;
  })));
  check(imageLoads.every(Boolean),'Faltan imágenes de platos');
  check(all('.dish-grid .photo-caption').length===8&&all('.dish-grid .photo-caption').every(el=>el.textContent==='Foto ilustrativa'),'Falta rotular las fotos');
  await click('input[name=dish][value=d0]');
  await click('input[name=dish][value=d1]');
  check(all('input[name=dish]:checked').length===1,'Se seleccionó más de un plato');
  fill('#details','Sin sal & <picante>');
  get('#details').dispatchEvent(new (win().Event)('input',{bubbles:true}));
  await action('review');textIncludes('#dialog','Sin sal & <picante>');await modal();
  check(orders().find(o=>o.user==='u0').dish==='d1','No se guardó el plato');
  await click('input[name=dish][value=d4]');await action('review');await modal();
  check(orders().filter(o=>o.user==='u0').length===1,'Pedido duplicado');
  check(orders().find(o=>o.user==='u0').modified,'Modificación sin registro');
  await action('cancel-mine');await action('dismiss','#dialog ');
  check(orders().find(o=>o.user==='u0').status==='Confirmado','Se canceló sin confirmación');
  await action('cancel-mine');await modal();
  check(orders().find(o=>o.user==='u0').status==='Cancelado','No se canceló el pedido');
  await nav('upcoming');title('Próximos pedidos');
  const upcoming=get('.upcoming-row [data-action=select-day]:not([data-day="'+day+'"])').dataset.day;
  await click('[data-action=select-day][data-day="'+upcoming+'"]');
  check(get('[data-control=myDay]').value===upcoming,'La jornada futura no fue seleccionada');
  await click('input[name=dish][value=d2]');await action('review');await modal();
  await nav('history');title('Mi historial');
  textIncludes('.table-wrap','Pedido futuro');
  await change('[data-control=filterStatus]','Cancelado');
  check(all('tbody tr').every(row=>row.textContent.includes('Cancelado')),'Filtro por estado incorrecto');
  await reload();title('Mi historial');
  check(stored().session==='u0','La sesión no se conservó');
  check(stored().orders.some(o=>o.user==='u0'&&o.day===upcoming&&o.status==='Confirmado'),'No se conservó el pedido futuro');
  frame.style.width='390px';await sleep();
  check(doc().documentElement.scrollWidth<=390,'Desbordamiento en historial móvil');
  await click('.hamburger');check(get('.hamburger').getAttribute('aria-expanded')==='true'&&get('.main-shell').inert,'Apertura accesible del menú');
  check(doc().activeElement.classList.contains('drawer-close'),'No se enfocó el menú móvil');
  doc().activeElement.dispatchEvent(new (win().KeyboardEvent)('keydown',{key:'Escape',bubbles:true}));
  await sleep();
  check(doc().activeElement.classList.contains('hamburger')&&!get('.main-shell').inert,'Escape no cerró el menú y devolvió el foco');
  await nav('mine');title('Hola, Juan');
  await change('[data-control=myDay]',day);
  check(doc().documentElement.scrollWidth<=390,'Desbordamiento en pedido móvil');
  await click('input[name=dish][value=d3]');await action('review');await modal();
  check(orders().find(o=>o.user==='u0').status==='Confirmado','El pedido móvil no se confirmó');
  await action('cancel-mine');await modal();
  await click('.hamburger');await action('logout');
  frame.style.width='100%';await demo('admin');title('Dashboard');
  print.push('Empleado: acceso, permisos, selección única, detalles, modificación, cancelación, anticipación, historial y recarga');
  print.push('Responsive: dashboard a 1300, 1024 y 768 px y pedido del empleado a 390 px');

  await nav('notices');await action('remind');await modal();
  check(stored().notices.some(n=>n.user==='u0'&&n.type==='Recordatorio simulado'),'No se emitió recordatorio manual');
  await clock('12:01');
  check(stored().notices.some(n=>n.message.includes('60 min')),'No se ejecutó recordatorio automático');
  await clock('13:01');
  check(shipments().length===1&&shipments()[0].type==='Automático','El cierre no generó un único envío automático');
  await action('logout');await demo('employee');title('Hola, Juan');
  await change('[data-control=myDay]',day);
  check(!all('input[name=dish]').some(input=>!input.disabled),'Empleado puede elegir tras el cierre');
  await nav('notices');textIncludes('.notifications','Recordatorio simulado');
  await action('read-notices');check(!all('.notifications .new').length,'Notificaciones siguen sin leer');
  await action('logout');await demo('admin');
  await nav('orders');title('Gestión de pedidos');
  await click('tr:has([data-id=u1]) [data-action=order-form]');
  fill('#modal-form [name=details]','Editar después del cierre');await modal();
  check(orders().find(o=>o.user==='u1').byRole==='admin','No se auditó el cambio del admin');
  textIncludes('.toolbar','Desactualizado');
  await action('pending');textIncludes('#dialog','Juan Pérez');await action('dismiss','#dialog ');
  await action('order-form','.toolbar ');
  fill('#modal-form [name=user]','u9');fill('#modal-form [name=dish]','d5');await modal();
  check(orders().some(o=>o.user==='u9'&&o.status==='Confirmado'),'Admin no creó pedido');
  check(shipments()[0].body.includes('Sin cebolla')&&!shipments()[0].body.includes('Editar después del cierre'),'El envío original cambió');
  await nav('catering');
  await action('text-preview');check(get('#export-text').value.includes('Editar después del cierre'),'El texto carece de cambios vigentes');
  check(!get('#export-text').value.includes('Juan Pérez'),'Se exportó un pedido cancelado');
  await action('copy','#dialog ');await action('txt','#dialog ');await action('dismiss','#dialog ');
  await action('xlsx');
  await action('send');textIncludes('#dialog','Editar después del cierre');await modal();
  check(shipments().length===2&&shipments()[0].status==='Reenviado (simulado)','No se registró reenvío');
  check(!shipments()[0].body.includes('@example.com'),'Se filtró un correo personal');
  await nav('shipments');await click('tbody [data-action=sent-preview]');textIncludes('#dialog','Editar después del cierre');await action('dismiss','#dialog ');
  await nav('orders');await action('reopen');
  fill('#modal-form [name=time]','14:00');await modal();
  textIncludes('.toolbar','Reabierta');
  await action('logout');await demo('employee');check(!get('input[name=dish]').disabled,'Empleado sigue bloqueado tras reapertura');
  await action('logout');await demo('admin');await clock('14:01');
  check(shipments().length===2,'Se duplicó automáticamente una versión ya enviada');
  print.push('Catering: recordatorios, cierre, envío automático, edición posterior, alertas, texto, Excel, reenvío y trazabilidad');

  await nav('menu');await action('dish-form','.page-head ');
  fill('#modal-form [name=name]','Plato de aceptación');fill('#modal-form [name=description]','Un plato para validar el ABM.');
  fill('#modal-form [name=ingredients]','Arroz y verduras');fill('#modal-form [name=category]','Prueba');
  await modal();title('Gestión del menú');
  const dish=stored().dishes.find(d=>d.name==='Plato de aceptación');
  check(dish?.active,'No se creó el plato');
  await click('[data-action=dish-toggle][data-id="'+dish.id+'"]');
  check(!stored().dishes.find(d=>d.id===dish.id).active,'No se deshabilitó el plato');
  await click('[data-action=dish-toggle][data-id="'+dish.id+'"]');
  await click('[data-action=dish-delete][data-id="'+dish.id+'"]');await modal();
  check(!stored().dishes.some(d=>d.id===dish.id),'No se eliminó el plato sin pedidos');
  await nav('employees');await action('employee-form','.page-head ');
  fill('#modal-form [name=first]','Cuenta');fill('#modal-form [name=last]','De prueba');fill('#modal-form [name=login]','cuentaqa');
  fill('#modal-form [name=email]','qa@example.com');fill('#modal-form [name=password]','1111');await modal();
  const account=employees().find(u=>u.login==='cuentaqa');
  check(account?.active,'No se creó empleado');
  await click('[data-action=password][data-id="'+account.id+'"]');fill('#modal-form [name=password]','2222');await modal();
  await click('[data-action=employee-history][data-id="'+account.id+'"]');textIncludes('#dialog','Sin pedidos');await action('dismiss','#dialog ');
  await click('[data-action=employee-toggle][data-id="'+account.id+'"]');await modal();
  check(employees().find(u=>u.id===account.id).active===false,'No se desactivó empleado');
  await action('logout');
  fill('[name=login]','cuentaqa');fill('[name=password]','2222');await submit('#login-form');textIncludes('#login-error','inactiva');
  await demo('admin');
  await nav('calendar');title('Calendario y horarios');
  fill('#schedule-form [name=advance]','21');fill('#schedule-form [name=time2]','13:10');await submit('#schedule-form');
  check(stored().settings.advance===21 && stored().settings.week[2].time==='13:10','No se guardó el horario');
  const thursday='2026-11-26';
  await click('[data-action=calendar-day][data-day="'+thursday+'"]');
  await action('exception');
  fill('#modal-form [name=cutoffDay]','2026-11-25');
  fill('#modal-form [name=time]','13:00');await modal();
  textIncludes('.calendar-selection','25/11/2026 a las 13:00');
  check(stored().exceptions[thursday].cutoffDay==='2026-11-25','No se guardó la fecha límite de la jornada');
  check(get('.date-cell.chosen .date-status').textContent==='+','El calendario depende del color para una excepción');
  await click('[data-action=calendar-day][data-day="'+day+'"]');
  await action('exception');fill('#modal-form [name=enabled]','no');fill('#modal-form [name=reason]','Feriado de prueba');await modal();
  textIncludes('#dialog','Se cancelarán');await modal();
  check(stored().exceptions[day].enabled===false&&orders().every(o=>o.status==='Cancelado'),'No se aplicó la excepción');
  await reload();title('Calendario y horarios');
  check(stored().settings.advance===21 && stored().exceptions[day].enabled===false,'No persistió la configuración');
  await nav('catering');fill('#catering-form [name=to]','invalido');
  await submit('#catering-form');check(get('#toast').textContent.includes('direcciones'),'Falta validación de destinatario');
  check(stored().notices.some(n=>n.message.includes('No se guardó la configuración')),'Faltó registrar el error de configuración');
  fill('#catering-form [name=to]','uno@example.com, dos@example.com');await submit('#catering-form');
  check(stored().catering.to.includes('dos@example.com'),'No persistieron múltiples destinatarios');
  await nav('settings');await action('reset-demo');await action('dismiss','#dialog ');
  check(stored().settings.advance===21,'El reset ocurrió sin confirmación');
  await action('reset-demo');await modal();
  check(stored().settings.advance===30&&!employees().some(u=>u.login==='cuentaqa'),'No se restauraron datos demo');
  print.push('Administración: horarios de entrega, excepción jueves 26 con límite miércoles 25, reapertura, ABM y reset');
  print.push('Interfaz: tema persistente, logo, fuente local, rótulos, salto al contenido y menú por teclado');
  return print;
}

async function waitFor(check, timeout=12000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    const value = await check();
    if (value) return value;
    await new Promise(resolve=>setTimeout(resolve,80));
  }
  throw new Error('La operación no respondió a tiempo.');
}
async function connect(url) {
  const socket = new WebSocket(url);
  const outstanding = new Map();
  const browserErrors = [];
  let counter = 0;
  await new Promise((resolve, reject) => {
    socket.addEventListener('open',resolve,{once:true});
    socket.addEventListener('error',reject,{once:true});
  });
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if(message.method==='Runtime.exceptionThrown') browserErrors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
    const pending = outstanding.get(message.id);
    if(!pending) return;
    outstanding.delete(message.id);
    if(message.error) pending.reject(new Error(message.error.message));
    else pending.resolve(message.result);
  });
  function send(method, params={}) {
    return new Promise((resolve,reject)=>{
      const id=++counter;
      outstanding.set(id,{resolve,reject});
      socket.send(JSON.stringify({id,method,params}));
    });
  }
  return {send,close:()=>socket.close(),browserErrors};
}
async function run() {
  modelChecks();
  const executable = [process.env.KOPIUS_BROWSER,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome','/usr/bin/chromium'].find(file=>file && existsSync(file));
  if(!executable) throw new Error('Indicá la ruta de Chrome o Edge con KOPIUS_BROWSER.');
  const temp=await fs.mkdtemp(path.join(os.tmpdir(),'kopius-test-'));
  const downloads=path.join(temp,'descargas');
  await fs.mkdir(downloads);
  const server=createServer({testPage:true});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port;
  const browser=spawn(executable,['--headless=new','--no-first-run','--disable-extensions','--disable-background-networking','--disable-gpu',
    '--remote-debugging-port=0','--user-data-dir='+path.join(temp,'perfil'),'about:blank'],{stdio:'ignore',windowsHide:true});
  let cdp;
  try {
    const port=await waitFor(async()=>{try{return (await fs.readFile(path.join(temp,'perfil','DevToolsActivePort'),'utf8')).split(/\r?\n/)[0];}catch{return null;}});
    const [target]=await fetch('http://127.0.0.1:'+port+'/json/list').then(r=>r.json());
    cdp=await connect(target.webSocketDebuggerUrl);
    await cdp.send('Runtime.enable');
    await cdp.send('Page.enable');
    await cdp.send('Page.setDownloadBehavior',{behavior:'allow',downloadPath:downloads});
    await cdp.send('Emulation.setDeviceMetricsOverride',{width:1370,height:900,deviceScaleFactor:1,mobile:false});
    await cdp.send('Page.navigate',{url:url+'/__test__'});
    await waitFor(async()=>{const r=await cdp.send('Runtime.evaluate',{expression:'location.href === '+JSON.stringify(url+'/__test__')+' && !!document.body',returnByValue:true});return r.result.value;});
    const day='2026-11-24';
    const result=await cdp.send('Runtime.evaluate',{expression:'('+browserChecks.toString()+')('+JSON.stringify(day)+')',awaitPromise:true,returnByValue:true,timeout:45000});
    if(result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    for(const item of result.result.value) console.log('✓ '+item);
    assert.deepEqual(cdp.browserErrors,[], 'Excepciones sin capturar en el navegador');
    const xlsx=path.join(downloads,'Pedidos_Kopius_'+day+'.xlsx');
    const txt=path.join(downloads,'Pedidos_Kopius_'+day+'.txt');
    await waitFor(()=>existsSync(xlsx)&&existsSync(txt), 6000);
    assert.match(await fs.readFile(txt,'utf8'),/Editar después del cierre/);
    assert.equal((await fs.readFile(xlsx)).subarray(0,4).toString('hex'),'504b0304');
    console.log('✓ Descargas reales desde el navegador');
    console.log('XLSX generado: '+xlsx);
    const local = pathToFileURL(path.join(__dirname,'index.html')).href;
    await cdp.send('Page.navigate',{url:local});
    await waitFor(async()=>{
      const r=await cdp.send('Runtime.evaluate',{expression:'location.protocol === "file:" && !!document.querySelector("#login-form")',returnByValue:true});
      return r.result.value;
    });
    await cdp.send('Runtime.evaluate',{expression:'document.querySelector("[data-role=employee]").click()'});
    await waitFor(async()=>{
      const r=await cdp.send('Runtime.evaluate',{expression:'document.querySelector("h1")?.textContent === "Hola, Juan"',returnByValue:true});
      return r.result.value;
    });
    console.log('✓ Inicio directo desde index.html, sin servidor');
  } finally {
    cdp?.close();
    browser.kill();
    server.close();
  }
}
run().catch(error=>{console.error(error);process.exitCode=1;});

