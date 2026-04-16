document.addEventListener('DOMContentLoaded', () => {
    const data = window.ZimScoreData;
    let projects = [...data.crowdfundProjects];
    let myBackings = [];
    
    let mainTab = 'browse';
    let categoryFilter = 'All';
    let searchQuery = '';
    let currentBackProject = null;

    const categories = ["All", "Energy", "Technology", "Infrastructure", "Health", "Education", "Agriculture"];

    // UI Elements
    const projectGrid = document.getElementById('project-grid');
    const searchInput = document.getElementById('proj-search');
    const filterContainer = document.getElementById('category-filters');
    const backingList = document.getElementById('backing-list');
    const emptyBackings = document.getElementById('empty-backings');

    function init() {
        renderFilters();
        renderProjects();
        updateStats();
    }

    // Tabs
    window.setMainTab = (tab) => {
        document.getElementById(`tab-${mainTab}`).classList.remove('active');
        document.getElementById(`tab-${tab}`).classList.add('active');
        document.getElementById(`content-${mainTab}`).style.display = 'none';
        document.getElementById(`content-${tab}`).style.display = 'block';
        mainTab = tab;
        if (tab === 'my-backings') renderMyBackings();
    };

    // Filters
    function renderFilters() {
        filterContainer.innerHTML = categories.map(cat => `
            <button onclick="setCategory('${cat}')" class="cat-pill ${categoryFilter === cat ? 'active' : ''}">${cat}</button>
        `).join('');
    }

    window.setCategory = (cat) => {
        categoryFilter = cat;
        renderFilters();
        renderProjects();
    };

    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        renderProjects();
    });

    // Render Projects
    function renderProjects() {
        const filtered = projects.filter(p => {
            const matchesCat = categoryFilter === 'All' || p.category === categoryFilter;
            const matchesSearch = p.title.toLowerCase().includes(searchQuery) || 
                                 p.description.toLowerCase().includes(searchQuery);
            return matchesCat && matchesSearch;
        });

        projectGrid.innerHTML = filtered.map(proj => {
            const pct = Math.min(100, (proj.raised / proj.goal) * 100);
            return `
                <div class="project-card" onclick="viewProjectDetails('${proj.id}')">
                    <div class="flex items-center gap-2 flex-wrap">
                        <span class="px-2 py-0.5 rounded-full bg-primary/15 text-primary text-[10px] font-bold">${proj.category}</span>
                        <span class="rt-pill">${proj.returnType}</span>
                        <span class="flex items-center gap-1 text-[10px] text-muted ml-auto"><i data-lucide="clock" class="w-3 h-3"></i> ${proj.daysLeft}d</span>
                    </div>
                    <h3 class="font-bold text-sm text-foreground">${proj.title}</h3>
                    <p class="text-[11px] text-muted line-clamp-2">${proj.description}</p>
                    <div style="margin-top: auto;">
                        <div class="progress-full mb-1">
                            <div class="progress-fill" style="width: ${pct}%"></div>
                        </div>
                        <div class="flex justify-between text-[10px]">
                            <span class="font-bold">${data.formatCurrency(proj.raised)} <span class="text-muted-foreground font-normal">of ${data.formatCurrency(proj.goal)}</span></span>
                            <span class="text-muted">${proj.backers} backers</span>
                        </div>
                        <div class="milestone-dots">
                            ${proj.milestones.map(m => `<div class="milestone-dot ${m.status === 'approved' ? 'done' : ''}"></div>`).join('')}
                        </div>
                    </div>
                    <div class="flex gap-2 mt-2">
                        <button onclick="event.stopPropagation(); openBackModal('${proj.id}')" class="flex-1 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-bold hover:bg-primary/20 transition-colors">
                            Back This Project
                        </button>
                    </div>
                </div>
            `;
        }).join('');
        lucide.createIcons();
    }

    // Project Details
    window.viewProjectDetails = (id) => {
        const proj = projects.find(p => p.id == id);
        document.getElementById('det-title').innerText = proj.title;
        document.getElementById('det-creator').innerText = `by ${proj.creator}`;
        document.getElementById('det-desc').innerText = proj.description;
        document.getElementById('det-goal').innerText = data.formatCurrency(proj.goal);
        document.getElementById('det-raised').innerText = data.formatCurrency(proj.raised);
        document.getElementById('det-return').innerText = proj.returnType;
        
        const milestoneList = document.getElementById('det-milestones');
        milestoneList.innerHTML = `<h4 class="text-xs font-bold mb-2">Milestones</h4>` + proj.milestones.map(m => `
            <div class="flex items-center justify-between p-2 rounded bg-secondary/20 border border-border">
                <div class="flex items-center gap-2">
                    <i data-lucide="${m.status === 'approved' ? 'check-circle' : 'clock'}" class="w-4 h-4 ${m.status === 'approved' ? 'text-success' : 'text-muted'}"></i>
                    <div>
                        <p class="text-[11px] font-bold">${m.title}</p>
                        <p class="text-[9px] text-muted">Due: ${m.dueDate}</p>
                    </div>
                </div>
                <div style="text-align: right;">
                    <p class="text-[11px] font-bold">${data.formatCurrency(m.amount)}</p>
                    <span class="text-[9px] text-muted capitalize">${m.status}</span>
                </div>
            </div>
        `).join('');
        
        openModal('detail-modal');
        lucide.createIcons();
    };

    // Backing Logic
    window.openBackModal = (id) => {
        currentBackProject = projects.find(p => p.id == id);
        document.getElementById('back-title').innerText = `Back "${currentBackProject.title}"`;
        document.getElementById('back-goal').innerText = data.formatCurrency(currentBackProject.goal);
        document.getElementById('back-raised').innerText = data.formatCurrency(currentBackProject.raised);
        document.getElementById('back-return').innerText = currentBackProject.returnType;
        document.getElementById('back-amt-input').value = '';
        openModal('back-modal');
    };

    window.setBackAmt = (amt) => {
        document.getElementById('back-amt-input').value = amt;
    };

    window.submitBacking = () => {
        const amt = parseFloat(document.getElementById('back-amt-input').value);
        if (!amt || amt <= 0) { alert("Enter a valid amount"); return; }
        
        const proj = currentBackProject;
        proj.raised += amt;
        proj.backers += 1;
        
        myBackings.push({
            projectId: proj.id,
            title: proj.title,
            amount: amt,
            returnType: proj.returnType,
            date: new Date().toLocaleDateString()
        });

        closeModal('back-modal');
        alert("Thank you for your contribution!");
        updateStats();
        renderProjects();
    };

    function renderMyBackings() {
        if (myBackings.length === 0) {
            emptyBackings.style.display = 'block';
            backingList.innerHTML = '';
        } else {
            emptyBackings.style.display = 'none';
            backingList.innerHTML = myBackings.map(b => `
                <div class="glass-card flex items-center justify-between p-4">
                    <div>
                        <p class="font-bold text-sm text-foreground">${b.title}</p>
                        <p class="text-[10px] text-muted">${b.date} · ${b.returnType}</p>
                    </div>
                    <p class="font-bold text-success text-sm">${data.formatCurrency(b.amount)}</p>
                </div>
            `).join('');
        }
        lucide.createIcons();
    }

    function updateStats() {
        document.getElementById('stat-active').innerText = projects.length;
        const total = myBackings.reduce((s, b) => s + b.amount, 0);
        document.getElementById('stat-backed').innerText = data.formatCurrency(total);
        document.getElementById('stat-count').innerText = new Set(myBackings.map(b => b.projectId)).size;
    }

    window.openModal = (id) => document.getElementById(id).classList.add('open');
    window.closeModal = (id) => document.getElementById(id).classList.remove('open');

    init();
});
