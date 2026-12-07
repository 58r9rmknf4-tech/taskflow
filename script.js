
const $ = id => document.getElementById(id);

let projects = JSON.parse(localStorage.getItem("tf_projects")) || [
    {id:1,name:"TASKFLOW веб-сайты",description:"Жобаларды басқару жүйесін әзірлеу",category:"IT",progress:75,status:"Белсенді"},
    {id:2,name:"Мобильді қосымша",description:"Қолданушы интерфейсін дайындау",category:"Дизайн",progress:40,status:"Белсенді"},
    {id:3,name:"Деректер базасы",description:"Деректер құрылымын жобалау",category:"IT",progress:100,status:"Аяқталды"},
    {id:4,name:"Университет жобасы",description:"Оқу тапсырмаларын орындау",category:"Оқу",progress:25,status:"Жоспарда"}
];

let tasks = JSON.parse(localStorage.getItem("tf_tasks")) || [
    {id:1,title:"Басты бетті жасау",project:"TASKFLOW веб-сайты",priority:"Жоғары",status:"Орындалуда",date:"2026-12-10"},
    {id:2,title:"Дизайн дайындау",project:"Мобильді қосымша",priority:"Орташа",status:"Күтілуде",date:"2026-12-12"},
    {id:3,title:"Деректер базасын құру",project:"Деректер базасы",priority:"Төмен",status:"Орындалды",date:"2026-12-08"},
    {id:4,title:"Презентация дайындау",project:"Университет жобасы",priority:"Жоғары",status:"Күтілуде",date:"2026-12-15"},
    {id:5,title:"Интерфейсті тексеру",project:"TASKFLOW веб-сайты",priority:"Орташа",status:"Орындалуда",date:"2026-12-18"}
];

let members = JSON.parse(localStorage.getItem("tf_members")) || [
    {name:"Сабина Канатова",role:"Жоба жетекшісі",email:"sabina@gmail.com"},
    {name:"Аружан",role:"Дизайнер",email:"aruzhan@gmail.com"},
    {name:"Әли",role:"Бағдарламашы",email:"ali@gmail.com"}
];

let notifications = JSON.parse(localStorage.getItem("tf_notifications")) || [
    {text:"TASKFLOW жобасы жаңартылды",time:"Жаңа хабарлама",read:false},
    {text:"Жаңа тапсырма қосылды",time:"Бүгін",read:false},
    {text:"Деректер базасы жобасы аяқталды",time:"Кеше",read:false}
];

let historyItems = JSON.parse(localStorage.getItem("tf_history")) || [
    {text:"TASKFLOW жүйесі іске қосылды",time:new Date().toLocaleString("kk-KZ")},
    {text:"Жаңа жоба құрылды",time:"Бүгін"}
];

let files = JSON.parse(localStorage.getItem("tf_files")) || [];
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();

function saveData() {
    localStorage.setItem("tf_projects",JSON.stringify(projects));
    localStorage.setItem("tf_tasks",JSON.stringify(tasks));
    localStorage.setItem("tf_members",JSON.stringify(members));
    localStorage.setItem("tf_notifications",JSON.stringify(notifications));
    localStorage.setItem("tf_history",JSON.stringify(historyItems));
    localStorage.setItem("tf_files",JSON.stringify(files));
}

function safe(value) {
    return String(value ?? "").replace(/[&<>"']/g,c=>({
        "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
    })[c]);
}

function toast(message) {
    const el=$("toast");
    el.textContent=message;
    el.classList.add("show");
    clearTimeout(window.toastTimer);
    window.toastTimer=setTimeout(()=>el.classList.remove("show"),2600);
}

function addHistory(text) {
    historyItems.unshift({text,time:new Date().toLocaleString("kk-KZ")});
    historyItems=historyItems.slice(0,50);
    saveData();
    renderHistory();
}

function addNotification(text) {
    notifications.unshift({text,time:"Жаңа ғана",read:false});
    saveData();
    updateNotificationBadge();
    renderNotifications();
}

function updateNotificationBadge() {
    const count=notifications.filter(n=>!n.read).length;
    $("notificationBadge").textContent=count;
    $("notificationBadge").style.display=count ? "inline" : "none";
}

function showPage(page,button) {
    document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));
    $(page)?.classList.add("active");

    document.querySelectorAll(".nav-link").forEach(b=>b.classList.remove("active"));
    const navButton=button || document.querySelector(`[data-page="${page}"]`);
    navButton?.classList.add("active");

    const names={
        dashboard:"Басты бет",projects:"Жобалар",tasks:"Тапсырмалар",
        board:"Kanban тақтасы",calendar:"Күнтізбе",files:"Файлдар",
        team:"Команда",analytics:"Аналитика",history:"Жоба тарихы",
        notifications:"Хабарламалар",profile:"Профиль",
        settings:"Баптаулар",help:"Көмек"
    };
    $("breadcrumb").textContent=names[page]||"TASKFLOW";

    const renderers={
        dashboard:renderDashboard,
        projects:renderProjects,
        tasks:renderTasks,
        board:renderBoard,
        calendar:renderCalendar,
        files:renderFiles,
        team:renderTeam,
        analytics:renderAnalytics,
        history:renderHistory,
        notifications:renderNotifications
    };
    renderers[page]?.();
    window.scrollTo({top:0,behavior:"smooth"});
}

function renderDashboard() {
    $("projectCount").textContent=projects.length;
    $("taskCount").textContent=tasks.length;
    $("doneCount").textContent=tasks.filter(t=>t.status==="Орындалды").length;

    const average=projects.length
        ? Math.round(projects.reduce((s,p)=>s+Number(p.progress),0)/projects.length)
        : 0;
    $("progressCount").textContent=average+"%";

    $("recentProjects").innerHTML=projects.slice(0,4).map(p=>`
        <div class="mini-project">
            <div class="mini-project-top">
                <span class="project-symbol">▦</span>
                <span class="status-pill ${p.status==="Аяқталды"?"done":""}">${safe(p.status)}</span>
            </div>
            <h4>${safe(p.name)}</h4>
            <p>${safe(p.description)}</p>
            <div class="progress-track"><span style="width:${p.progress}%"></span></div>
            <div class="progress-meta"><span>Орындалуы</span><b>${p.progress}%</b></div>
        </div>
    `).join("") || "<p class='muted'>Әзірге жобалар жоқ.</p>";

    const upcoming=[...tasks].sort((a,b)=>a.date.localeCompare(b.date)).slice(0,5);
    $("upcomingTasks").innerHTML=upcoming.map(t=>`
        <div class="upcoming-item">
            <span class="task-dot"></span>
            <div><b>${safe(t.title)}</b><small>${safe(t.project)} · ${safe(t.date)}</small></div>
            <span class="status-pill ${t.status==="Орындалды"?"done":""}">${safe(t.status)}</span>
        </div>
    `).join("") || "<p class='muted'>Тапсырмалар жоқ.</p>";
}

function renderProjects() {
    const search=($("projectSearch")?.value||"").toLowerCase();
    const filter=$("projectFilter")?.value||"";
    let list=projects.filter(p=>
        (p.name+" "+p.description).toLowerCase().includes(search) &&
        (!filter||p.status===filter)
    );

    const sort=$("projectSort")?.value||"new";
    if(sort==="name") list.sort((a,b)=>a.name.localeCompare(b.name));
    if(sort==="progress") list.sort((a,b)=>b.progress-a.progress);
    if(sort==="new") list.sort((a,b)=>b.id-a.id);

    $("projectGrid").innerHTML=list.map(p=>`
        <article class="project-card">
            <div class="project-card-head">
                <span class="project-symbol large">▦</span>
                <span class="status-pill ${p.status==="Аяқталды"?"done":""}">${safe(p.status)}</span>
            </div>
            <h3>${safe(p.name)}</h3>
            <p>${safe(p.description)}</p>
            <div class="progress-track"><span style="width:${p.progress}%"></span></div>
            <div class="progress-meta"><span>Орындалу деңгейі</span><b>${p.progress}%</b></div>
            <div class="card-footer">
                <span class="pill">${safe(p.category)}</span>
                <div class="card-actions">
                    <button class="small-action" onclick="editProject(${p.id})">Өңдеу</button>
                    <button class="small-action" onclick="deleteProject(${p.id})">Жою</button>
                </div>
            </div>
        </article>
    `).join("") || "<p class='muted'>Жоба табылмады.</p>";
}

function renderTasks() {
    const search=($("taskSearch")?.value||"").toLowerCase();
    const status=$("statusFilter")?.value||"";
    const priority=$("priorityFilter")?.value||"";

    const list=tasks.filter(t=>
        (t.title+" "+t.project).toLowerCase().includes(search) &&
        (!status||t.status===status) &&
        (!priority||t.priority===priority)
    );

    $("taskSummary").innerHTML=`
        <div class="summary-chip">Барлығы <b>${tasks.length}</b></div>
        <div class="summary-chip">Орындалды <b>${tasks.filter(t=>t.status==="Орындалды").length}</b></div>
        <div class="summary-chip">Орындалуда <b>${tasks.filter(t=>t.status==="Орындалуда").length}</b></div>
        <div class="summary-chip">Күтілуде <b>${tasks.filter(t=>t.status==="Күтілуде").length}</b></div>
    `;

    $("taskTable").innerHTML=list.map(t=>`
        <tr>
            <td><b>${safe(t.title)}</b></td>
            <td>${safe(t.project)}</td>
            <td><span class="priority-pill ${priorityClass(t.priority)}">${safe(t.priority)}</span></td>
            <td><span class="status-pill ${t.status==="Орындалды"?"done":t.status==="Күтілуде"?"pending":""}">${safe(t.status)}</span></td>
            <td>${safe(t.date)}</td>
            <td>
                <button class="small-action" onclick="editTask(${t.id})">Өңдеу</button>
                <button class="small-action" onclick="deleteTask(${t.id})">Жою</button>
            </td>
        </tr>
    `).join("") || `<tr><td colspan="6">Тапсырмалар табылмады.</td></tr>`;
}

function priorityClass(priority) {
    return priority==="Жоғары"?"high":priority==="Орташа"?"medium":"low";
}

function renderBoard() {
    const columns=["Күтілуде","Орындалуда","Орындалды"];
    $("kanbanBoard").innerHTML=columns.map(status=>{
        const list=tasks.filter(t=>t.status===status);
        return `
            <div class="kanban-column">
                <div class="kanban-title">${status}<span>${list.length}</span></div>
                ${list.map(t=>`
                    <div class="kanban-task">
                        <span class="priority-pill ${priorityClass(t.priority)}">${safe(t.priority)}</span>
                        <h4>${safe(t.title)}</h4>
                        <p>${safe(t.project)}</p>
                        <p>Мерзімі: ${safe(t.date)}</p>
                        <select onchange="changeTaskStatus(${t.id},this.value)">
                            ${columns.map(c=>`<option ${c===t.status?"selected":""}>${c}</option>`).join("")}
                        </select>
                    </div>
                `).join("")}
            </div>
        `;
    }).join("");
}

function changeTaskStatus(id,status) {
    const task=tasks.find(t=>t.id===id);
    if(!task)return;
    task.status=status;
    saveData();
    refreshAll();
    addHistory(`«${task.title}» тапсырмасының мәртебесі өзгертілді`);
    toast("Тапсырма жаңартылды");
}

function renderCalendar() {
    const grid=$("calendarGrid");
    const first=new Date(currentYear,currentMonth,1);
    const total=new Date(currentYear,currentMonth+1,0).getDate();
    const offset=(first.getDay()+6)%7;
    const today=new Date();

    $("monthTitle").textContent=first.toLocaleDateString("kk-KZ",{month:"long",year:"numeric"});

    let html=["Дс","Сс","Ср","Бс","Жм","Сб","Жс"]
        .map(d=>`<div class="calendar-weekday">${d}</div>`).join("");

    for(let i=0;i<offset;i++) html+=`<div class="calendar-day muted-day"></div>`;

    for(let day=1;day<=total;day++) {
        const date=`${currentYear}-${String(currentMonth+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
        const isToday=day===today.getDate()&&currentMonth===today.getMonth()&&currentYear===today.getFullYear();
        const dayTasks=tasks.filter(t=>t.date===date);

        html+=`
            <div class="calendar-day ${isToday?"today":""}">
                <b>${day}</b>
                ${dayTasks.map(t=>`<span class="calendar-event" title="${safe(t.title)}">${safe(t.title)}</span>`).join("")}
            </div>
        `;
    }
    grid.innerHTML=html;
}

function changeMonth(amount) {
    currentMonth+=amount;
    if(currentMonth>11){currentMonth=0;currentYear++;}
    if(currentMonth<0){currentMonth=11;currentYear--;}
    renderCalendar();
}

function goToday() {
    currentMonth=new Date().getMonth();
    currentYear=new Date().getFullYear();
    renderCalendar();
}

function renderFiles() {
    $("fileGrid").innerHTML=files.map((f,i)=>`
        <div class="file-card">
            <div class="file-icon">▤</div>
            <div style="flex:1;min-width:0">
                <b>${safe(f.name)}</b>
                <small>${safe(f.size)} · ${safe(f.date)}</small>
            </div>
            <button class="small-action" onclick="deleteFile(${i})">×</button>
        </div>
    `).join("") || "<p class='muted'>Файлдар әзірге жоқ. «Файл жүктеу» батырмасын бас.</p>";
}

function uploadFiles(fileList) {
    [...fileList].forEach(file=>{
        files.push({
            name:file.name,
            size:formatSize(file.size),
            date:new Date().toLocaleDateString("kk-KZ")
        });
    });
    saveData();
    renderFiles();
    toast("Файл атаулары тізімге қосылды");
}

function formatSize(bytes) {
    if(bytes<1024)return bytes+" B";
    if(bytes<1024*1024)return (bytes/1024).toFixed(1)+" KB";
    return (bytes/1024/1024).toFixed(1)+" MB";
}

function deleteFile(index) {
    files.splice(index,1);
    saveData();
    renderFiles();
    toast("Файл тізімнен жойылды");
}

function renderTeam() {
    $("teamGrid").innerHTML=members.map((m,i)=>`
        <div class="team-card">
            <div class="team-avatar">${safe(m.name.charAt(0).toUpperCase())}</div>
            <h3>${safe(m.name)}</h3>
            <p>${safe(m.role)}</p>
            <p>${safe(m.email)}</p>
            <button class="small-action" onclick="deleteMember(${i})">Қатысушыны жою</button>
        </div>
    `).join("") || "<p class='muted'>Командада әзірге адам жоқ.</p>";
}

function renderAnalytics() {
    const done=tasks.filter(t=>t.status==="Орындалды").length;
    const active=tasks.filter(t=>t.status==="Орындалуда").length;
    const pending=tasks.filter(t=>t.status==="Күтілуде").length;

    $("reportStats").innerHTML=`
        <div class="stat-card"><div class="stat-top">Барлық тапсырма</div><h2>${tasks.length}</h2><small>Жалпы саны</small></div>
        <div class="stat-card"><div class="stat-top">Орындалған</div><h2>${done}</h2><small>Аяқталған тапсырма</small></div>
        <div class="stat-card"><div class="stat-top">Орындалуда</div><h2>${active}</h2><small>Белсенді жұмыс</small></div>
        <div class="stat-card"><div class="stat-top">Күтілуде</div><h2>${pending}</h2><small>Басталмаған жұмыс</small></div>
    `;

    drawChart("statusChart",[
        ["Орындалды",done],
        ["Орындалуда",active],
        ["Күтілуде",pending]
    ]);

    drawChart("priorityChart",[
        ["Жоғары",tasks.filter(t=>t.priority==="Жоғары").length],
        ["Орташа",tasks.filter(t=>t.priority==="Орташа").length],
        ["Төмен",tasks.filter(t=>t.priority==="Төмен").length]
    ]);

    $("projectReport").innerHTML=projects.map(p=>`
        <div class="report-project">
            <div class="chart-label"><b>${safe(p.name)}</b><span>${p.progress}%</span></div>
            <div class="chart-track"><span style="width:${p.progress}%"></span></div>
        </div>
    `).join("") || "<p class='muted'>Жобалар жоқ.</p>";
}

function drawChart(id,data) {
    const max=Math.max(1,...data.map(x=>x[1]));
    $(id).innerHTML=data.map(([name,value])=>`
        <div class="chart-row">
            <div class="chart-label"><span>${name}</span><span>${value}</span></div>
            <div class="chart-track"><span style="width:${value/max*100}%"></span></div>
        </div>
    `).join("");
}

function renderHistory() {
    $("historyList").innerHTML=historyItems.map(h=>`
        <div class="timeline-item">
            <b>${safe(h.text)}</b>
            <p>Жүйеде әрекет орындалды.</p>
            <small>${safe(h.time)}</small>
        </div>
    `).join("") || "<p class='muted'>Тарих әзірге бос.</p>";
}

function clearHistory() {
    if(!confirm("Жоба тарихын тазалайсыз ба?"))return;
    historyItems=[];
    saveData();
    renderHistory();
    toast("Тарих тазартылды");
}

function renderNotifications() {
    $("notificationList").innerHTML=notifications.map((n,i)=>`
        <div class="notification-item">
            <div class="notification-icon">${n.read?"✓":"♧"}</div>
            <div><b>${safe(n.text)}</b><small>${safe(n.time)}</small></div>
            ${n.read?"<span class='pill'>Оқылды</span>":`<button class="small-action" onclick="readNotification(${i})">Оқылды</button>`}
        </div>
    `).join("") || "<p class='muted'>Хабарламалар жоқ.</p>";
    updateNotificationBadge();
}

function readNotification(index) {
    notifications[index].read=true;
    saveData();
    renderNotifications();
}

function markAllRead() {
    notifications.forEach(n=>n.read=true);
    saveData();
    renderNotifications();
    toast("Барлық хабарлама оқылды");
}

function openModal(title,fields,callback) {
    $("modalTitle").textContent=title;
    $("modalFields").innerHTML=fields.map(field=>{
        let control;
        if(field.options) {
            control=`<select name="${field.name}" required>
                ${field.options.map(option=>`<option value="${safe(option)}" ${String(option)===String(field.value)?"selected":""}>${safe(option)}</option>`).join("")}
            </select>`;
        } else if(field.type==="textarea") {
            control=`<textarea name="${field.name}" rows="3" required>${safe(field.value||"")}</textarea>`;
        } else {
            control=`<input name="${field.name}" type="${field.type||"text"}" value="${safe(field.value||"")}" ${field.required===false?"":"required"} ${field.min!==undefined?`min="${field.min}"`:""} ${field.max!==undefined?`max="${field.max}"`:""}>`;
        }
        return `<label>${field.label}${control}</label>`;
    }).join("");

    $("modal").classList.add("show");
    $("entryForm").onsubmit=event=>{
        event.preventDefault();
        const data=Object.fromEntries(new FormData(event.target).entries());
        callback(data);
        closeModal();
    };
}

function closeModal() {
    $("modal").classList.remove("show");
}

function openProjectModal() {
    openModal("Жаңа жоба",[
        {name:"name",label:"Жоба атауы"},
        {name:"description",label:"Қысқаша сипаттама",type:"textarea"},
        {name:"category",label:"Санаты",options:["IT","Дизайн","Оқу","Басқа"]},
        {name:"progress",label:"Орындалу пайызы",type:"number",value:0,min:0,max:100}
    ],data=>{
        const progress=Math.max(0,Math.min(100,Number(data.progress)||0));
        const project={id:Date.now(),...data,progress,status:progress===100?"Аяқталды":"Белсенді"};
        projects.unshift(project);
        saveData();
        addHistory(`«${project.name}» жобасы құрылды`);
        addNotification(`Жаңа жоба қосылды: ${project.name}`);
        refreshAll();
        toast("Жоба сәтті қосылды!");
    });
}

function editProject(id) {
    const p=projects.find(x=>x.id===id);
    if(!p)return;
    openModal("Жобаны өңдеу",[
        {name:"name",label:"Жоба атауы",value:p.name},
        {name:"description",label:"Сипаттамасы",type:"textarea",value:p.description},
        {name:"category",label:"Санаты",options:["IT","Дизайн","Оқу","Басқа"],value:p.category},
        {name:"progress",label:"Орындалу пайызы",type:"number",value:p.progress,min:0,max:100}
    ],data=>{
        Object.assign(p,data);
        p.progress=Math.max(0,Math.min(100,Number(p.progress)||0));
        p.status=p.progress===100?"Аяқталды":"Белсенді";
        saveData();
        addHistory(`«${p.name}» жобасы өңделді`);
        refreshAll();
        toast("Жоба жаңартылды");
    });
}

function deleteProject(id) {
    const p=projects.find(x=>x.id===id);
    if(!p||!confirm(`«${p.name}» жобасын жоясыз ба?`))return;
    projects=projects.filter(x=>x.id!==id);
    saveData();
    addHistory(`«${p.name}» жобасы жойылды`);
    refreshAll();
    toast("Жоба жойылды");
}

function openTaskModal() {
    const projectOptions=projects.length?projects.map(p=>p.name):["Жалпы"];
    openModal("Жаңа тапсырма",[
        {name:"title",label:"Тапсырма атауы"},
        {name:"project",label:"Жоба",options:projectOptions},
        {name:"priority",label:"Басымдық",options:["Жоғары","Орташа","Төмен"]},
        {name:"status",label:"Мәртебе",options:["Күтілуде","Орындалуда","Орындалды"]},
        {name:"date",label:"Орындау мерзімі",type:"date"}
    ],data=>{
        const task={id:Date.now(),...data};
        tasks.unshift(task);
        saveData();
        addHistory(`«${task.title}» тапсырмасы қосылды`);
        addNotification(`Жаңа тапсырма: ${task.title}`);
        refreshAll();
        toast("Тапсырма қосылды!");
    });
}

function editTask(id) {
    const t=tasks.find(x=>x.id===id);
    if(!t)return;
    openModal("Тапсырманы өңдеу",[
        {name:"title",label:"Тапсырма атауы",value:t.title},
        {name:"project",label:"Жоба",options:projects.length?projects.map(p=>p.name):[t.project],value:t.project},
        {name:"priority",label:"Басымдық",options:["Жоғары","Орташа","Төмен"],value:t.priority},
        {name:"status",label:"Мәртебе",options:["Күтілуде","Орындалуда","Орындалды"],value:t.status},
        {name:"date",label:"Орындау мерзімі",type:"date",value:t.date}
    ],data=>{
        Object.assign(t,data);
        saveData();
        addHistory(`«${t.title}» тапсырмасы өңделді`);
        refreshAll();
        toast("Тапсырма жаңартылды");
    });
}

function deleteTask(id) {
    const t=tasks.find(x=>x.id===id);
    if(!t||!confirm(`«${t.title}» тапсырмасын жоясыз ба?`))return;
    tasks=tasks.filter(x=>x.id!==id);
    saveData();
    addHistory(`«${t.title}» тапсырмасы жойылды`);
    refreshAll();
    toast("Тапсырма жойылды");
}

function addMember() {
    openModal("Командаға қатысушы қосу",[
        {name:"name",label:"Аты-жөні"},
        {name:"role",label:"Қызметі"},
        {name:"email",label:"Email",type:"email"}
    ],data=>{
        members.push(data);
        saveData();
        renderTeam();
        addHistory(`${data.name} командаға қосылды`);
        toast("Қатысушы қосылды");
    });
}

function deleteMember(index) {
    if(!confirm("Қатысушыны жоясыз ба?"))return;
    const name=members[index].name;
    members.splice(index,1);
    saveData();
    renderTeam();
    addHistory(`${name} командадан жойылды`);
    toast("Қатысушы жойылды");
}

function globalFind() {
    const value=$("globalSearch").value.trim().toLowerCase();
    if(!value)return;

    const project=projects.find(p=>(p.name+" "+p.description).toLowerCase().includes(value));
    const task=tasks.find(t=>(t.title+" "+t.project).toLowerCase().includes(value));

    if(project) {
        showPage("projects");
        $("projectSearch").value=value;
        renderProjects();
    } else if(task) {
        showPage("tasks");
        $("taskSearch").value=value;
        renderTasks();
    } else {
        toast("Іздеу бойынша нәтиже табылмады");
    }
}

function exportCSV() {
    const rows=[
        ["Тапсырма","Жоба","Басымдық","Мәртебе","Мерзім"],
        ...tasks.map(t=>[t.title,t.project,t.priority,t.status,t.date])
    ];
    const csv="\uFEFF"+rows.map(row=>row.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(";")).join("\n");
    const blob=new Blob([csv],{type:"text/csv;charset=utf-8;"});
    const url=URL.createObjectURL(blob);
    const link=document.createElement("a");
    link.href=url;
    link.download="TASKFLOW_tasks.csv";
    link.click();
    URL.revokeObjectURL(url);
    toast("CSV есебі жүктелді");
}

function saveProfile() {
    const name=$("profileName").value.trim();
    const email=$("profileEmail").value.trim();
    if(!name){toast("Атыңды енгіз");return;}

    localStorage.setItem("tf_profile_name",name);
    localStorage.setItem("tf_profile_email",email);
    localStorage.setItem("tf_profile_role",$("profileRole").value);
    localStorage.setItem("tf_profile_city",$("profileCity").value);

    $("profileDisplayName").textContent=name;
    $("sideName").textContent=name;
    $("topAvatar").textContent=name.charAt(0).toUpperCase();
    $("profileAvatar").textContent=name.charAt(0).toUpperCase();
    addHistory("Профиль ақпараты жаңартылды");
    toast("Профиль сақталды!");
}

function loadProfile() {
    const name=localStorage.getItem("tf_profile_name")||"Сабина Канатова";
    $("profileName").value=name;
    $("profileEmail").value=localStorage.getItem("tf_profile_email")||"";
    $("profileRole").value=localStorage.getItem("tf_profile_role")||"";
    $("profileCity").value=localStorage.getItem("tf_profile_city")||"";
    $("profileDisplayName").textContent=name;
    $("sideName").textContent=name;
    $("topAvatar").textContent=name.charAt(0).toUpperCase();
    $("profileAvatar").textContent=name.charAt(0).toUpperCase();
}

function toggleDarkMode() {
    document.body.classList.toggle("dark",$("darkMode").checked);
    localStorage.setItem("tf_dark",$("darkMode").checked);
}

function resetData() {
    if(!confirm("Барлық сақталған деректерді өшіріп, бастапқы нұсқаны ашасыз ба?"))return;
    ["tf_projects","tf_tasks","tf_members","tf_notifications","tf_history","tf_files"].forEach(k=>localStorage.removeItem(k));
    location.reload();
}

function sendSupport() {
    const message=$("supportMessage").value.trim();
    if(!message){toast("Алдымен хабарлама жазыңыз");return;}
    addHistory("Қолдау орталығына хабарлама жазылды");
    $("supportMessage").value="";
    toast("Хабарлама қабылданды!");
}

function refreshAll() {
    renderDashboard();
    renderProjects();
    renderTasks();
    renderBoard();
    renderCalendar();
    renderTeam();
    renderAnalytics();
    renderHistory();
    renderNotifications();
    renderFiles();
}

document.addEventListener("DOMContentLoaded",()=>{
    $("darkMode").checked=localStorage.getItem("tf_dark")==="true";
    document.body.classList.toggle("dark",$("darkMode").checked);

    loadProfile();
    refreshAll();

    $("modal").addEventListener("click",event=>{
        if(event.target===$("modal"))closeModal();
    });

    document.addEventListener("keydown",event=>{
        if(event.key==="Escape")closeModal();
    });

    $("globalSearch").addEventListener("keydown",event=>{
        if(event.key==="Enter")globalFind();
    });
});
