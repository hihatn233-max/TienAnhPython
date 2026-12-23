const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const store = {
  get(key, fallback){try{return JSON.parse(localStorage.getItem('tienanh2011_'+key)) ?? fallback}catch{return fallback}},
  set(key,value){localStorage.setItem('tienanh2011_'+key,JSON.stringify(value))}
};
const toolInfo = {
 json:['JSON Studio','DEVELOPER / DATA'],base64:['Base64 Lab','DEVELOPER / ENCODING'],url:['URL Encoder','DEVELOPER / ENCODING'],color:['Color Studio','DESIGN / COLOR'],
 text:['Text Counter','TEXT / ANALYSIS'],case:['Case Converter','TEXT / TRANSFORM'],duplicates:['Line Cleaner','TEXT / CLEANUP'],compare:['Text Compare','TEXT / DIFF'],
 todo:['Task Board','PRODUCTIVITY / TASKS'],notes:['Quick Notes','PRODUCTIVITY / NOTES'],pomodoro:['Focus Timer','PRODUCTIVITY / FOCUS'],calculator:['Calculator','UTILITIES / MATH']
};
let currentTool = null, timerInterval = null, remaining = 25*60, timerRunning = false;
const views = {home:'Tổng quan',ai:'AI Assistant',developer:'Developer',text:'Text Lab',productivity:'Productivity',utilities:'Tiện ích',saved:'Đã lưu',settings:'Cài đặt',about:'Giới thiệu'};
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
function navigate(view){$$('.view').forEach(v=>v.classList.toggle('active',v.id===`view-${view}`));$$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===view));$('#crumb').textContent=views[view]||view;$('#sidebar').classList.remove('open');if(view==='saved')renderSaved();updateStats();window.scrollTo({top:0,behavior:'smooth'})}
$$('[data-view]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.view)));
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.go)));
$('#menuToggle').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
$('#globalSearch').addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();if(q){navigate('developer');$$('.tool-card').forEach(card=>card.hidden=!card.innerText.toLowerCase().includes(q));}else $$('.tool-card').forEach(card=>card.hidden=false)});
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#globalSearch').focus()}if(e.key==='Escape')closeModal()});
function openTool(id){if(!toolInfo[id])return;currentTool=id;$('#modalTitle').textContent=toolInfo[id][0];$('#modalEyebrow').textContent=toolInfo[id][1];$('#toolModal').classList.add('open');$('#toolModal').setAttribute('aria-hidden','false');renderTool(id);updateFavoriteButton()}
function closeModal(){ $('#toolModal').classList.remove('open');$('#toolModal').setAttribute('aria-hidden','true');if(timerInterval){clearInterval(timerInterval);timerInterval=null;timerRunning=false} }
$('#closeModal').addEventListener('click',closeModal);
$('#toolModal').addEventListener('click',e=>{if(e.target===$('#toolModal'))closeModal()});
document.addEventListener('click',e=>{const card=e.target.closest('[data-tool]');if(card)openTool(card.dataset.tool)});
$('#favoriteBtn').addEventListener('click',()=>{let fav=store.get('favorites',[]);fav=fav.includes(currentTool)?fav.filter(x=>x!==currentTool):[...fav,currentTool];store.set('favorites',fav);updateFavoriteButton();toast(fav.includes(currentTool)?'Đã thêm vào yêu thích':'Đã bỏ yêu thích');renderSaved()});
function updateFavoriteButton(){const fav=store.get('favorites',[]);$('#favoriteBtn').textContent=fav.includes(currentTool)?'♥':'♡'}
function renderSaved(){const grid=$('#savedGrid'),empty=$('#savedEmpty'),fav=store.get('favorites',[]);grid.innerHTML='';fav.forEach(id=>{if(!toolInfo[id])return;const b=document.createElement('button');b.className='tool-card';b.dataset.tool=id;b.innerHTML=`<span class="tool-icon red">✦</span><b>${toolInfo[id][0]}</b><small>${toolInfo[id][1]}</small><span class="card-arrow">↗</span>`;grid.append(b)});empty.hidden=fav.length>0}
function updateStats(){const tasks=store.get('tasks',[]),notes=store.get('notes','');const done=tasks.filter(t=>t.done).length;$('#taskStat').textContent=done;$('#noteStat').textContent=notes.trim()?1:0;$('#taskProgress').style.width=tasks.length?`${done/tasks.length*100}%`:'0%'}
function field(label,id,placeholder='',value='',cls=''){return `<label class="field-label" for="${id}">${label}</label><textarea class="tool-textarea ${cls}" id="${id}" placeholder="${placeholder}">${escapeHtml(value)}</textarea>`}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function copyText(text){if(!text){toast('Không có nội dung để sao chép');return}navigator.clipboard?.writeText(text).then(()=>toast('Đã sao chép')).catch(()=>toast('Trình duyệt không cho phép sao chép tự động'))}
function renderTool(id){const c=$('#modalContent');const templates={
 json:()=>`${field('JSON INPUT','jsonInput','Dán JSON vào đây...','{\n  "name": "TienAnh2011",\n  "version": "1.0.0"\n}') }<div class="button-row"><button class="action-btn" id="jsonFormat">Format JSON</button><button class="action-btn secondary" id="jsonMinify">Minify</button><button class="action-btn secondary" id="jsonValidate">Validate</button></div><div class="field-label">KẾT QUẢ</div><pre class="result-box" id="jsonResult">Kết quả sẽ hiển thị ở đây.</pre><button class="action-btn secondary" id="copyResult">Sao chép kết quả</button>`,
 base64:()=>`${field('VĂN BẢN','baseInput','Nhập nội dung cần chuyển đổi...')}<div class="button-row"><button class="action-btn" id="b64Encode">Encode Base64</button><button class="action-btn secondary" id="b64Decode">Decode Base64</button></div><div class="field-label">KẾT QUẢ</div><pre class="result-box" id="baseResult"></pre><button class="action-btn secondary" id="copyResult">Sao chép kết quả</button>`,
 url:()=>`${field('URL / TEXT','urlInput','Nhập URL hoặc văn bản...')}<div class="button-row"><button class="action-btn" id="urlEncode">Encode URL</button><button class="action-btn secondary" id="urlDecode">Decode URL</button></div><div class="field-label">KẾT QUẢ</div><pre class="result-box" id="urlResult"></pre><button class="action-btn secondary" id="copyResult">Sao chép kết quả</button>`,
 text:()=>`${field('VĂN BẢN CỦA BẠN','textInput','Dán hoặc nhập văn bản...')}<div class="metric-row"><div class="metric"><strong id="wordCount">0</strong><small>TỪ</small></div><div class="metric"><strong id="charCount">0</strong><small>KÝ TỰ</small></div><div class="metric"><strong id="lineCount">0</strong><small>DÒNG</small></div><div class="metric"><strong id="readTime">0</strong><small>PHÚT ĐỌC</small></div></div>`,
 case:()=>`${field('VĂN BẢN','caseInput','Nhập văn bản...')}<div class="button-row"><button class="action-btn" data-case="upper">UPPERCASE</button><button class="action-btn" data-case="lower">lowercase</button><button class="action-btn" data-case="title">Title Case</button><button class="action-btn secondary" data-case="sentence">Sentence case</button></div><pre class="result-box" id="caseResult"></pre><button class="action-btn secondary" id="copyResult">Sao chép kết quả</button>`,
 duplicates:()=>`${field('DANH SÁCH DÒNG','dupInput','Mỗi dòng một mục...')}<button class="action-btn" id="removeDup">Xóa dòng trùng lặp</button><pre class="result-box" id="dupResult"></pre><button class="action-btn secondary" id="copyResult">Sao chép kết quả</button>`,
 compare:()=>`${field('VĂN BẢN A','compareA','Nhập văn bản thứ nhất...','', 'short')}${field('VĂN BẢN B','compareB','Nhập văn bản thứ hai...','', 'short')}<button class="action-btn" id="compareBtn">So sánh văn bản</button><pre class="result-box" id="compareResult"></pre>`,
 color:()=>`<div class="color-row"><div class="color-preview" id="colorPreview"></div><div><label class="field-label" for="colorInput">CHỌN MÀU</label><input class="color-input" type="color" id="colorInput" value="#ff304f"></div></div><label class="field-label" for="hexInput">MÃ HEX</label><input class="field" id="hexInput" value="#ff304f"><div class="button-row"><button class="action-btn" id="copyHex">Sao chép HEX</button></div><pre class="result-box" id="rgbResult">RGB(255, 48, 79)</pre>`,
 todo:()=>`<form class="todo-form" id="todoForm"><input class="field" id="taskInput" placeholder="Thêm công việc mới..." maxlength="120" required><button class="action-btn">Thêm</button></form><div class="todo-list" id="todoList"></div><div class="muted">Công việc được lưu trên trình duyệt của thiết bị này.</div>`,
 notes:()=>`<label class="field-label" for="notesInput">GHI CHÚ CỦA BẠN</label><textarea class="tool-textarea note-area" id="notesInput" placeholder="Viết ý tưởng, ghi chú hoặc kế hoạch...">${escapeHtml(store.get('notes',''))}</textarea><div class="muted" id="noteSaved">Tự động lưu khi bạn nhập.</div><div class="button-row"><button class="action-btn secondary" id="clearNotes">Xóa ghi chú</button></div>`,
 pomodoro:()=>`<div class="timer-display" id="timerDisplay">25:00</div><div class="timer-sub" id="timerLabel">FOCUS SESSION · 25 MINUTES</div><div class="button-row" style="justify-content:center"><button class="action-btn" id="timerStart">Bắt đầu</button><button class="action-btn secondary" id="timerReset">Đặt lại</button></div><div class="muted" style="text-align:center">Tập trung vào một việc tại một thời điểm.</div>`,
 calculator:()=>`<input class="field" id="calcDisplay" value="0" readonly style="text-align:right;font:22px var(--mono)"><div class="calc-grid">${['7','8','9','÷','4','5','6','×','1','2','3','−','0','.','C','+','='].map(x=>`<button class="${['÷','×','−','+','='].includes(x)?'op':''}" data-calc="${x}">${x}</button>`).join('')}</div><div class="muted">Máy tính cơ bản. Không hỗ trợ biểu thức tùy ý.</div>`
};c.innerHTML=templates[id]();bindTool(id)}
function bindTool(id){
 const val=s=>$(s)?.value??'',set=(s,v)=>{const el=$(s);if(el)el.textContent=v};
 if(id==='json'){const run=mode=>{try{const obj=JSON.parse(val('#jsonInput'));set('#jsonResult',mode==='min'?JSON.stringify(obj):mode==='valid'?'✓ JSON hợp lệ':JSON.stringify(obj,null,2))}catch(e){set('#jsonResult','Lỗi JSON: '+e.message)}};$('#jsonFormat').onclick=()=>run('pretty');$('#jsonMinify').onclick=()=>run('min');$('#jsonValidate').onclick=()=>run('valid');$('#copyResult').onclick=()=>copyText($('#jsonResult').textContent)}
 if(id==='base64'){const enc=s=>btoa(unescape(encodeURIComponent(s)));const dec=s=>decodeURIComponent(escape(atob(s)));$('#b64Encode').onclick=()=>{try{set('#baseResult',enc(val('#baseInput')))}catch(e){set('#baseResult','Không thể mã hóa nội dung.')}};$('#b64Decode').onclick=()=>{try{set('#baseResult',dec(val('#baseInput')))}catch(e){set('#baseResult','Base64 không hợp lệ.')}};$('#copyResult').onclick=()=>copyText($('#baseResult').textContent)}
 if(id==='url'){$('#urlEncode').onclick=()=>set('#urlResult',encodeURIComponent(val('#urlInput')));$('#urlDecode').onclick=()=>{try{set('#urlResult',decodeURIComponent(val('#urlInput')))}catch(e){set('#urlResult','Chuỗi URL không hợp lệ.')}};$('#copyResult').onclick=()=>copyText($('#urlResult').textContent)}
 if(id==='text'){const update=()=>{const s=val('#textInput'),words=s.trim()?s.trim().split(/\s+/u).length:0;set('#wordCount',words);set('#charCount',s.length);set('#lineCount',s?s.split(/\r\n|\r|\n/).length:0);set('#readTime',words?Math.max(1,Math.ceil(words/200)):0)};$('#textInput').addEventListener('input',update);update()}
 if(id==='case'){$$('[data-case]').forEach(b=>b.onclick=()=>{let s=val('#caseInput'),mode=b.dataset.case;if(mode==='upper')s=s.toLocaleUpperCase();if(mode==='lower')s=s.toLocaleLowerCase();if(mode==='title')s=s.toLocaleLowerCase().replace(/(^|[\s-])\p{L}/gu,m=>m.toLocaleUpperCase());if(mode==='sentence')s=s.toLocaleLowerCase().replace(/(^\s*\p{L}|[.!?]\s+\p{L})/gu,m=>m.toLocaleUpperCase());set('#caseResult',s)});$('#copyResult').onclick=()=>copyText($('#caseResult').textContent)}
 if(id==='duplicates'){$('#removeDup').onclick=()=>{const lines=val('#dupInput').split(/\r?\n/),seen=new Set(),out=lines.filter(line=>{const k=line.trim();if(!k||seen.has(k))return false;seen.add(k);return true});set('#dupResult',out.join('\n')+`\n\nĐã loại ${lines.length-out.length} dòng trùng/rỗng.`)};$('#copyResult').onclick=()=>copyText($('#dupResult').textContent.split('\n\nĐã loại')[0])}
 if(id==='compare')$('#compareBtn').onclick=()=>{const a=val('#compareA').split(/\r?\n/),b=val('#compareB').split(/\r?\n/),max=Math.max(a.length,b.length),out=[];for(let i=0;i<max;i++){if(a[i]===b[i])out.push('  '+(a[i]??''));else{if(a[i]!==undefined)out.push('- '+a[i]);if(b[i]!==undefined)out.push('+ '+b[i])}}set('#compareResult',out.join('\n')||'Hai đoạn văn bản giống nhau.')};
 if(id==='color'){const update=hex=>{if(!/^#[0-9a-f]{6}$/i.test(hex))return;$('#colorPreview').style.background=hex;$('#colorInput').value=hex;const n=parseInt(hex.slice(1),16);set('#rgbResult',`RGB(${n>>16}, ${(n>>8)&255}, ${n&255})`)};$('#colorInput').oninput=e=>{$('#hexInput').value=e.target.value;update(e.target.value)};$('#hexInput').oninput=e=>update(e.target.value);$('#copyHex').onclick=()=>copyText($('#hexInput').value);update('#ff304f')}
 if(id==='todo'){renderTasks();$('#todoForm').onsubmit=e=>{e.preventDefault();const text=val('#taskInput').trim();if(!text)return;const tasks=store.get('tasks',[]);tasks.push({id:Date.now(),text,done:false});store.set('tasks',tasks);$('#taskInput').value='';renderTasks();updateStats()}}
 if(id==='notes'){$('#notesInput').addEventListener('input',()=>{store.set('notes',val('#notesInput'));set('#noteSaved','Đã lưu tự động · '+new Date().toLocaleTimeString())});$('#clearNotes').onclick=()=>{if(confirm('Xóa toàn bộ ghi chú?')){$('#notesInput').value='';store.set('notes','');set('#noteSaved','Đã xóa ghi chú.');updateStats()}}}
 if(id==='pomodoro'){updateTimerDisplay();$('#timerStart').onclick=()=>{if(timerRunning){clearInterval(timerInterval);timerInterval=null;timerRunning=false;$('#timerStart').textContent='Tiếp tục';return}timerRunning=true;$('#timerStart').textContent='Tạm dừng';timerInterval=setInterval(()=>{remaining--;updateTimerDisplay();if(remaining<=0){clearInterval(timerInterval);timerInterval=null;timerRunning=false;$('#timerStart').textContent='Bắt đầu';toast('Hoàn thành phiên tập trung!');if('Notification'in window&&Notification.permission==='granted')new Notification('TienAnh2011',{body:'Bạn đã hoàn thành phiên tập trung.'})}},1000)};$('#timerReset').onclick=()=>{clearInterval(timerInterval);timerInterval=null;timerRunning=false;remaining=25*60;$('#timerStart').textContent='Bắt đầu';updateTimerDisplay()}}
 if(id==='calculator'){let expr='';const display=$('#calcDisplay');$$('[data-calc]').forEach(b=>b.onclick=()=>{const x=b.dataset.calc;if(x==='C'){expr='';display.value='0';return}if(x==='='){try{const safe=expr.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');if(!/^[0-9+\-*/.() ]+$/.test(safe))throw Error();const result=calculateExpression(safe);if(!Number.isFinite(result))throw Error();expr=String(Number(result.toFixed(10)));display.value=expr}catch{display.value='Lỗi phép tính';expr=''}return}expr+=x;display.value=expr})}
}
function renderTasks(){const list=$('#todoList');if(!list)return;const tasks=store.get('tasks',[]);list.innerHTML='';if(!tasks.length){list.innerHTML='<p class="empty-state">Chưa có công việc. Thêm việc đầu tiên của bạn.</p>';return}tasks.forEach(t=>{const row=document.createElement('div');row.className='todo-item'+(t.done?' done':'');const check=document.createElement('input');check.type='checkbox';check.checked=t.done;check.setAttribute('aria-label','Hoàn thành công việc');check.onchange=()=>{const all=store.get('tasks',[]).map(x=>x.id===t.id?{...x,done:check.checked}:x);store.set('tasks',all);renderTasks();updateStats()};const span=document.createElement('span');span.textContent=t.text;const del=document.createElement('button');del.textContent='×';del.setAttribute('aria-label','Xóa công việc');del.onclick=()=>{store.set('tasks',store.get('tasks',[]).filter(x=>x.id!==t.id));renderTasks();updateStats()};row.append(check,span,del);list.append(row)})}
function updateTimerDisplay(){const m=Math.floor(remaining/60),s=remaining%60;setText('#timerDisplay',`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`)}
function setText(sel,text){const el=$(sel);if(el)el.textContent=text}
$('#clearData').onclick=()=>{if(confirm('Bạn chắc chắn muốn xóa toàn bộ dữ liệu TienAnh2011 lưu trên thiết bị này?')){['tasks','notes','favorites'].forEach(k=>localStorage.removeItem('tienanh2011_'+k));renderSaved();updateStats();toast('Đã xóa dữ liệu TienAnh2011 trên thiết bị này')}}
updateStats();

function calculateExpression(source){
 const tokens=source.match(/\d+(?:\.\d+)?|[()+\-*/]/g)||[];
 if(tokens.join('')!==source.replace(/\s/g,''))throw Error('invalid');
 let pos=0;
 function primary(){const t=tokens[pos++];if(t==='('){const v=add();if(tokens[pos++]!==')')throw Error('paren');return v}if(t==='-')return -primary();if(t==='+')return primary();if(!t||!/^\d/.test(t))throw Error('number');return Number(t)}
 function mul(){let v=primary();while(tokens[pos]==='*'||tokens[pos]==='/'){const op=tokens[pos++],r=primary();v=op==='*'?v*r:v/r}return v}
 function add(){let v=mul();while(tokens[pos]==='+'||tokens[pos]==='-'){const op=tokens[pos++],r=mul();v=op==='+'?v+r:v-r}return v}
 const value=add();if(pos!==tokens.length)throw Error('extra');return value;
}


// AI Assistant — messages are held in memory only; never store chat history in localStorage.
let aiMessages = [];
let aiBusy = false;
let aiStatusChecked = false;

function renderAIWelcome(){
  const area = $('#chatMessages');
  if(!area) return;
  area.innerHTML = '';
  const welcome = document.createElement('div');
  welcome.className = 'chat-welcome';
  const mark = document.createElement('div');
  mark.className = 'welcome-ai-mark';
  mark.textContent = '✦';
  const title = document.createElement('h2');
  title.innerHTML = 'Chào bạn, mình là <em>TienAnh AI</em>';
  const description = document.createElement('p');
  description.textContent = 'Bạn đang muốn học điều gì, giải quyết vấn đề nào hay xây dựng ý tưởng gì hôm nay? Hãy mô tả tự nhiên, mình sẽ cùng bạn phân tích từng bước.';
  welcome.append(mark,title,description);
  area.append(welcome);
  const suggestions = $('#chatSuggestions');
  if(suggestions) suggestions.hidden = false;
}

function addAIMessage(role, content){
  const area = $('#chatMessages');
  if(!area) return;
  const welcome = $('.chat-welcome', area);
  if(welcome) welcome.remove();
  const article = document.createElement('article');
  article.className = `chat-message ${role}`;
  const avatar = document.createElement('div');
  avatar.className = 'message-avatar';
  avatar.textContent = role === 'user' ? 'YOU' : '✦';
  const body = document.createElement('div');
  body.className = 'message-body';
  const meta = document.createElement('div');
  meta.className = 'message-meta';
  meta.textContent = role === 'user' ? 'BẠN' : 'TIENANH AI';
  const text = document.createElement('div');
  text.className = 'message-text';
  // Use textContent rather than HTML so model output cannot inject markup or scripts.
  text.textContent = String(content ?? '');
  body.append(meta,text);
  article.append(avatar,body);
  area.append(article);
  area.scrollTop = area.scrollHeight;
  return article;
}

function setAIStatus(message, ready=false){
  const label = $('#aiStatusText');
  if(label) label.textContent = message;
  const dots = $$('.chat-identity .status-dot');
  dots.forEach(dot=>{
    dot.style.background = ready ? 'var(--green)' : '#e2a34b';
    dot.style.boxShadow = ready ? '0 0 10px #58d6a0' : '0 0 9px #e2a34b';
  });
}

async function checkAIStatus(){
  if(aiStatusChecked) return;
  aiStatusChecked = true;
  try{
    const response = await fetch('/api/health',{headers:{'Accept':'application/json'}});
    const data = await response.json();
    if(data?.aiReady) setAIStatus('AI đã sẵn sàng',true);
    else if(data?.ok) setAIStatus('Backend hoạt động · cần cấu hình API key');
    else setAIStatus('AI chưa sẵn sàng');
  }catch{
    setAIStatus('Chưa kết nối backend · cần deploy Node.js');
  }
}

function setAIWorking(working){
  aiBusy = working;
  const send = $('#sendChat');
  const input = $('#chatInput');
  if(send){send.disabled=working;send.textContent=working?'Đang gửi…':'Gửi ↑'}
  if(input) input.disabled=working;
}

async function submitAIMessage(rawText){
  const text = String(rawText ?? '').trim();
  if(!text || aiBusy) return;
  const input = $('#chatInput');
  if(input){input.value='';input.style.height='auto'}
  const suggestions = $('#chatSuggestions');
  if(suggestions) suggestions.hidden = true;
  aiMessages.push({role:'user',content:text});
  addAIMessage('user',text);
  const area = $('#chatMessages');
  const typing = document.createElement('div');
  typing.className = 'chat-message assistant';
  typing.innerHTML = '<div class="message-avatar">✦</div><div class="message-body"><div class="message-meta">TIENANH AI</div><div class="typing-indicator"><span></span><span></span><span></span></div></div>';
  area?.append(typing);
  if(area) area.scrollTop=area.scrollHeight;
  setAIWorking(true);
  try{
    const response = await fetch('/api/chat',{
      method:'POST',
      headers:{'Content-Type':'application/json','Accept':'application/json'},
      body:JSON.stringify({messages:aiMessages.slice(-12)})
    });
    const data = await response.json().catch(()=>({}));
    typing.remove();
    if(!response.ok){
      const message = data.error || (response.status===429?'Bạn gửi hơi nhanh. Hãy thử lại sau một chút.':'AI hiện chưa thể xử lý yêu cầu này.');
      addAIMessage('assistant',message);
      return;
    }
    const answer = typeof data.answer === 'string' ? data.answer.trim() : '';
    if(!answer){addAIMessage('assistant','AI chưa trả về nội dung. Bạn thử gửi lại câu hỏi nhé.');return}
    aiMessages.push({role:'assistant',content:answer});
    // Keep only the latest 12 messages to bound request size and context.
    aiMessages = aiMessages.slice(-12);
    addAIMessage('assistant',answer);
  }catch(error){
    typing.remove();
    addAIMessage('assistant','Không thể kết nối tới máy chủ AI. Kiểm tra backend và thử lại.');
  }finally{
    setAIWorking(false);
    input?.focus();
  }
}

function initAI(){
  renderAIWelcome();
  checkAIStatus();
  const form = $('#chatForm');
  const input = $('#chatInput');
  if(form) form.addEventListener('submit',event=>{
    event.preventDefault();
    submitAIMessage(input?.value ?? '');
  });
  if(input){
    input.addEventListener('input',()=>{
      input.style.height='auto';
      input.style.height=Math.min(input.scrollHeight,150)+'px';
    });
    input.addEventListener('keydown',event=>{
      if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();form?.requestSubmit()}
    });
  }
  $$('#chatSuggestions [data-prompt]').forEach(button=>button.addEventListener('click',()=>submitAIMessage(button.dataset.prompt)));
  $('#clearChat')?.addEventListener('click',()=>{
    if(aiBusy) return;
    aiMessages=[];
    renderAIWelcome();
    input?.focus();
  });
}

initAI();
