const mockUser = {
    name: "Tendai Moyo",
    email: "tendai@zimscore.co.zw",
    avatar: "TM",
    walletBalance: 4250.00,
    lockedBalance: 750.00,
    creditScore: 742,
    maxScore: 850,
    memberSince: "2023-06-15",
    walletFrozen: false,
    currency: "USD",
    kycStatus: "verified",
    phone: "077X XXX XXXX",
};

const creditBreakdown = [
    { label: "Income Stability", score: 88, weight: 35, color: "hsl(160, 84%, 39%)" },
    { label: "Expense Ratio", score: 72, weight: 30, color: "hsl(224, 76%, 48%)" },
    { label: "Payment History", score: 92, weight: 20, color: "hsl(45, 93%, 58%)" },
    { label: "Savings Behaviour", score: 65, weight: 15, color: "hsl(280, 70%, 55%)" },
];

const transactions = [
    { id: "1", type: "credit", description: "Loan Repayment Received", amount: 320.00, date: "2024-01-15", category: "Repayment", reference: "REP-2024-001" },
    { id: "2", type: "debit", description: "P2P Loan to J. Nyathi", amount: 500.00, date: "2024-01-14", category: "Disbursement", reference: "DIS-2024-001" },
    { id: "3", type: "credit", description: "Wallet Top-up via EcoCash", amount: 1000.00, date: "2024-01-13", category: "Deposit", reference: "DEP-2024-003" },
    { id: "4", type: "debit", description: "SME Invoice Payment", amount: 150.00, date: "2024-01-12", category: "Fee", reference: "FEE-2024-001" },
    { id: "5", type: "credit", description: "Interest Earned", amount: 45.50, date: "2024-01-11", category: "Interest", reference: "INT-2024-001" },
    { id: "6", type: "debit", description: "Withdrawal to EcoCash", amount: 200.00, date: "2024-01-10", category: "Withdrawal", reference: "WTH-2024-001" },
    { id: "7", type: "debit", description: "Platform Transaction Fee", amount: 5.00, date: "2024-01-10", category: "Fee", reference: "FEE-2024-002" },
    { id: "8", type: "credit", description: "Bank Deposit", amount: 2000.00, date: "2024-01-08", category: "Deposit", reference: "DEP-2024-002" },
];

const loanRequests = [
    { id: "1", borrower: "John Nyathi", amount: 250, purpose: "Farm Equipment", interestRate: 12, term: 3, riskRating: "Low", funded: 68, avatar: "JN", zimScore: 710 },
    { id: "2", borrower: "Grace Chirume", amount: 100, purpose: "School Fees", interestRate: 8, term: 1, riskRating: "Low", funded: 45, avatar: "GC", zimScore: 680 },
    { id: "3", borrower: "Peter Zulu", amount: 500, purpose: "Business Expansion", interestRate: 15, term: 3, riskRating: "Medium", funded: 22, avatar: "PZ", zimScore: 590 },
    { id: "4", borrower: "Mary Dube", amount: 80, purpose: "Medical Bills", interestRate: 6, term: 1, riskRating: "Low", funded: 90, avatar: "MD", zimScore: 750 },
];

const crowdfundProjects = [
    { id: 1, title: "Solar Farm in Masvingo", description: "Community solar energy project powering 200 homes.", goal: 15000, raised: 11250, backers: 87, daysLeft: 14, category: "Energy", creator: "Masvingo Council" },
    { id: 2, title: "Tech Hub Harare", description: "Co-working space and incubator for tech startups.", goal: 25000, raised: 8500, backers: 42, daysLeft: 28, category: "Technology", creator: "ZimTech Foundation" },
    { id: 3, title: "Clean Water Bulawayo", description: "Water purification system for rural communities.", goal: 8000, raised: 7200, backers: 124, daysLeft: 5, category: "Infrastructure", creator: "WaterAid Zim" },
];

const mfiInstitutions = [
    { id: "mfi1", name: "ZimFin Microfinance", description: "Leading microfinance serving small businesses.", logo: "ZF", avgInterestRate: 8.5, rating: 4.2, reviewCount: 156, verified: true },
    { id: "mfi2", name: "Mwana Trust Finance", description: "Community-focused MFI specializing in agricultural loans.", logo: "MT", avgInterestRate: 7.0, rating: 4.5, reviewCount: 89, verified: true },
];

const notifications = [
    { id: "n1", type: "financial", title: "Repayment Due in 48 Hours", message: "Your loan repayment of $85.00 is due on 17 Jan 2024.", read: false, createdAt: "2024-01-15T10:30:00Z" },
    { id: "n2", type: "score", title: "Score Improved! +12 Points", message: "Your Zimscore increased from 730 to 742 this week.", read: false, createdAt: "2024-01-14T09:00:00Z" },
    { id: "n3", type: "loan", title: "New Bid on Your Loan Request", message: "Tendai M. placed a bid of $170 at 11% interest.", read: true, createdAt: "2024-01-13T14:20:00Z" },
];

const monthlyScoreHistory = [
    { month: "Jul", score: 680 },
    { month: "Aug", score: 695 },
    { month: "Sep", score: 702 },
    { month: "Oct", score: 718 },
    { month: "Nov", score: 730 },
    { month: "Dec", score: 735 },
    { month: "Jan", score: 742 },
];

// Utility functions
const formatCurrency = (amount, currency = "USD") => {
    if (currency === "ZiG") {
        return `ZiG ${amount.toFixed(2)}`;
    }
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
};

const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });

// Global access for simplicity in vanilla
window.ZimScoreData = {
    mockUser,
    creditBreakdown,
    transactions,
    loanRequests,
    crowdfundProjects,
    mfiInstitutions,
    notifications,
    monthlyScoreHistory,
    formatCurrency,
    formatDate
};
