document.addEventListener('DOMContentLoaded', () => {
    const data = window.ZimScoreData;
    const auth = window.Auth;
    const user = auth.getUser() || data.mockUser;

    // Welcome Text
    document.getElementById('welcome-text').innerText = `Welcome back, ${user.name.split(' ')[0]} 👋`;

    // State
    let balanceVisible = true;
    let activityTab = 'all';

    // Elements
    const balanceValue = document.getElementById('balance-value');
    const earningsValue = document.getElementById('earnings-value');
    const toggleBalanceBtn = document.getElementById('toggle-balance');

    // Balance Toggling
    toggleBalanceBtn.addEventListener('click', () => {
        balanceVisible = !balanceVisible;
        updateVisibility();
    });

    function updateVisibility() {
        balanceValue.innerText = balanceVisible ? data.formatCurrency(data.mockUser.walletBalance) : '••••••';
        earningsValue.innerText = balanceVisible ? data.formatCurrency(365.50) : '••••••';
        toggleBalanceBtn.innerHTML = `<i data-lucide="${balanceVisible ? 'eye' : 'eye-off'}" class="w-4 h-4 text-muted"></i>`;
        lucide.createIcons();
        renderTransactions(); // Refresh amounts in list
    }

    // Gauge Logic
    function updateGauge(score) {
        const fill = document.getElementById('gauge-fill');
        const scoreText = document.getElementById('gauge-score');
        const maxScore = 850;
        
        // Calculate dash offset: full length is approx 126
        const percentage = score / maxScore;
        const offset = 126 - (126 * percentage);
        
        fill.style.transition = 'stroke-dashoffset 2s ease-out';
        fill.style.strokeDashoffset = offset;
        scoreText.innerText = score;
    }

    // Transaction Rendering
    function renderTransactions() {
        const list = document.getElementById('transactions-list');
        const filtered = activityTab === 'all' 
            ? data.transactions 
            : data.transactions.filter(t => t.type === activityTab);

        list.innerHTML = filtered.slice(0, 5).map(tx => `
            <div class="flex items-center justify-between py-2 px-2 rounded-lg hover:bg-secondary/40 border-b border-border/50 last:border-0 cursor-pointer transition-colors">
                <div class="flex items-center gap-3">
                    <div class="p-2 rounded-lg ${tx.type === 'credit' ? 'bg-success/15' : 'bg-destructive/15'}">
                        <i data-lucide="${tx.type === 'credit' ? 'arrow-down-left' : 'arrow-up-right'}" class="w-4 h-4 ${tx.type === 'credit' ? 'text-success' : 'text-destructive'}"></i>
                    </div>
                    <div>
                        <p class="text-sm font-medium">${tx.description}</p>
                        <p class="text-xs text-muted-foreground">${data.formatDate(tx.date)}</p>
                    </div>
                </div>
                <span class="text-sm font-bold ${tx.type === 'credit' ? 'text-success' : 'text-destructive'}">
                    ${tx.type === 'credit' ? '+' : '-'}${balanceVisible ? data.formatCurrency(tx.amount) : '••••'}
                </span>
            </div>
        `).join('');
        lucide.createIcons();
    }

    // Tab Filtering
    window.filterTransactions = (tab) => {
        document.getElementById(`tab-${activityTab}`).classList.remove('active');
        document.getElementById(`tab-${tab}`).classList.add('active');
        activityTab = tab;
        renderTransactions();
    };

    // Modal Logic
    const modal = document.getElementById('action-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalDesc = document.getElementById('modal-desc');
    const modalRecipient = document.getElementById('modal-recipient');
    const modalAmount = document.getElementById('modal-amount');
    const recipientField = document.getElementById('recipient-field');
    const modalConfirm = document.getElementById('modal-confirm');

    window.openActionModal = (type) => {
        modalTitle.innerText = type;
        modalConfirm.innerText = `Confirm ${type}`;
        recipientField.style.display = type === 'Request' ? 'flex' : (type === 'Pay' || type === 'Transfer' ? 'flex' : 'none');
        
        if (type === 'Pay') modalDesc.innerText = 'Send money to another ZimScore user';
        else if (type === 'Request') modalDesc.innerText = 'Request money from another user';
        else if (type === 'Transfer') modalDesc.innerText = 'Transfer funds to an external account';

        modal.classList.add('open');
    };

    window.closeActionModal = () => {
        modal.classList.remove('open');
        modalAmount.value = '';
        modalRecipient.value = '';
    };

    window.submitAction = () => {
        const amount = modalAmount.value;
        if (!amount || amount <= 0) {
            alert('Please enter a valid amount');
            return;
        }
        alert(`${modalTitle.innerText} of ${data.formatCurrency(parseFloat(amount))} processed successfully!`);
        closeActionModal();
    };

    // Initial Load
    updateGauge(data.mockUser.creditScore);
    renderTransactions();
    updateVisibility();
});
