import React, { useState, useEffect, useMemo } from 'react';
import './App.css';
import {
  Plus,
  Trash2,
  Download,
  Search,
  Filter,
  TrendingUp,
  TrendingDown,
  Wallet,
  Calendar,
  PieChart as PieChartIcon,
  BarChart3,
  Activity,
  RotateCcw,
  Pencil,
  Check,
  X,
  ArrowUpRight,
  ArrowDownRight,
  Receipt
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

const STORAGE_KEY = 'finpulse_expense_tracker_v1';

const EXPENSE_CATEGORIES = [
  { name: 'Food & Dining', color: '#F97316' },
  { name: 'Housing & Rent', color: '#6366F1' },
  { name: 'Transportation', color: '#0EA5E9' },
  { name: 'Utilities & Bills', color: '#EAB308' },
  { name: 'Shopping', color: '#EC4899' },
  { name: 'Healthcare', color: '#10B981' },
  { name: 'Entertainment', color: '#8B5CF6' },
  { name: 'Other', color: '#64748B' }
];

const INCOME_CATEGORIES = [
  { name: 'Salary', color: '#059669' },
  { name: 'Freelance', color: '#0284C7' },
  { name: 'Investments', color: '#7C3AED' },
  { name: 'Bonus / Gift', color: '#D97706' },
  { name: 'Other Income', color: '#475569' }
];

const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

const getCategoryColor = (categoryName) => {
  const found = ALL_CATEGORIES.find((c) => c.name === categoryName);
  return found ? found.color : '#64748B';
};

const getSampleData = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const prevMonthDate = new Date(year, now.getMonth() - 1, 1);
  const prevYear = prevMonthDate.getFullYear();
  const prevMonth = String(prevMonthDate.getMonth() + 1).padStart(2, '0');

  return [
    { id: '1', title: 'Monthly Tech Salary', amount: 85000, type: 'income', category: 'Salary', date: `${year}-${month}-01` },
    { id: '2', title: 'Apartment Rent', amount: 24000, type: 'expense', category: 'Housing & Rent', date: `${year}-${month}-03` },
    { id: '3', title: 'Weekly Organic Groceries', amount: 4250, type: 'expense', category: 'Food & Dining', date: `${year}-${month}-05` },
    { id: '4', title: 'Electricity & Fiber Internet', amount: 3100, type: 'expense', category: 'Utilities & Bills', date: `${year}-${month}-08` },
    { id: '5', title: 'UI Consulting Freelance', amount: 18500, type: 'income', category: 'Freelance', date: `${year}-${month}-10` },
    { id: '6', title: 'Metro Pass & Fuel', amount: 2800, type: 'expense', category: 'Transportation', date: `${year}-${month}-12` },
    { id: '7', title: 'Weekend Dinner & Coffee', amount: 1950, type: 'expense', category: 'Food & Dining', date: `${year}-${month}-15` },
    { id: '8', title: 'Running Shoes & Apparel', amount: 5400, type: 'expense', category: 'Shopping', date: `${year}-${month}-18` },
    { id: '9', title: 'Dental Checkup & Pharmacy', amount: 1600, type: 'expense', category: 'Healthcare', date: `${year}-${month}-21` },
    { id: '10', title: 'Cinema & Streaming', amount: 1350, type: 'expense', category: 'Entertainment', date: `${year}-${month}-24` },
    { id: '11', title: 'Previous Month Salary', amount: 85000, type: 'income', category: 'Salary', date: `${prevYear}-${prevMonth}-01` },
    { id: '12', title: 'Previous Month Rent', amount: 24000, type: 'expense', category: 'Housing & Rent', date: `${prevYear}-${prevMonth}-03` },
    { id: '13', title: 'Groceries & Dining', amount: 8400, type: 'expense', category: 'Food & Dining', date: `${prevYear}-${prevMonth}-14` },
    { id: '14', title: 'Flight Tickets', amount: 11200, type: 'expense', category: 'Transportation', date: `${prevYear}-${prevMonth}-20` }
  ];
};

export default function App() {
  const currentMonthStr = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }, []);

  const todayStr = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }, []);

  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Failed to read localStorage:', e);
    }
    return getSampleData();
  });

  const [currency, setCurrency] = useState('INR');
  const [selectedMonth, setSelectedMonth] = useState(currentMonthStr);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('all');

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0].name);
  const [date, setDate] = useState(todayStr);
  const [formError, setFormError] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  }, [transactions]);

  const handleTypeChange = (newType) => {
    setType(newType);
    setCategory(newType === 'expense' ? EXPENSE_CATEGORIES[0].name : INCOME_CATEGORIES[0].name);
  };

  const formatMoney = (val) => {
    const locale = currency === 'INR' ? 'en-IN' : 'en-US';
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0
    }).format(val || 0);
  };

  const handleAddTransaction = (e) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);

    if (!title.trim()) return setFormError('Please enter a description.');
    if (isNaN(numericAmount) || numericAmount <= 0) return setFormError('Please enter a valid positive amount.');
    if (!date) return setFormError('Please choose a valid date.');

    const newEntry = {
      id: Date.now().toString(),
      title: title.trim(),
      amount: numericAmount,
      type,
      category,
      date
    };

    setTransactions((prev) => [newEntry, ...prev]);
    setTitle('');
    setAmount('');
    setFormError('');

    const txMonth = date.slice(0, 7);
    if (selectedMonth !== 'ALL' && selectedMonth !== txMonth) {
      setSelectedMonth(txMonth);
    }
  };

  const handleDelete = (id) => {
    setTransactions((prev) => prev.filter((item) => item.id !== id));
    setDeleteConfirmId(null);
  };

  const startEditing = (tx) => {
    setEditingId(tx.id);
    setEditForm({ ...tx });
    setDeleteConfirmId(null);
  };

  const saveEdit = () => {
    const numericAmount = parseFloat(editForm.amount);
    if (!editForm.title.trim() || isNaN(numericAmount) || numericAmount <= 0) return;

    setTransactions((prev) =>
      prev.map((item) =>
        item.id === editingId ? { ...editForm, title: editForm.title.trim(), amount: numericAmount } : item
      )
    );
    setEditingId(null);
  };

  const handleResetDemo = () => {
    setTransactions(getSampleData());
    setSelectedMonth(currentMonthStr);
    setCategoryFilter('All');
    setTypeFilter('all');
    setSearchQuery('');
  };

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((tx) => {
        if (selectedMonth !== 'ALL' && !tx.date.startsWith(selectedMonth)) return false;
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (categoryFilter !== 'All' && tx.category !== categoryFilter) return false;
        if (
          searchQuery.trim() &&
          !tx.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !tx.category.toLowerCase().includes(searchQuery.toLowerCase())
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [transactions, selectedMonth, typeFilter, categoryFilter, searchQuery]);

  const summary = useMemo(() => {
    const periodTx = selectedMonth === 'ALL' ? transactions : transactions.filter((tx) => tx.date.startsWith(selectedMonth));
    const totalIncome = periodTx.filter((tx) => tx.type === 'income').reduce((acc, tx) => acc + tx.amount, 0);
    const totalExpense = periodTx.filter((tx) => tx.type === 'expense').reduce((acc, tx) => acc + tx.amount, 0);
    const netBalance = totalIncome - totalExpense;
    const savingsRate = totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : 0;

    return { totalIncome, totalExpense, netBalance, savingsRate, count: periodTx.length };
  }, [transactions, selectedMonth]);

  const categoryChartData = useMemo(() => {
    const grouped = {};
    filteredTransactions
      .filter((tx) => tx.type === 'expense')
      .forEach((tx) => {
        grouped[tx.category] = (grouped[tx.category] || 0) + tx.amount;
      });

    return Object.entries(grouped)
      .map(([name, value]) => ({ name, value, color: getCategoryColor(name) }))
      .sort((a, b) => b.value - a.value);
  }, [filteredTransactions]);

  const monthlyBarData = useMemo(() => {
    const monthMap = {};
    transactions.forEach((tx) => {
      if (categoryFilter !== 'All' && tx.category !== categoryFilter) return;
      const monthKey = tx.date.slice(0, 7);
      if (!monthMap[monthKey]) monthMap[monthKey] = { month: monthKey, Income: 0, Expense: 0 };
      if (tx.type === 'income') monthMap[monthKey].Income += tx.amount;
      else monthMap[monthKey].Expense += tx.amount;
    });

    return Object.values(monthMap)
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-6)
      .map((item) => {
        const [y, m] = item.month.split('-');
        const label = new Date(Number(y), Number(m) - 1, 1).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
        return { ...item, label };
      });
  }, [transactions, categoryFilter]);

  const dailyTrendData = useMemo(() => {
    const dayMap = {};
    filteredTransactions
      .filter((tx) => tx.type === 'expense')
      .forEach((tx) => {
        dayMap[tx.date] = (dayMap[tx.date] || 0) + tx.amount;
      });

    return Object.entries(dayMap)
      .sort(([d1], [d2]) => d1.localeCompare(d2))
      .map(([fullDate, amount]) => {
        const [, m, d] = fullDate.split('-');
        return { date: `${d}/${m}`, fullDate, amount };
      });
  }, [filteredTransactions]);

  const handleExportCSV = () => {
    if (filteredTransactions.length === 0) return;
    const headers = ['ID', 'Date', 'Description', 'Type', 'Category', `Amount (${currency})`];
    const rows = filteredTransactions.map((tx) => [
      tx.id,
      tx.date,
      `"${tx.title.replace(/"/g, '""')}"`,
      tx.type.toUpperCase(),
      `"${tx.category}"`,
      tx.amount
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `expense-report-${selectedMonth === 'ALL' ? 'all-time' : selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const activeFormCategories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  return (
    <div className="app-container">
      {/* Header */}
      <header className="navbar">
        <div className="navbar-inner">
          <div className="brand">
            <div className="brand-icon">
              <Wallet size={20} />
            </div>
            <div>
              <h1 className="brand-title">FinPulse</h1>
              <p className="brand-subtitle">Expense & Cashflow Tracker</p>
            </div>
          </div>

          <div className="nav-controls">
            <div className="month-picker">
              <Calendar size={15} color="#64748b" />
              <input
                type="month"
                value={selectedMonth === 'ALL' ? '' : selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value || 'ALL')}
              />
              {selectedMonth !== 'ALL' && (
                <button className="btn-all-months" onClick={() => setSelectedMonth('ALL')}>
                  All
                </button>
              )}
            </div>

            <button className="btn-currency" onClick={() => setCurrency((c) => (c === 'INR' ? 'USD' : 'INR'))}>
              {currency === 'INR' ? '₹ INR' : '$ USD'}
            </button>

            <button className="btn-export" onClick={handleExportCSV} disabled={filteredTransactions.length === 0}>
              <Download size={15} />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        {/* Monthly Summary KPI Cards */}
        <section className="kpi-grid">
          <div className="card">
            <div className="kpi-header">
              <span className="kpi-label">Total Income</span>
              <div className="kpi-icon income"><TrendingUp size={16} /></div>
            </div>
            <p className="kpi-value">{formatMoney(summary.totalIncome)}</p>
            <div className="kpi-sub income">
              <ArrowUpRight size={14} />
              <span>{selectedMonth === 'ALL' ? 'All-time inflow' : `Inflow for ${selectedMonth}`}</span>
            </div>
          </div>

          <div className="card">
            <div className="kpi-header">
              <span className="kpi-label">Total Expenses</span>
              <div className="kpi-icon expense"><TrendingDown size={16} /></div>
            </div>
            <p className="kpi-value">{formatMoney(summary.totalExpense)}</p>
            <div className="kpi-sub expense">
              <ArrowDownRight size={14} />
              <span>{selectedMonth === 'ALL' ? 'All-time outflow' : `Outflow for ${selectedMonth}`}</span>
            </div>
          </div>

          <div className="card">
            <div className="kpi-header">
              <span className="kpi-label">Net Balance</span>
              <div className="kpi-icon balance"><Wallet size={16} /></div>
            </div>
            <p className={`kpi-value ${summary.netBalance < 0 ? 'negative' : ''}`}>
              {formatMoney(summary.netBalance)}
            </p>
            <p className="kpi-sub">Savings rate: <strong>{summary.savingsRate}%</strong></p>
          </div>

          <div className="card">
            <div className="kpi-header">
              <span className="kpi-label">Transactions</span>
              <div className="kpi-icon count"><Receipt size={16} /></div>
            </div>
            <p className="kpi-value">{summary.count}</p>
            <p className="kpi-sub">Saved in localStorage</p>
          </div>
        </section>

        {/* Charts Grid */}
        <section className="charts-grid">
          {/* Pie Chart */}
          <div className="card chart-card">
            <h2 className="chart-title"><PieChartIcon size={16} color="#4f46e5" /> Expenses by Category</h2>
            <p className="chart-subtitle">Distribution across spending categories</p>

            {categoryChartData.length === 0 ? (
              <div className="empty-chart">No expense data for this filter</div>
            ) : (
              <>
                <div className="pie-box">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={categoryChartData} cx="50%" cy="50%" innerRadius={50} outerRadius={78} paddingAngle={3} dataKey="value">
                        {categoryChartData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatMoney(value)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="pie-legend">
                  {categoryChartData.map((cat) => {
                    const pct = summary.totalExpense > 0 ? Math.round((cat.value / summary.totalExpense) * 100) : 0;
                    return (
                      <div key={cat.name} className="pie-legend-row">
                        <div className="pie-legend-left">
                          <span className="dot" style={{ backgroundColor: cat.color }} />
                          <span>{cat.name}</span>
                        </div>
                        <div className="pie-legend-right">
                          <span>{formatMoney(cat.value)}</span>
                          <span className="pie-pct">{pct}%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Bar Chart */}
          <div className="card chart-card">
            <h2 className="chart-title"><BarChart3 size={16} color="#059669" /> Income vs. Expense</h2>
            <p className="chart-subtitle">Monthly cashflow comparison</p>

            {monthlyBarData.length === 0 ? (
              <div className="empty-chart">No monthly data available</div>
            ) : (
              <div className="chart-box">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyBarData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v)} />
                    <Tooltip formatter={(value) => formatMoney(value)} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="Income" fill="#10b981" radius={[5, 5, 0, 0]} maxBarSize={32} />
                    <Bar dataKey="Expense" fill="#f43f5e" radius={[5, 5, 0, 0]} maxBarSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Line Chart */}
          <div className="card chart-card">
            <h2 className="chart-title"><Activity size={16} color="#e11d48" /> Per-Day Expenses Trend</h2>
            <p className="chart-subtitle">Daily spending across selected period</p>

            {dailyTrendData.length === 0 ? (
              <div className="empty-chart">No daily expenses to plot</div>
            ) : (
              <div className="chart-box">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dailyTrendData} margin={{ top: 10, right: 12, left: -15, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v)} />
                    <Tooltip formatter={(value) => [formatMoney(value), 'Spent']} />
                    <Line type="monotone" dataKey="amount" stroke="#4f46e5" strokeWidth={2.5} dot={{ r: 4, fill: '#4f46e5' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </section>

        {/* Bottom Workspace */}
        <section className="workspace-grid">
          {/* Add Form */}
          <div className="card">
            <h2 className="section-title">Record Transaction</h2>
            <p className="section-subtitle">Log a new income or expense item</p>

            <div className="type-switcher">
              <button
                type="button"
                onClick={() => handleTypeChange('expense')}
                className={`type-btn ${type === 'expense' ? 'active-expense' : ''}`}
              >
                − Expense
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('income')}
                className={`type-btn ${type === 'income' ? 'active-income' : ''}`}
              >
                + Income
              </button>
            </div>

            <form onSubmit={handleAddTransaction} className="tx-form">
              <div>
                <label className="form-label">Description</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder={type === 'expense' ? 'e.g., Grocery shopping' : 'e.g., Monthly Salary'}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="form-row-2">
                <div>
                  <label className="form-label">Amount ({currency === 'INR' ? '₹' : '$'})</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="form-input"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </div>
                <div>
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="form-label">Category</label>
                <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                  {activeFormCategories.map((cat) => (
                    <option key={cat.name} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>

              {formError && <p className="form-error">{formError}</p>}

              <button type="submit" className={`submit-btn ${type}`}>
                <Plus size={16} />
                <span>Add {type === 'expense' ? 'Expense' : 'Income'}</span>
              </button>
            </form>

            <div className="demo-reset-bar">
              <span>Need sample records?</span>
              <button type="button" onClick={handleResetDemo} className="btn-reset">
                <RotateCcw size={13} />
                <span>Reset Demo Data</span>
              </button>
            </div>
          </div>

          {/* Transaction History */}
          <div className="card ledger-card">
            <div className="ledger-header">
              <div className="ledger-top-row">
                <div>
                  <h2 className="section-title">Transaction History</h2>
                  <p className="section-subtitle" style={{ marginBottom: 0 }}>
                    Showing {filteredTransactions.length} {filteredTransactions.length === 1 ? 'record' : 'records'}
                  </p>
                </div>

                <div className="filter-pills">
                  {['all', 'expense', 'income'].map((t) => (
                    <button
                      key={t}
                      onClick={() => setTypeFilter(t)}
                      className={`pill-btn ${typeFilter === t ? 'active' : ''}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="search-filter-row">
                <div className="input-icon-wrap">
                  <Search size={15} className="input-icon" />
                  <input
                    type="text"
                    className="form-input input-with-icon"
                    placeholder="Search description or category..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <div className="input-icon-wrap">
                  <Filter size={15} className="input-icon" />
                  <select
                    className="form-select input-with-icon"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                  >
                    <option value="All">All Categories</option>
                    <optgroup label="Expense Categories">
                      {EXPENSE_CATEGORIES.map((c) => (
                        <option key={c.name} value={c.name}>{c.name}</option>
                      ))}
                    </optgroup>
                    <optgroup label="Income Categories">
                      {INCOME_CATEGORIES.map((c) => (
                        <option key={c.name} value={c.name}>{c.name}</option>
                      ))}
                    </optgroup>
                  </select>
                </div>
              </div>
            </div>

            {filteredTransactions.length === 0 ? (
              <div className="empty-state">
                No matching transactions found. Try clearing your filters or adding a new entry.
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="tx-table">
                  <thead>
                    <tr>
                      <th>Description</th>
                      <th>Category</th>
                      <th>Date</th>
                      <th className="text-right">Amount</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.map((tx) => {
                      const isEditing = editingId === tx.id;
                      const catColor = getCategoryColor(tx.category);

                      return (
                        <tr key={tx.id}>
                          {isEditing ? (
                            <>
                              <td>
                                <input
                                  type="text"
                                  className="inline-edit-input"
                                  value={editForm.title}
                                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                                />
                              </td>
                              <td>
                                <select
                                  className="inline-edit-input"
                                  value={editForm.category}
                                  onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                                >
                                  {(editForm.type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map((c) => (
                                    <option key={c.name} value={c.name}>{c.name}</option>
                                  ))}
                                </select>
                              </td>
                              <td>
                                <input
                                  type="date"
                                  className="inline-edit-input"
                                  value={editForm.date}
                                  onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                                />
                              </td>
                              <td className="text-right">
                                <input
                                  type="number"
                                  className="inline-edit-input"
                                  style={{ width: '90px', textAlign: 'right' }}
                                  value={editForm.amount}
                                  onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })}
                                />
                              </td>
                              <td className="text-right">
                                <div className="action-btns">
                                  <button onClick={saveEdit} className="icon-btn save" title="Save"><Check size={15} /></button>
                                  <button onClick={() => setEditingId(null)} className="icon-btn" title="Cancel"><X size={15} /></button>
                                </div>
                              </td>
                            </>
                          ) : (
                            <>
                              <td style={{ fontWeight: 500 }}>{tx.title}</td>
                              <td>
                                <span
                                  className="cat-badge"
                                  style={{ backgroundColor: `${catColor}18`, color: catColor }}
                                >
                                  <span className="cat-dot" style={{ backgroundColor: catColor }} />
                                  {tx.category}
                                </span>
                              </td>
                              <td style={{ color: '#64748b', fontSize: '12px' }}>{tx.date}</td>
                              <td className={`text-right ${tx.type === 'income' ? 'amount-income' : 'amount-expense'}`}>
                                {tx.type === 'income' ? '+' : '−'}{formatMoney(tx.amount)}
                              </td>
                              <td className="text-right">
                                {deleteConfirmId === tx.id ? (
                                  <div className="action-btns">
                                    <button onClick={() => handleDelete(tx.id)} className="confirm-btn">Confirm</button>
                                    <button onClick={() => setDeleteConfirmId(null)} className="cancel-btn">Cancel</button>
                                  </div>
                                ) : (
                                  <div className="action-btns">
                                    <button onClick={() => startEditing(tx)} className="icon-btn edit" title="Edit"><Pencil size={14} /></button>
                                    <button onClick={() => setDeleteConfirmId(tx.id)} className="icon-btn delete" title="Delete"><Trash2 size={14} /></button>
                                  </div>
                                )}
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}