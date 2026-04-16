document.addEventListener('DOMContentLoaded', () => {
    const data = window.ZimScoreData;
    const mfis = data.mfiInstitutions;
    const userScore = data.mockUser.creditScore;
    
    let searchQuery = '';
    let selectedApplyData = null;

    // UI Elements
    const mfiList = document.getElementById('mfi-list');
    const searchInput = document.getElementById('mfi-search');
    const recommendedList = document.getElementById('recommended-list');
    const userScoreEl = document.getElementById('user-score');

    function init() {
        userScoreEl.innerText = userScore;
        renderRecommended();
        renderMFIs();
    }

    // Recommended Logic
    function renderRecommended() {
        const recommended = [];
        mfis.forEach(mfi => {
            mfi.loanProducts.forEach(prod => {
                if (prod.active && userScore >= prod.minZimScore) {
                    recommended.push({ mfi, prod });
                }
            });
        });

        recommendedList.innerHTML = recommended.map(item => `
            <button onclick="openApplyModal('${item.mfi.id}', '${item.prod.id}')" class="px-3 py-1.5 rounded-lg bg-success/10 border border-success/20 text-[10px] text-success hover:bg-success/20 transition-colors font-bold">
                ${item.mfi.name}: ${item.prod.name} — ${item.prod.interestRate}%
            </button>
        `).join('');
    }

    // Search Interaction
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        renderMFIs();
    });

    // Render MFIs
    function renderMFIs() {
        const filtered = mfis.filter(mfi => 
            mfi.name.toLowerCase().includes(searchQuery) || 
            mfi.description.toLowerCase().includes(searchQuery)
        );

        mfiList.innerHTML = filtered.map(mfi => `
            <div class="mfi-card">
                <div class="flex items-start justify-between gap-4 mb-4">
                    <div class="flex items-center gap-3">
                        <div class="mfi-logo">${mfi.logo}</div>
                        <div>
                            <div class="flex items-center gap-2">
                                <h3 class="font-bold text-sm text-foreground">${mfi.name}</h3>
                                ${mfi.verified ? '<i data-lucide="check-circle" class="w-4 h-4 text-success"></i>' : ''}
                            </div>
                            <p class="text-[10px] text-muted">Reg: ${mfi.registrationNumber}</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-1">
                        <i data-lucide="star" class="w-4 h-4 text-accent fill-accent"></i>
                        <span class="text-xs font-bold">${mfi.rating}</span>
                        <span class="text-[10px] text-muted">(${mfi.reviewCount})</span>
                    </div>
                </div>
                <p class="text-[12px] text-muted mb-6">${mfi.description}</p>

                <div class="flex flex-col gap-2">
                    <h4 class="text-[10px] font-bold text-muted uppercase tracking-wider">Loan Products</h4>
                    ${mfi.loanProducts.filter(p => p.active).map(prod => {
                        const eligible = userScore >= prod.minZimScore;
                        return `
                            <div class="product-item ${eligible ? '' : 'ineligible'}">
                                <div>
                                    <p class="text-xs font-bold text-foreground">${prod.name}</p>
                                    <p class="text-[10px] text-muted-foreground">
                                        ${data.formatCurrency(prod.minAmount)}–${data.formatCurrency(prod.maxAmount)} · ${prod.interestRate}% · ${prod.repaymentPeriod} · Min ZS: ${prod.minZimScore}
                                    </p>
                                    ${!eligible ? `<p class="text-[9px] text-destructive mt-1 font-bold">Score too low — improve by ${prod.minZimScore - userScore} points</p>` : ''}
                                </div>
                                <button onclick="openApplyModal('${mfi.id}', '${prod.id}')" ${eligible ? '' : 'disabled'} class="btn-primary" style="padding: 0.4rem 0.75rem; font-size: 0.75rem;">
                                    Apply
                                </button>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `).join('');
        lucide.createIcons();
    }

    // Apply Logic
    window.openApplyModal = (mfiId, prodId) => {
        const mfi = mfis.find(m => m.id === mfiId);
        const prod = mfi.loanProducts.find(p => p.id === prodId);
        selectedApplyData = { mfi, prod };

        document.getElementById('apply-title').innerText = `Apply for ${prod.name}`;
        document.getElementById('apply-subtitle').innerText = `at ${mfi.name} — Your Zimscore (${userScore}) and summary will be shared.`;
        
        document.getElementById('apply-details').innerHTML = `
            <div class="flex justify-between"><span>Product</span><span class="font-bold">${prod.name}</span></div>
            <div class="flex justify-between"><span>Range</span><span class="font-bold">${data.formatCurrency(prod.minAmount)}–${data.formatCurrency(prod.maxAmount)}</span></div>
            <div class="flex justify-between"><span>Interest Rate</span><span class="font-bold">${prod.interestRate}%</span></div>
            <div class="flex justify-between"><span>Term</span><span class="font-bold">${prod.repaymentPeriod}</span></div>
        `;

        document.getElementById('apply-amt-input').value = '';
        document.getElementById('apply-reason').value = '';
        
        openModal('apply-modal');
    };

    window.submitApplication = () => {
        const amt = parseFloat(document.getElementById('apply-amt-input').value);
        if (!amt || amt < selectedApplyData.prod.minAmount || amt > selectedApplyData.prod.maxAmount) {
            alert(`Amount must be between ${data.formatCurrency(selectedApplyData.prod.minAmount)} and ${data.formatCurrency(selectedApplyData.prod.maxAmount)}`);
            return;
        }

        alert(`Application submitted to ${selectedApplyData.mfi.name}! Your Zimscore and financial summary have been securely shared.`);
        closeModal('apply-modal');
    };

    window.openModal = (id) => document.getElementById(id).classList.add('open');
    window.closeModal = (id) => document.getElementById(id).classList.remove('open');

    init();
});
