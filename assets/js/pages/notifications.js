document.addEventListener('DOMContentLoaded', () => {
    const data = window.ZimScoreData;
    let notifications = [
        { id: 1, type: "alert", title: "Unusual Login Detected", message: "A new login was detected from a Chrome browser in Harare.", date: "2 mins ago", read: false },
        { id: 2, type: "loan", title: "Loan Bid Received", message: "You received a $50 bid for your 'School Fees' loan request.", date: "1 hour ago", read: false },
        { id: 3, type: "system", title: "ZimScore Updated", message: "Your ZimScore has increased by 15 points after your last EcoCash upload.", date: "5 hours ago", read: true },
        { id: 4, type: "loan", title: "Repayment Reminder", message: "Your loan repayment of $120 is due in 3 days.", date: "1 day ago", read: true },
        { id: 5, type: "info", title: "New MFI Product", message: "Quest Finance have added a new Business Growth loan product.", date: "2 days ago", read: true },
    ];

    let filter = 'all';

    // UI Elements
    const notifList = document.getElementById('notif-list');

    function init() {
        renderNotifications();
    }

    window.setFilter = (f) => {
        document.getElementById(`f-${filter}`).classList.remove('active');
        document.getElementById(`f-${f}`).classList.add('active');
        filter = f;
        renderNotifications();
    };

    function renderNotifications() {
        const filtered = notifications.filter(n => filter === 'all' || n.type === filter);
        
        if (filtered.length === 0) {
            notifList.innerHTML = `<div class="text-center py-12 text-muted-foreground"><i data-lucide="bell-off" class="w-12 h-12 mx-auto mb-4 opacity-50"></i><p class="text-sm">No notifications found</p></div>`;
            lucide.createIcons();
            return;
        }

        notifList.innerHTML = filtered.map(n => {
            let icon = 'info';
            let colorClass = 'notif-info';
            
            if (n.type === 'alert') { icon = 'shield-alert'; colorClass = 'notif-alert'; }
            else if (n.type === 'loan') { icon = 'dollar-sign'; colorClass = 'notif-success'; }
            else if (n.type === 'system') { icon = 'settings'; colorClass = 'notif-info'; }

            return `
                <div class="notif-item ${n.read ? '' : 'unread'}" onclick="markRead(${n.id})">
                    <div class="notif-icon-box ${colorClass}">
                        <i data-lucide="${icon}" class="w-5 h-5"></i>
                    </div>
                    <div class="flex-1">
                        <div class="flex justify-between items-start mb-1">
                            <h3 class="text-sm font-bold text-foreground">${n.title}</h3>
                            <span class="text-[10px] text-muted">${n.date}</span>
                        </div>
                        <p class="text-[12px] text-muted-foreground leading-relaxed">${n.message}</p>
                    </div>
                </div>
            `;
        }).join('');
        lucide.createIcons();
    }

    window.markRead = (id) => {
        notifications = notifications.map(n => n.id === id ? {...n, read: true} : n);
        renderNotifications();
    };

    window.markAllRead = () => {
        notifications = notifications.map(n => ({...n, read: true}));
        renderNotifications();
    };

    window.clearAll = () => {
        if (confirm("Clear all notifications?")) {
            notifications = [];
            renderNotifications();
        }
    };

    init();
});
