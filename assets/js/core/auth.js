const Auth = {
    checkSession() {
        const user = localStorage.getItem('zimscore_user');
        const isAuthPage = window.location.pathname.includes('login.html') || window.location.pathname.includes('register.html') || window.location.pathname === '/';
        
        if (!user && !isAuthPage) {
            window.location.href = 'login.html';
        }
    },

    login(email, password) {
        // Mock login
        const user = {
            id: 'mock-user-id',
            email: email,
            name: 'Tendai Moyo',
            role: 'user'
        };
        localStorage.setItem('zimscore_user', JSON.stringify(user));
        return true;
    },

    register(name, email, password) {
        // Mock register
        const user = {
            id: 'mock-user-id',
            email: email,
            name: name,
            role: 'user'
        };
        localStorage.setItem('zimscore_user', JSON.stringify(user));
        return true;
    },

    logout() {
        localStorage.removeItem('zimscore_user');
        window.location.href = 'login.html';
    },

    getUser() {
        const user = localStorage.getItem('zimscore_user');
        return user ? JSON.parse(user) : null;
    }
};

// Auto-check session on load
Auth.checkSession();

window.Auth = Auth;
