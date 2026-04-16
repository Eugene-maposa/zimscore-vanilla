document.addEventListener('DOMContentLoaded', () => {
    const data = window.ZimScoreData;
    let statements = [
        {
            id: "ec-1",
            file_name: "Statement_March_2024.pdf",
            status: "verified",
            confidence: 98,
            date: "2024-03-15T10:00:00Z",
            extracted_data: {
                holder: "Tendayi Moyo",
                total_in: 450,
                total_out: 380,
                tx_count: 24
            }
        },
        {
            id: "ec-2",
            file_name: "Incomplete_Record.jpg",
            status: "rejected",
            confidence: 42,
            date: "2024-02-10T14:30:00Z",
            reason: "Insufficient data points to verify authenticity."
        }
    ];

    let selectedFile = null;

    // UI Elements
    const fileInput = document.getElementById('file-input');
    const dropzone = document.getElementById('dropzone');
    const dropzoneContent = document.getElementById('dropzone-content');
    const uploadBtn = document.getElementById('upload-btn');
    const clearBtn = document.getElementById('clear-btn');
    const processingUI = document.getElementById('processing-ui');
    const progressBar = document.getElementById('process-bar');
    const processPercent = document.getElementById('process-percent');
    const historyList = document.getElementById('history-list');

    function init() {
        renderHistory();
    }

    fileInput.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        selectedFile = file;
        dropzone.classList.add('has-file');
        dropzoneContent.innerHTML = `
            <i data-lucide="file-check" class="w-10 h-10 text-success mx-auto mb-2"></i>
            <p class="text-xs font-bold">${file.name}</p>
            <p class="text-[10px] text-muted">${(file.size / 1024).toFixed(1)} KB</p>
        `;
        uploadBtn.disabled = false;
        clearBtn.style.display = 'block';
        lucide.createIcons();
    };

    window.clearFile = () => {
        selectedFile = null;
        fileInput.value = '';
        dropzone.classList.remove('has-file');
        dropzoneContent.innerHTML = `
            <i data-lucide="upload-cloud" class="w-10 h-10 text-muted mx-auto mb-2"></i>
            <p class="text-xs font-medium">Click to select your statement</p>
            <p class="text-[10px] text-muted mt-1">PDF, CSV, JPG, or PNG (max 10MB)</p>
        `;
        uploadBtn.disabled = true;
        clearBtn.style.display = 'none';
        processingUI.style.display = 'none';
        lucide.createIcons();
    };

    window.handleUpload = () => {
        if (!selectedFile) return;

        uploadBtn.disabled = true;
        clearBtn.style.display = 'none';
        processingUI.style.display = 'block';

        let progress = 0;
        const interval = setInterval(() => {
            progress += 5;
            progressBar.style.width = `${progress}%`;
            processPercent.innerText = `${progress}%`;

            if (progress >= 100) {
                clearInterval(interval);
                finishSimulatedVerification();
            }
        }, 150);
    };

    function finishSimulatedVerification() {
        const newStmt = {
            id: `ec-${Date.now()}`,
            file_name: selectedFile.name,
            status: "verified",
            confidence: 94 + Math.floor(Math.random() * 5),
            date: new Date().toISOString(),
            extracted_data: {
                holder: "Tendayi Moyo",
                total_in: 500 + Math.floor(Math.random() * 200),
                total_out: 400 + Math.floor(Math.random() * 100),
                tx_count: 30 + Math.floor(Math.random() * 10)
            }
        };

        statements.unshift(newStmt);
        alert("Statement verified and uploaded successfully!");
        clearFile();
        renderHistory();
    }

    function renderHistory() {
        historyList.innerHTML = statements.map(stmt => `
            <div class="flex items-center justify-between p-3 rounded-lg bg-secondary/30 border border-border">
                <div class="flex items-center gap-3">
                    <i data-lucide="${stmt.status === 'verified' ? 'shield-check' : 'shield-x'}" class="w-5 h-5 ${stmt.status === 'verified' ? 'text-success' : 'text-danger'}"></i>
                    <div>
                        <p class="text-xs font-bold text-foreground">${stmt.file_name}</p>
                        <p class="text-[10px] text-muted">
                            ${new Date(stmt.date).toLocaleDateString()} · 
                            <span class="${stmt.status === 'verified' ? 'text-success' : 'text-danger'}">${stmt.status.toUpperCase()}</span>
                            ${stmt.confidence ? ` · ${stmt.confidence}% confidence` : ''}
                        </p>
                    </div>
                </div>
                <button onclick="viewDetails('${stmt.id}')" class="text-muted hover:text-primary transition-colors">
                    <i data-lucide="eye" class="w-4 h-4"></i>
                </button>
            </div>
        `).join('');
        lucide.createIcons();
    }

    window.viewDetails = (id) => {
        const stmt = statements.find(s => s.id === id);
        const content = document.getElementById('modal-details-content');
        
        content.innerHTML = `
            <div class="flex items-center gap-2">
                <i data-lucide="${stmt.status === 'verified' ? 'shield-check' : 'shield-x'}" class="w-5 h-5 ${stmt.status === 'verified' ? 'text-success' : 'text-danger'}"></i>
                <span class="font-bold capitalize">${stmt.status}</span>
                <span class="text-xs text-muted">(${stmt.confidence}% confidence)</span>
            </div>
            ${stmt.reason ? `<p class="text-xs text-danger">${stmt.reason}</p>` : ''}
            ${stmt.extracted_data ? `
                <div style="background: var(--secondary); padding: 1rem; border-radius: 0.5rem; border: 1px solid var(--border); display: flex; flex-direction: column; gap: 0.5rem;">
                    <p class="text-xs font-bold mb-1">Financial Data (Detected)</p>
                    <div class="flex justify-between text-[11px]"><span class="text-muted">Holder</span><span>${stmt.extracted_data.holder}</span></div>
                    <div class="flex justify-between text-[11px]"><span class="text-muted">Total Credits</span><span class="text-success font-bold">${data.formatCurrency(stmt.extracted_data.total_in)}</span></div>
                    <div class="flex justify-between text-[11px]"><span class="text-muted">Total Debits</span><span class="text-danger font-bold">${data.formatCurrency(stmt.extracted_data.total_out)}</span></div>
                    <div class="flex justify-between text-[11px]"><span class="text-muted">Tx Count</span><span>${stmt.extracted_data.tx_count}</span></div>
                </div>
            ` : ''}
            <p class="text-[10px] text-muted">Processed: ${new Date(stmt.date).toLocaleString()}</p>
        `;
        
        openModal('details-modal');
        lucide.createIcons();
    };

    window.openModal = (id) => document.getElementById(id).classList.add('open');
    window.closeModal = (id) => document.getElementById(id).classList.remove('open');

    init();
});
