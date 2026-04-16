document.addEventListener('DOMContentLoaded', () => {
    const data = window.ZimScoreData;
    
    // SME Specific Mock Data
    const smeTx = [
        { id: "s1", type: "income", amount: 450, category: "Customer Payment", description: "Retail sale - electronics", date: "2024-04-15" },
        { id: "s2", type: "expense", amount: 280, category: "Stock Purchase", description: "Inventory restock", date: "2024-04-14" },
        { id: "s3", type: "income", amount: 320, category: "Customer Payment", description: "Service fee - consulting", date: "2024-04-13" },
        { id: "s4", type: "expense", amount: 150, category: "Utility", description: "Electricity bill", date: "2024-04-12" },
        { id: "s5", type: "expense", amount: 500, category: "Rent", description: "Monthly shop rent", date: "2024-04-10" },
    ];

    let invoices = [
        { id: "INV-001", client: "Harare Supplies Co.", amount: 1200, status: "paid", date: "2024-04-10", description: "Office supplies delivery" },
        { id: "INV-002", client: "Bulawayo Tech Ltd.", amount: 3500, status: "sent", date: "2024-04-12", description: "IT consulting services" },
    ];

    let mainTab = 'dashboard';

    // UI Elements
    const revenueEl = document.getElementById('stat-revenue');
    const expenseEl = document.getElementById('stat-expenses');
    const netEl = document.getElementById('stat-net');
    const invoiceCountEl = document.getElementById('stat-invoices');
    const invoiceList = document.getElementById('invoice-list');
    const smeTxList = document.getElementById('sme-tx-list');
    const expenseCatList = document.getElementById('expense-categories');

    function init() {
        updateMetrics();
        renderInvoices();
        renderSMETransactions();
        renderExpenseCategories();
    }

    // Tabs
    window.setMainTab = (tab) => {
        document.getElementById(`tab-${mainTab}`).classList.remove('active');
        document.getElementById(`tab-${tab}`).classList.add('active');
        document.getElementById(`content-${mainTab}`).style.display = 'none';
        document.getElementById(`content-${tab}`).style.display = 'block';
        mainTab = tab;
    };

    function updateMetrics() {
        const income = smeTx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
        const expenses = smeTx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
        
        revenueEl.innerText = data.formatCurrency(income);
        expenseEl.innerText = data.formatCurrency(expenses);
        netEl.innerText = data.formatCurrency(income - expenses);
        invoiceCountEl.innerText = invoices.length;
    }

    function renderExpenseCategories() {
        const categories = [...new Set(smeTx.filter(t => t.type === 'expense').map(t => t.category))];
        const totalExp = smeTx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

        expenseCatList.innerHTML = categories.map(cat => {
            const amt = smeTx.filter(t => t.category === cat).reduce((s, t) => s + t.amount, 0);
            const percent = (amt / totalExp) * 100;
            return `
                <div class="flex items-center gap-3">
                    <span class="text-xs w-32 text-muted-foreground">${cat}</span>
                    <div class="expense-bar">
                        <div class="expense-bar-fill" style="width: ${percent}%;"></div>
                    </div>
                    <span class="text-xs font-bold w-20 text-right">${data.formatCurrency(amt)}</span>
                </div>
            `;
        }).join('');
    }

    window.renderInvoices = () => {
        invoiceList.innerHTML = invoices.map(inv => `
            <div class="invoice-item">
                <div>
                    <p class="font-bold text-sm text-foreground">${inv.id} — ${inv.client}</p>
                    <p class="text-[10px] text-muted">${inv.description} · ${data.formatDate(inv.date)}</p>
                </div>
                <div class="flex items-center gap-3">
                    <p class="font-bold text-sm text-foreground">${data.formatCurrency(inv.amount)}</p>
                    <span class="status-pill status-${inv.status}">${inv.status.toUpperCase()}</span>
                    ${inv.status === 'draft' ? `<button onclick="sendInvoice('${inv.id}')" class="btn-secondary text-[10px] p-1">Send</button>` : ''}
                    ${inv.status === 'sent' ? `<button onclick="markPaid('${inv.id}')" class="btn-secondary text-[10px] p-1">Mark Paid</button>` : ''}
                </div>
            </div>
        `).join('');
        lucide.createIcons();
    };

    window.createInvoice = () => {
        const client = document.getElementById('inv-client').value;
        const amt = parseFloat(document.getElementById('inv-amt').value);
        const desc = document.getElementById('inv-desc').value;

        if (!client || !amt || !desc) { alert("Please fill in all fields"); return; }

        const newInv = {
            id: `INV-${(invoices.length + 1).toString().padStart(3, '0')}`,
            client,
            amount: amt,
            description: desc,
            status: "draft",
            date: new Date().toISOString()
        };

        invoices.unshift(newInv);
        renderInvoices();
        updateMetrics();
        alert(`Invoice ${newInv.id} created!`);
        
        document.getElementById('inv-client').value = '';
        document.getElementById('inv-amt').value = '';
        document.getElementById('inv-desc').value = '';
    };

    window.sendInvoice = (id) => {
        invoices = invoices.map(i => i.id === id ? {...i, status: 'sent'} : i);
        renderInvoices();
        alert(`Invoice ${id} sent!`);
    };

    window.markPaid = (id) => {
        invoices = invoices.map(i => i.id === id ? {...i, status: 'paid'} : i);
        renderInvoices();
        alert(`Invoice ${id} marked as paid!`);
    };

    function renderSMETransactions() {
        smeTxList.innerHTML = smeTx.map(tx => `
            <div class="flex items-center justify-between p-3 rounded-lg hover:bg-secondary/40 transition-colors">
                <div class="flex items-center gap-3">
                    <div class="p-2 rounded-lg ${tx.type === 'income' ? 'bg-success/15' : 'bg-destructive/15'}">
                        <i data-lucide="${tx.type === 'income' ? 'trending-up' : 'trending-down'}" class="w-4 h-4 ${tx.type === 'income' ? 'text-success' : 'text-destructive'}"></i>
                    </div>
                    <div>
                        <p class="text-sm font-medium">${tx.description}</p>
                        <p class="text-[10px] text-muted-foreground">${data.formatDate(tx.date)} · ${tx.category}</p>
                    </div>
                </div>
                <span class="text-sm font-bold ${tx.type === 'income' ? 'text-success' : 'text-destructive'}">
                    ${tx.type === 'income' ? '+' : '-'}${data.formatCurrency(tx.amount)}
                </span>
            </div>
        `).join('');
        lucide.createIcons();
    }

    window.saveProfile = () => {
        const name = document.getElementById('p-biz-name').value;
        const cat = document.getElementById('p-biz-cat').value;
        document.getElementById('biz-name').innerText = name;
        document.getElementById('biz-meta').innerText = `Harare · ${cat}`;
        closeModal('profile-modal');
        alert("Profile saved!");
    };

    window.openModal = (id) => document.getElementById(id).classList.add('open');
    window.closeModal = (id) => document.getElementById(id).classList.remove('open');

    init();
});
