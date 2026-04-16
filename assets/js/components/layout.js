const Layout = {
    renderSidebar() {
        const sidebarContainer = document.getElementById('sidebar-root');
        if (!sidebarContainer) return;

        const navItems = [
            { label: "Dashboard", icon: "layout-dashboard", path: "dashboard.html" },
            { label: "Wallet", icon: "wallet", path: "wallet.html" },
            { label: "Credit Score", icon: "bar-chart-3", path: "score.html" },
            { label: "P2P Lending", icon: "users", path: "p2p.html" },
            { label: "SME Hub", icon: "building-2", path: "sme.html" },
            { label: "Crowdfunding", icon: "rocket", path: "crowdfunding.html" },
            { label: "MFI Marketplace", icon: "landmark", path: "mfi.html" },
            { label: "EcoCash Upload", icon: "smartphone", path: "ecocash-upload.html" },
            { label: "Notifications", icon: "bell", path: "notifications.html" },
        ];

        const currentPath = window.location.pathname.split('/').pop();

        const sidebarHTML = `
            <aside class="sidebar">
                <div class="sidebar-logo">
                    <a href="index.html" class="flex items-center gap-2">
                        <div class="logo-icon">
                            <i data-lucide="trending-up" class="w-5 h-5 text-white"></i>
                        </div>
                        <span class="logo-text">ZimScore</span>
                    </a>
                </div>

                <nav class="nav-list">
                    ${navItems.map(item => `
                        <li class="nav-item">
                            <a href="${item.path}" class="nav-link ${currentPath === item.path ? 'active' : ''}">
                                <i data-lucide="${item.icon}" class="w-5 h-5"></i>
                                ${item.label}
                            </a>
                        </li>
                    `).join('')}
                </nav>

                <div class="sidebar-footer">
                    <button onclick="Auth.logout()" class="nav-link w-full text-left" style="color: var(--destructive); border: none; background: none; width: 100%;">
                        <i data-lucide="log-out" class="w-5 h-5"></i>
                        Sign Out
                    </button>
                </div>
            </aside>
        `;

        sidebarContainer.innerHTML = sidebarHTML;
        if (window.lucide) {
            window.lucide.createIcons();
        }
    },

    init() {
        this.renderSidebar();
    }
};

window.Layout = Layout;
document.addEventListener('DOMContentLoaded', () => Layout.init());
