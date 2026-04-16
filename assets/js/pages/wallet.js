document.addEventListener('DOMContentLoaded', () => {
    const data = window.ZimScoreData;
    let transactions = [...data.transactions];
    let balance = data.mockUser.walletBalance;
    let walletFrozen = false;
    
    let filter = 'all';
    let categoryFilter = 'All';
    let searchQuery = '';

    const categories = ["All", "Deposit", "Withdrawal", "Disbursement", "Repayment", "Fee", "Interest"];

    // UI Elements
    const txList = document.getElementById('tx-list');
    const availableBalEl = document.getElementById('available-balance');
    const totalBalEl = document.getElementById('total-balance');
    const incomeEl = document.getElementById('total-income');
    const expenseEl = document.getElementById('total-expenses');
    const frozenBanner = document.getElementById('frozen-banner');
    const searchInput = document.getElementById('search-input');

    // Initialization
    function init() {
        renderPills();
        renderTransactions();
        updateBalances();
    }

    // Render Category Pills
    function renderPills() {
        const container = document.getElementById('category-pills');
        container.innerHTML = categories.map(cat => `
            <button class="filter-pill ${categoryFilter === cat ? 'active' : ''}" onclick="setCategory('${cat}')">${cat}</button>
        `).join('');
    }

    window.setCategory = (cat) => {
        categoryFilter = cat;
        renderPills();
        renderTransactions();
    };

    window.setFilter = (f) => {
        document.getElementById(`f-${filter}`).classList.remove('active');
        document.getElementById(`f-${f}`).classList.add('active');
        filter = f;
        renderTransactions();
    };

    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        renderTransactions();
    });

    // Main Render Function
    function renderTransactions() {
        const filtered = transactions.filter(t => {
            const matchesType = filter === 'all' || t.type === filter;
            const matchesCat = categoryFilter === 'All' || t.category === categoryFilter;
            const matchesSearch = t.description.toLowerCase().includes(searchQuery) || 
                                 t.category.toLowerCase().includes(searchQuery) || 
                                 (t.reference || '').toLowerCase().includes(searchQuery);
            return matchesType && matchesCat && matchesSearch;
        });

        txList.innerHTML = filtered.map(tx => `
            <div class="flex items-center justify-between p-3 rounded-lg hover:bg-secondary/40 transition-colors">
                <div class="flex items-center gap-3">
                    <div class="p-2 rounded-lg ${tx.type === 'credit' ? 'bg-success/15' : 'bg-destructive/15'}">
                        <i data-lucide="${tx.type === 'credit' ? 'arrow-down-left' : 'arrow-up-right'}" class="w-4 h-4 ${tx.type === 'credit' ? 'text-success' : 'text-destructive'}"></i>
                    </div>
                    <div>
                        <p class="text-sm font-medium">${tx.description}</p>
                        <p class="text-xs text-muted-foreground">${data.formatDate(tx.date)} · ${tx.category} ${tx.reference ? `· ${tx.reference}` : ''}</p>
                    </div>
                </div>
                <span class="text-sm font-bold ${tx.type === 'credit' ? 'text-success' : 'text-destructive'}">
                    ${tx.type === 'credit' ? '+' : '-'}${data.formatCurrency(tx.amount)}
                </span>
            </div>
        `).join('');

        if (filtered.length === 0) {
            txList.innerHTML = `<p class="text-sm text-muted text-center py-8">No transactions found</p>`;
        }
        lucide.createIcons();
    }

    function updateBalances() {
        availableBalEl.innerText = data.formatCurrency(balance);
        totalBalEl.innerText = data.formatCurrency(balance + 750); // 750 is mock locked balance
        
        const income = transactions.filter(t => t.type === 'credit').reduce((s, t) => s + t.amount, 0);
        const expenses = transactions.filter(t => t.type === 'debit').reduce((s, t) => s + t.amount, 0);
        
        incomeEl.innerText = data.formatCurrency(income);
        expenseEl.innerText = data.formatCurrency(expenses);
        
        const net = ((income - expenses) / (income || 1) * 100).toFixed(0);
        document.getElementById('net-trend').innerText = `${net}% net`;
    }

    // Modal Helpers
    window.openModal = (id) => document.getElementById(id).classList.add('open');
    window.closeModal = (id) => document.getElementById(id).classList.remove('open');

    // Deposit Logic
    let currentMethod = 'ecocash';
    window.setMethod = (m) => {
        document.getElementById(`m-${currentMethod}`).classList.remove('active');
        document.getElementById(`m-${m}`).classList.add('active');
        currentMethod = m;
        document.getElementById('ecocash-field').style.display = m === 'ecocash' ? 'flex' : 'none';
    };

    window.setDepAmt = (amt) => {
        document.getElementById('dep-amount').value = amt;
    };

    window.openDepositModal = () => {
        if (walletFrozen) { alert('Wallet is frozen!'); return; }
        openModal('deposit-modal');
    };

    window.handleDeposit = () => {
        const amt = parseFloat(document.getElementById('dep-amount').value);
        if (!amt || amt <= 0) { alert('Enter a valid amount'); return; }
        
        balance += amt;
        const newTx = {
            id: Date.now().toString(),
            type: 'credit',
            description: `Deposit via ${currentMethod.toUpperCase()}`,
            amount: amt,
            date: new Date().toISOString(),
            category: 'Deposit',
            reference: `DEP-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
        };
        transactions.unshift(newTx);
        updateBalances();
        renderTransactions();
        closeModal('deposit-modal');
        alert(`Successfully deposited ${data.formatCurrency(amt)}`);
    };

    // Freeze Logic
    window.openFreezeModal = () => {
        const title = document.getElementById('freeze-modal-title');
        const desc = document.getElementById('freeze-modal-desc');
        const btn = document.getElementById('freeze-confirm-btn');
        const icon = document.getElementById('freeze-modal-icon');

        if (walletFrozen) {
            title.innerText = "Unfreeze Wallet";
            desc.innerText = "Re-enable all outgoing transactions.";
            btn.innerText = "Confirm Unfreeze";
            icon.style.color = "var(--success)";
        } else {
            title.innerText = "Freeze Wallet";
            desc.innerText = "Block all outgoing transactions immediately. Use this if you suspect fraud.";
            btn.innerText = "Confirm Freeze";
            icon.style.color = "var(--destructive)";
        }
        openModal('freeze-modal');
    };

    window.toggleFreeze = () => {
        walletFrozen = !walletFrozen;
        frozenBanner.style.display = walletFrozen ? 'block' : 'none';
        
        const mainIcon = document.getElementById('freeze-icon');
        const mainText = document.getElementById('freeze-text');
        
        mainIcon.setAttribute('data-lucide', walletFrozen ? 'shield-off' : 'shield');
        mainText.innerText = walletFrozen ? 'Unfreeze' : 'Freeze';
        
        closeModal('freeze-modal');
        lucide.createIcons();
    };

    // Utilities
    window.copyWalletId = () => {
        navigator.clipboard.writeText("ZIM-WAL-TEND-7742");
        alert("Wallet ID copied to clipboard");
    };

    window.exportCSV = () => {
        alert("CSV Export feature simulated. Transactions have been prepared for download.");
    };

    init();
});
