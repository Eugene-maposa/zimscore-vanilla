document.addEventListener('DOMContentLoaded', () => {
    const data = window.ZimScoreData;
    let loans = [...data.loanRequests];
    let myBids = [];
    
    let mainTab = 'browse';
    let riskFilter = 'all';
    let searchQuery = '';
    let selectedLoanId = null;

    // UI Elements
    const loanList = document.getElementById('loan-list');
    const searchInput = document.getElementById('loan-search');
    const riskAck = document.getElementById('risk-ack');

    function init() {
        renderLoans();
        updateStats();
    }

    // Tabs
    window.setMainTab = (tab) => {
        document.getElementById(`tab-${mainTab}`).classList.remove('active');
        document.getElementById(`tab-${tab}`).classList.add('active');
        document.getElementById(`content-${mainTab}`).style.display = 'none';
        document.getElementById(`content-${tab}`).style.display = 'block';
        mainTab = tab;
        if (tab === 'browse') renderLoans();
        else if (tab === 'my-bids') renderMyBids();
    };

    // Filters
    window.setRiskFilter = (f) => {
        document.getElementById(`risk-${riskFilter}`).classList.remove('active');
        document.getElementById(`risk-${f}`).classList.add('active');
        riskFilter = f;
        renderLoans();
    };

    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        renderLoans();
    });

    // Render Browse Loans
    function renderLoans() {
        const filtered = loans.filter(l => {
            const matchesRisk = riskFilter === 'all' || l.riskRating.toLowerCase() === riskFilter;
            const matchesSearch = l.borrower.toLowerCase().includes(searchQuery) || 
                                 l.purpose.toLowerCase().includes(searchQuery);
            return matchesRisk && matchesSearch;
        });

        loanList.innerHTML = filtered.map(loan => {
            const riskClass = `risk-${loan.riskRating.toLowerCase()}`;
            const funded = Math.min(100, loan.funded);
            const isSelected = selectedLoanId === loan.id;
            
            return `
                <div class="glass-card loan-card ${isSelected ? 'selected' : ''}" onclick="toggleLoan('${loan.id}')">
                    <div class="flex items-center justify-between flex-wrap gap-3">
                        <div class="flex items-center gap-3">
                            <div class="w-10 h-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-xs font-bold text-primary">
                                ${loan.avatar}
                            </div>
                            <div>
                                <div class="flex items-center gap-2">
                                    <p class="font-bold text-sm">${loan.borrower}</p>
                                    <span class="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary font-bold">ZS: ${loan.zimScore}</span>
                                </div>
                                <p class="text-[10px] text-muted-foreground">${loan.purpose} · ${loan.duration || loan.term * 30} days</p>
                            </div>
                        </div>
                        <div class="flex items-center gap-4">
                            <div style="text-align: right;">
                                <p class="font-bold text-sm text-foreground">${data.formatCurrency(loan.amount)}</p>
                                <p class="text-[10px] text-muted-foreground">Max ${loan.interestRate}%</p>
                            </div>
                            <span class="risk-badge ${riskClass}">${loan.riskRating}</span>
                        </div>
                    </div>
                    
                    <div style="margin-top: 1rem;">
                        <div class="flex justify-between text-[10px] text-muted mb-1">
                            <span>${funded >= 100 ? 'Fully Funded ✓' : `${Math.round(funded)}% funded`}</span>
                            <span>${loan.bids?.length || 0} bid(s)</span>
                        </div>
                        <div class="progress-mini">
                            <div class="progress-mini-fill" style="width: ${funded}%; background-color: ${funded >= 100 ? 'var(--success)' : 'var(--primary)'}"></div>
                        </div>
                    </div>

                    <div class="bid-area ${isSelected ? 'open' : ''}" onclick="event.stopPropagation()">
                        <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border);">
                            <div class="flex gap-2">
                                <input type="number" id="bid-amt-${loan.id}" placeholder="Amount" style="flex: 1; padding: 0.5rem; background: var(--secondary); border: 1px solid var(--border); border-radius: 0.5rem; font-size: 0.75rem; color: var(--foreground); outline: none;">
                                <input type="number" id="bid-rate-${loan.id}" placeholder="Rate %" style="width: 70px; padding: 0.5rem; background: var(--secondary); border: 1px solid var(--border); border-radius: 0.5rem; font-size: 0.75rem; color: var(--foreground); outline: none;" value="${loan.interestRate}">
                                <button onclick="prepareBid('${loan.id}')" class="btn-primary" style="padding: 0.5rem 1rem; font-size: 0.75rem;">Bid</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        lucide.createIcons();
    }

    window.toggleLoan = (id) => {
        selectedLoanId = selectedLoanId === id ? null : id;
        renderLoans();
    };

    window.prepareBid = (id) => {
        if (!riskAck.checked) {
            alert("Please acknowledge the lending risk disclaimer first.");
            return;
        }
        
        const loan = loans.find(l => l.id === id);
        const amount = parseFloat(document.getElementById(`bid-amt-${id}`).value);
        const rate = parseFloat(document.getElementById(`bid-rate-${id}`).value);

        if (!amount || amount <= 0) { alert("Enter a valid amount"); return; }
        if (rate > loan.interestRate) { alert(`Rate cannot exceed ${loan.interestRate}%`); return; }

        const details = document.getElementById('confirm-bid-details');
        details.innerHTML = `
            <div class="flex justify-between"><span>Borrower</span><span class="font-bold">${loan.borrower}</span></div>
            <div class="flex justify-between"><span>Bid Amount</span><span class="font-bold text-primary">${data.formatCurrency(amount)}</span></div>
            <div class="flex justify-between"><span>Interest Rate</span><span class="font-bold">${rate}%</span></div>
            <div class="flex justify-between"><span>Est. Return</span><span class="font-bold text-success">${data.formatCurrency(amount * (1 + rate/100))}</span></div>
        `;

        const confirmBtn = document.getElementById('real-confirm-bid');
        confirmBtn.onclick = () => submitBid(loan, amount, rate);
        
        openModal('confirm-bid-modal');
    };

    function submitBid(loan, amount, rate) {
        myBids.push({ 
            loanId: loan.id, 
            borrower: loan.borrower, 
            amount, 
            rate, 
            date: new Date().toLocaleDateString() 
        });
        
        // Update loan funded state (mock)
        const additionalPercent = (amount / loan.amount) * 100;
        loan.funded += additionalPercent;
        
        closeModal('confirm-bid-modal');
        alert("Bid placed successfully!");
        updateStats();
        renderLoans();
    }

    function renderMyBids() {
        const container = document.getElementById('content-my-bids');
        if (myBids.length === 0) {
            container.innerHTML = `<div class="text-center py-12 text-muted-foreground"><i data-lucide="dollar-sign" class="w-12 h-12 mx-auto mb-4 opacity-50"></i><p class="text-sm">You haven't placed any bids yet.</p></div>`;
        } else {
            container.innerHTML = `
                <div class="flex flex-col gap-3">
                    ${myBids.map(bid => `
                        <div class="glass-card flex items-center justify-between p-4">
                            <div>
                                <p class="font-bold text-sm">${bid.borrower}</p>
                                <p class="text-[10px] text-muted">${bid.date} · ${bid.rate}% interest</p>
                            </div>
                            <div style="text-align: right;">
                                <p class="font-bold text-success">${data.formatCurrency(bid.amount)}</p>
                                <p class="text-[10px] text-muted">Est. Return: ${data.formatCurrency(bid.amount * (1 + bid.rate/100))}</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        }
        lucide.createIcons();
    }

    function updateStats() {
        document.getElementById('stat-active').innerText = loans.filter(l => l.funded < 100).length;
        const totalInvested = myBids.reduce((s, b) => s + b.amount, 0);
        document.getElementById('stat-invested').innerText = data.formatCurrency(totalInvested);
    }

    window.openModal = (id) => document.getElementById(id).classList.add('open');
    window.closeModal = (id) => document.getElementById(id).classList.remove('open');

    init();
});
