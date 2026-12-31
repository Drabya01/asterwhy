const el=id=>document.getElementById(id);
const baseTabs=['Dashboard','Resources','Messages','Account'];
const commonTutor=['Schedule','Assigned students','Lesson plans','Timesheets'];
const roles={
 guardian:['Schedule','Learning progress','Billing'],
 tutor:commonTutor,
 lead:[...commonTutor,'Tutors','Curriculum','Teaching quality'],
 scheduler:['Schedule','Groups','Availability'],
 finance:['Billing','Invoices','Expenses','Payroll'],
 recruitment:['Applications','Interviews','Onboarding'],
 operations:['Schedule','Groups','Families','Tutors','Availability','Operations reports','Compliance'],
 admin:['User management','Roles','Settings'],
 owner:['Schedule','Learning progress','Billing','Assigned students','Lesson plans','Timesheets','Tutors','Curriculum','Teaching quality','Groups','Availability','Invoices','Expenses','Payroll','Applications','Interviews','Onboarding','Families','Operations reports','Compliance','User management','Roles','Settings']
};
const tabs=Object.fromEntries(Object.entries(roles).map(([role,extra])=>[role,[...new Set(['Dashboard',...extra,'Resources','Messages','Account'])]]));
const allTabs=[...new Set(Object.values(tabs).flat())];
const slug=t=>t.toLowerCase().replace(/[^a-z0-9]+/g,'-');
const demo={
'Dashboard':[['Upcoming lesson','Math foundations · Example only'],['Learning plan','Fractions and equivalent values'],['Next step','Review session goals']],
'Schedule':[['Tuesday, 4:30 PM','Sample group · Math'],['Thursday, 5:00 PM','Sample private · Science']],
'Learning progress':[['Fractions','Practising equivalent fractions'],['Problem-solving','Next: explain reasoning']],
'Resources':[['Math practice','Fractions and ratios'],['Learning tips','Bring questions to each session']],
'Billing':[['Example invoice','No payment processed'],['Payment status','Not connected']],
'Messages':[['Guardian updates','No messages sent'],['Support','Contact channel pending']],
'Account':[['Account type','Demonstration'],['Privacy','No personal data collected']],
'Assigned students':[['Learner A','Example · Grade 7'],['Learner B','Example · Grade 7']],
'Lesson plans':[['Group plan','Fractions · Example'],['Individual plan','Rates · Example']],
'Timesheets':[['Teaching time','Example: 1 hour'],['Preparation time','Example: 15 minutes']],
'Families':[['Family A','Example · onboarding'],['Family B','Example · inquiry']],
'Tutors':[['Tutor A','Example · screening pending'],['Tutor B','Example · interview']],
'Groups':[['Math foundations','3 example learners'],['Science foundations','Planning']],
'Applications':[['Sample tutor application','Not a real applicant']],
'Curriculum':[['Grade 7 math','Example · lesson sequence']],
'Teaching quality':[['Lesson feedback','Example · review']],
'Availability':[['Tutor availability','Example · pending']],
'Invoices':[['Invoice example','No actual payment']],
'Expenses':[['Example expense','No real transaction']],
'Payroll':[['Payroll preview','No personal data']],
'Interviews':[['Example interview','Not scheduled']],
'Onboarding':[['Example checklist','Screening pending']],
'Operations reports':[['Program capacity','Sample report']],
'User management':[['Example account','No real user']],
'Roles':[['Role permissions','Demo only · assigned by trusted operator']],
'Settings':[['Account security','Authentication disabled']],
'Compliance':[['Registration','Pending'],['Zoning confirmation','Pending'],['Screening & safety','Pending'],['Privacy and consumer policies','Pending']]
};
let mode='demo',role='guardian',active='Dashboard',unsubscribe=null,sectionUnsubscribe=null,authAPI=null,identity=null,liveRows=[],liveTabs=[];
const allowedTabs=()=>mode==='demo'?tabs[role]:liveTabs;
const safeText=(tag,s,cls)=>{const x=document.createElement(tag);x.textContent=s;if(cls)x.className=cls;return x};
function showWorkspace(){el('gate').hidden=true;el('workspace').hidden=false;el('workspace').style.display='grid';el('role-label').hidden=mode!=='demo';el('exit').textContent=mode==='demo'?'Exit demo':'Sign out';el('portal-notice').textContent=mode==='demo'?'Demo only. All example records are fictional; no data is saved or sent.':'Approved account · Read-only workspace. Data is limited to your assigned records.';el('sync').textContent=mode==='demo'?'Demo · Offline':'Cloud sync · Connected';renderNav();render();}
function renderNav(){const nav=el('tabs');nav.replaceChildren();for(const label of allowedTabs()){const b=safeText('button',label);b.type='button';b.setAttribute('aria-current',label===active?'page':'false');b.addEventListener('click',()=>{if(!allowedTabs().includes(label))return;active=label;renderNav();if(mode==='live')loadSection();else render();});nav.append(b);}}
function render(){if(!allowedTabs().includes(active))return;el('current-tab').textContent=active;const out=el('content');out.replaceChildren(safeText('h2',active));const card=document.createElement('div');card.className='card';const list=document.createElement('ul');list.className='rowlist';const rows=mode==='demo'?(demo[active]||[]):liveRows.filter(r=>r.tab===active).map(r=>[r.title,r.detail]);if(!rows.length)card.append(safeText('p','No assigned records yet.','muted'));for(const row of rows){const li=document.createElement('li');li.append(safeText('strong',row[0]),safeText('span',row[1],'muted'));list.append(li);}card.append(list);out.append(card);}
function closeWorkspace(){if(sectionUnsubscribe){sectionUnsubscribe();sectionUnsubscribe=null;}if(unsubscribe){unsubscribe();unsubscribe=null;}identity=null;liveRows=[];liveTabs=[];el('workspace').hidden=true;el('workspace').style.display='none';el('gate').hidden=false;}
el('preview').addEventListener('click',()=>{if(authAPI?.auth.currentUser)return;mode='demo';role=el('role').value;active='Dashboard';showWorkspace();});
el('role').addEventListener('change',()=>{if(mode!=='demo')return;role=el('role').value;active='Dashboard';renderNav();render();});
el('exit').addEventListener('click',async()=>{if(mode==='live'&&authAPI){try{await authAPI.signOut(authAPI.auth);}catch{el('portal-notice').textContent='Sign-out failed. Close this page and try again.';return;}} closeWorkspace();});
el('gate-signout').addEventListener('click',async()=>{if(authAPI)try{await authAPI.signOut(authAPI.auth)}catch{el('auth-status').textContent='Sign-out failed. Please try again.'}});
let loadSection=()=>{};
const conf=window.ASTERWHY_FIREBASE;
async function startAuth(){if(conf?.enabled!==true||!conf.config?.projectId||!conf.config?.apiKey)return;
 if(location.protocol!=='https:'&&location.hostname!=='localhost'){el('auth-status').textContent='Sign-in requires a secure authorized host.';return;}
 try{
 const base='https://www.gstatic.com/firebasejs/12.18.0/';
 const [app,auth,db]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);
 const project=app.initializeApp(conf.config);const a=auth.getAuth(project),d=db.getFirestore(project);authAPI={auth:a,signOut:auth.signOut};await auth.setPersistence(a,auth.browserSessionPersistence);
 el('google').disabled=false;el('auth-status').textContent='Sign in with an approved Google account.';el('google').addEventListener('click',async()=>{try{await auth.signInWithPopup(a,new auth.GoogleAuthProvider());}catch{el('auth-status').textContent='Sign-in could not complete. Please try again or contact the program.';}});
 auth.onAuthStateChanged(a,async user=>{closeWorkspace();el('google').disabled=!!user;el('preview').disabled=!!user;el('gate-signout').hidden=!user; if(!user){el('auth-status').textContent='Sign in with an approved Google account.';return;}
 const uid=user.uid;try{
 const p=await db.getDocFromServer(db.doc(d,'accounts',uid));if(a.currentUser?.uid!==uid)return;
 const v=p.data();if(!p.exists()||v?.active!==true||v?.adultVerified!==true||!Array.isArray(v.tabs)||!v.tabs.includes('dashboard')){el('auth-status').textContent='This account has not been approved. Please contact the program.';return;}
 mode='live';role='guardian';liveTabs=allTabs.filter(t=>v.tabs.includes(slug(t)));active='Dashboard';identity=uid;showWorkspace();
 loadSection=()=>{if(sectionUnsubscribe){sectionUnsubscribe();sectionUnsubscribe=null;}liveRows=[];render();if(!identity||!liveTabs.includes(active))return;
 const checked=active, checkedSlug=slug(active);
 sectionUnsubscribe=db.onSnapshot(db.collection(d,'accounts',uid,'sections',checkedSlug,'records'),snap=>{if(identity!==uid||active!==checked)return;liveRows=snap.docs.map(doc=>({...doc.data(),tab:checked})).filter(row=>typeof row.title==='string'&&typeof row.detail==='string');render();},()=>{if(identity===uid&&active===checked){liveRows=[];render();el('portal-notice').textContent='Section access could not be verified.';}});
 };loadSection();
 // Membership changes and revocation remove access immediately at the UI level; rules remain authoritative.
 const stopAccount=db.onSnapshot(db.doc(d,'accounts',uid),snap=>{if(identity!==uid)return;const info=snap.data();if(!snap.exists()||info?.active!==true||info?.adultVerified!==true||!Array.isArray(info.tabs)||JSON.stringify(info.tabs)!==JSON.stringify(v.tabs)){closeWorkspace();el('auth-status').textContent='Your access has changed. Contact the program.';}},()=>{closeWorkspace();el('auth-status').textContent='Access could not be verified.';});
 unsubscribe=()=>{stopAccount();};
 }catch{if(a.currentUser?.uid===uid){closeWorkspace();el('auth-status').textContent='Account access could not be verified. Contact the program.';}}});
 }catch{el('auth-status').textContent='Sign-in is unavailable. No data was loaded.';el('google').disabled=true;}
}
startAuth();
