document.addEventListener('DOMContentLoaded', () => {
    const data = window.ZimScoreData;
    const score = data.mockUser.creditScore;

    // Initialization
    function init() {
        updateGauge(score);
        updateScoreInfo();
        renderTips();
    }

    // Gauge Logic
    function updateGauge(val) {
        const fill = document.getElementById('gauge-fill');
        const maxScore = 850;
        const percentage = val / maxScore;
        const offset = 126 - (126 * percentage);
        
        fill.style.transition = 'stroke-dashoffset 2s ease-out';
        fill.style.strokeDashoffset = offset;
        document.getElementById('score-val').innerText = val;
    }

    function updateScoreInfo() {
        const band = score >= 750 ? "Excellent" : score >= 650 ? "Very Good" : score >= 500 ? "Good" : "Fair";
        document.getElementById('band-val').innerText = band;
        document.getElementById('max-loan').innerText = data.formatCurrency(5000); // Mock max loan
    }

    function renderTips() {
        const list = document.getElementById('tips-list');
        list.innerHTML = data.scoreTips.map(tip => `
            <div class="p-4 rounded-lg border ${tip.completed ? 'bg-success/5 border-success/20' : 'bg-secondary/40 border-border'} flex items-start gap-3">
                <i data-lucide="${tip.completed ? 'check-circle' : 'alert-circle'}" class="w-5 h-5 ${tip.completed ? 'text-success' : 'text-accent'} mt-0.5"></i>
                <div class="flex-1">
                    <p class="text-sm ${tip.completed ? 'line-through text-muted' : ''}">${tip.tip}</p>
                    <div class="flex items-center gap-3 mt-1.5 text-[10px] text-muted-foreground">
                        <span class="text-success font-bold">${tip.impact}</span>
                        <span>${tip.timeframe}</span>
                        <span class="px-1.5 py-0.5 rounded bg-secondary border border-border">${tip.subScore}</span>
                    </div>
                </div>
            </div>
        `).join('');
        lucide.createIcons();
    }

    // Modal Helpers
    window.openModal = (id) => document.getElementById(id).classList.add('open');
    window.closeModal = (id) => document.getElementById(id).classList.remove('open');

    init();
});
