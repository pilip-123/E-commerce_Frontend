<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import {
  useReports,
  fetchDailySales,
  fetchMonthlySales,
  fetchRevenue,
  fetchTopCustomers,
  fetchBestSellers,
} from '@/stores/reports';
import { useAuth } from '@/stores/auth';
import { formatCurrency } from '@/utils/format';
import { useLocale } from '@/composables/useLocale';

const { t } = useLocale();
const auth = useAuth();
const router = useRouter();
const reports = useReports();

const tabs = [
  { key: 'daily', label: 'Daily Sales', icon: 'calendar' },
  { key: 'monthly', label: 'Monthly Sales', icon: 'bar-chart' },
  { key: 'revenue', label: 'Revenue', icon: 'dollar' },
  { key: 'customers', label: 'Top Customers', icon: 'users' },
  { key: 'sellers', label: 'Best Sellers', icon: 'trending-up' },
];

const selectedDate = ref('');
const selectedMonth = ref('');
const dateFrom = ref('');
const dateTo = ref('');
const customerLimit = ref(10);
const productLimit = ref(10);

const isAdmin = computed(() => {
  return auth.user?.role === 'admin' || auth.user?.role === 'manager' || auth.user?.role === 'staff';
});

function switchTab(key) {
  reports.activeTab = key;
  reports.error = null;
}

function pad(num) {
  return String(num).padStart(2, '0');
}

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function currentMonthStr() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

function defaultDateRange() {
  const to = new Date();
  const from = new Date();
  from.setMonth(from.getMonth() - 3);
  return {
    from: `${from.getFullYear()}-${pad(from.getMonth() + 1)}-${pad(from.getDate())}`,
    to: `${to.getFullYear()}-${pad(to.getMonth() + 1)}-${pad(to.getDate())}`,
  };
}

function loadTab() {
  switch (reports.activeTab) {
    case 'daily':
      fetchDailySales(selectedDate.value || null);
      break;
    case 'monthly':
      fetchMonthlySales(selectedMonth.value || null);
      break;
    case 'revenue':
      fetchRevenue({
        from: dateFrom.value || null,
        to: dateTo.value || null,
      });
      break;
    case 'customers':
      fetchTopCustomers({
        from: dateFrom.value || null,
        to: dateTo.value || null,
        limit: customerLimit.value,
      });
      break;
    case 'sellers':
      fetchBestSellers({
        from: dateFrom.value || null,
        to: dateTo.value || null,
        limit: productLimit.value,
      });
      break;
  }
}

onMounted(() => {
  if (!isAdmin.value) {
    router.replace({ name: 'home' });
    return;
  }
  const range = defaultDateRange();
  selectedDate.value = todayStr();
  selectedMonth.value = currentMonthStr();
  dateFrom.value = range.from;
  dateTo.value = range.to;
  loadTab();
});

watch(() => reports.activeTab, () => {
  loadTab();
});

function barMax(values) {
  if (!values || !values.length) return 1;
  return Math.max(...values.map(v => v.count ?? v.total ?? 0), 1);
}

function formatDateLabel(val) {
  if (!val) return '';
  const d = new Date(val);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatDateFull(val) {
  if (!val) return '';
  const d = new Date(val);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

const statusColors = {
  Pending: '#f59e0b',
  Processing: '#3b82f6',
  Shipped: '#6366f1',
  Delivered: '#22c55e',
  Cancelled: '#ef4444',
};

function buildRevenueSvg() {
  const category = reports.revenue.revenue_by_category || [];
  if (!category.length) return null;
  const max = Math.max(...category.map(c => c.total));
  const colors = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];
  return { items: category, max, colors };
}
</script>

<template>
  <div class="page" v-if="isAdmin">
    <section class="reports-header">
      <div class="reports-header__content">
        <p class="eyebrow">📊 Analytics</p>
        <h1>Reports</h1>
        <p class="reports-header__lead">
          View sales performance, revenue breakdown, top customers and best-selling products.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="reports-tabs">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          class="reports-tab"
          :class="{ 'reports-tab--active': reports.activeTab === tab.key }"
          @click="switchTab(tab.key)"
        >
          <span class="reports-tab__icon">
            <svg v-if="tab.icon === 'calendar'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <svg v-else-if="tab.icon === 'bar-chart'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
            <svg v-else-if="tab.icon === 'dollar'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
            <svg v-else-if="tab.icon === 'users'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            <svg v-else-if="tab.icon === 'trending-up'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
              <polyline points="17 6 23 6 23 12" />
            </svg>
          </span>
          {{ tab.label }}
        </button>
      </div>

      <div v-if="reports.loading" class="reports-status">
        <div class="spinner" />
        <p>Loading report data...</p>
      </div>

      <p v-if="reports.error" class="reports-error">{{ reports.error }}</p>

      <template v-if="!reports.loading && !reports.error">

        <!-- ──────── DAILY SALES ──────── -->
        <div v-if="reports.activeTab === 'daily'" class="report-panel">
          <div class="report-filters">
            <label class="filter-label">
              Date:
              <input type="date" class="filter-input" v-model="selectedDate" @change="loadTab()">
            </label>
          </div>
          <div class="stats-row">
            <div class="stat-card stat-card--cyan">
              <span class="stat-card__label">Total Sales</span>
              <span class="stat-card__value">{{ reports.dailySales.total_sales }}</span>
            </div>
            <div class="stat-card stat-card--green">
              <span class="stat-card__label">Total Revenue</span>
              <span class="stat-card__value">{{ formatCurrency(reports.dailySales.total_revenue) }}</span>
            </div>
            <div class="stat-card stat-card--blue">
              <span class="stat-card__label">Average Order</span>
              <span class="stat-card__value">{{ formatCurrency(reports.dailySales.average_order) }}</span>
            </div>
          </div>

          <div class="chart-card" v-if="reports.dailySales.hourly_distribution?.length">
            <h3 class="chart-card__title">Hourly Sales Distribution</h3>
            <div class="bar-chart">
              <div
                v-for="(h, i) in reports.dailySales.hourly_distribution"
                :key="i"
                class="bar-item"
                :title="`${h.hour}: ${h.count} orders, $${h.total.toFixed(2)}`"
              >
                <div class="bar-fill" :style="{ height: (h.count / barMax(reports.dailySales.hourly_distribution)) * 100 + '%' }" />
                <span class="bar-label" v-if="i % 3 === 0">{{ h.hour }}</span>
              </div>
            </div>
          </div>

          <div class="chart-card" v-if="reports.dailySales.status_breakdown?.length">
            <h3 class="chart-card__title">Status Breakdown</h3>
            <div class="status-grid">
              <div v-for="s in reports.dailySales.status_breakdown" :key="s.status" class="status-item">
                <span class="status-dot" :style="{ background: statusColors[s.status] || '#9ca3af' }" />
                <span class="status-name">{{ s.status }}</span>
                <span class="status-count">{{ s.count }} orders</span>
                <span class="status-rev">{{ formatCurrency(s.revenue) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- ──────── MONTHLY SALES ──────── -->
        <div v-if="reports.activeTab === 'monthly'" class="report-panel">
          <div class="report-filters">
            <label class="filter-label">
              Month:
              <input type="month" class="filter-input" v-model="selectedMonth" @change="loadTab()">
            </label>
          </div>
          <div class="stats-row">
            <div class="stat-card stat-card--cyan">
              <span class="stat-card__label">Total Sales</span>
              <span class="stat-card__value">{{ reports.monthlySales.total_sales }}</span>
              <span class="stat-card__trend" :class="reports.monthlySales.sales_growth >= 0 ? 'up' : 'down'">
                {{ reports.monthlySales.sales_growth >= 0 ? '↑' : '↓' }} {{ Math.abs(reports.monthlySales.sales_growth) }}%
              </span>
            </div>
            <div class="stat-card stat-card--green">
              <span class="stat-card__label">Total Revenue</span>
              <span class="stat-card__value">{{ formatCurrency(reports.monthlySales.total_revenue) }}</span>
              <span class="stat-card__trend" :class="reports.monthlySales.revenue_growth >= 0 ? 'up' : 'down'">
                {{ reports.monthlySales.revenue_growth >= 0 ? '↑' : '↓' }} {{ Math.abs(reports.monthlySales.revenue_growth) }}%
              </span>
            </div>
            <div class="stat-card stat-card--blue">
              <span class="stat-card__label">Average Order</span>
              <span class="stat-card__value">{{ formatCurrency(reports.monthlySales.average_order) }}</span>
            </div>
          </div>

          <div class="chart-card" v-if="reports.monthlySales.daily_distribution?.length">
            <h3 class="chart-card__title">Daily Trends</h3>
            <div class="bar-chart bar-chart--sm">
              <div
                v-for="(d, i) in reports.monthlySales.daily_distribution"
                :key="i"
                class="bar-item"
                :title="`${d.date}: ${d.count} orders, $${d.total.toFixed(2)}`"
              >
                <div class="bar-fill" :style="{ height: (d.total / barMax(reports.monthlySales.daily_distribution.map(x => ({ total: x.total })))) * 100 + '%' }" />
                <span class="bar-label" v-if="i % 4 === 0">{{ formatDateLabel(d.date) }}</span>
              </div>
            </div>
          </div>

          <div class="chart-card" v-if="reports.monthlySales.status_breakdown?.length">
            <h3 class="chart-card__title">Status Breakdown</h3>
            <div class="status-grid">
              <div v-for="s in reports.monthlySales.status_breakdown" :key="s.status" class="status-item">
                <span class="status-dot" :style="{ background: statusColors[s.status] || '#9ca3af' }" />
                <span class="status-name">{{ s.status }}</span>
                <span class="status-count">{{ s.count }} orders</span>
                <span class="status-rev">{{ formatCurrency(s.revenue) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- ──────── REVENUE ──────── -->
        <div v-if="reports.activeTab === 'revenue'" class="report-panel">
          <div class="report-filters">
            <label class="filter-label">From: <input type="date" class="filter-input" v-model="dateFrom"></label>
            <label class="filter-label">To: <input type="date" class="filter-input" v-model="dateTo"></label>
            <button class="filter-btn" @click="loadTab()">Apply</button>
          </div>

          <div class="stats-row stats-row--4">
            <div class="stat-card stat-card--green">
              <span class="stat-card__label">Total Revenue</span>
              <span class="stat-card__value">{{ formatCurrency(reports.revenue.total_revenue) }}</span>
            </div>
            <div class="stat-card stat-card--cyan">
              <span class="stat-card__label">Total Sales</span>
              <span class="stat-card__value">{{ reports.revenue.total_sales }}</span>
            </div>
            <div class="stat-card stat-card--blue">
              <span class="stat-card__label">Avg Order</span>
              <span class="stat-card__value">{{ formatCurrency(reports.revenue.average_order) }}</span>
            </div>
            <div class="stat-card stat-card--purple">
              <span class="stat-card__label">Completed</span>
              <span class="stat-card__value">{{ formatCurrency(reports.revenue.completed_revenue) }}</span>
            </div>
          </div>

          <div class="chart-card" v-if="reports.revenue.monthly_breakdown?.length">
            <h3 class="chart-card__title">Revenue by Month</h3>
            <div class="bar-chart">
              <div
                v-for="(m, i) in reports.revenue.monthly_breakdown"
                :key="i"
                class="bar-item"
                :title="`${m.month}: ${m.count} orders, $${m.total.toFixed(2)}`"
              >
                <div class="bar-fill bar-fill--green" :style="{ height: (m.total / barMax(reports.revenue.monthly_breakdown.map(x => ({ total: x.total })))) * 100 + '%' }" />
                <span class="bar-label">{{ m.month }}</span>
              </div>
            </div>
          </div>

          <div class="chart-card" v-if="buildRevenueSvg()">
            <h3 class="chart-card__title">Revenue by Category</h3>
            <div class="category-bars">
              <div
                v-for="(c, i) in buildRevenueSvg().items"
                :key="i"
                class="category-bar-row"
              >
                <span class="category-bar-name">{{ c.category }}</span>
                <div class="category-bar-track">
                  <div
                    class="category-bar-fill"
                    :style="{
                      width: (c.total / buildRevenueSvg().max) * 100 + '%',
                      background: buildRevenueSvg().colors[i % buildRevenueSvg().colors.length],
                    }"
                  />
                </div>
                <span class="category-bar-value">{{ formatCurrency(c.total) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- ──────── TOP CUSTOMERS ──────── -->
        <div v-if="reports.activeTab === 'customers'" class="report-panel">
          <div class="report-filters">
            <label class="filter-label">From: <input type="date" class="filter-input" v-model="dateFrom"></label>
            <label class="filter-label">To: <input type="date" class="filter-input" v-model="dateTo"></label>
            <label class="filter-label">Limit: <input type="number" class="filter-input filter-input--sm" v-model.number="customerLimit" min="1" max="50"></label>
            <button class="filter-btn" @click="loadTab()">Apply</button>
          </div>

          <div class="stats-row">
            <div class="stat-card stat-card--green">
              <span class="stat-card__label">Customer Revenue</span>
              <span class="stat-card__value">{{ formatCurrency(reports.topCustomers.total_customer_revenue) }}</span>
            </div>
          </div>

          <div class="data-table-card">
            <h3 class="chart-card__title">Top Customers</h3>
            <div class="data-table-wrapper">
              <table class="data-table" v-if="reports.topCustomers.top_customers?.length">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Orders</th>
                    <th>Total Spent</th>
                    <th>Avg Order</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(c, i) in reports.topCustomers.top_customers" :key="c.id">
                    <td class="data-table__rank">{{ i + 1 }}</td>
                    <td class="data-table__name">
                      <span class="avatar-circle">{{ (c.name || '?')[0].toUpperCase() }}</span>
                      {{ c.name }}
                    </td>
                    <td>{{ c.email }}</td>
                    <td>{{ c.order_count }}</td>
                    <td class="data-table__amount">{{ formatCurrency(c.total_spent) }}</td>
                    <td class="data-table__amount">{{ formatCurrency(c.average_order) }}</td>
                  </tr>
                </tbody>
              </table>
              <p v-else class="reports-empty">No customer data found.</p>
            </div>
          </div>
        </div>

        <!-- ──────── BEST SELLERS ──────── -->
        <div v-if="reports.activeTab === 'sellers'" class="report-panel">
          <div class="report-filters">
            <label class="filter-label">From: <input type="date" class="filter-input" v-model="dateFrom"></label>
            <label class="filter-label">To: <input type="date" class="filter-input" v-model="dateTo"></label>
            <label class="filter-label">Limit: <input type="number" class="filter-input filter-input--sm" v-model.number="productLimit" min="1" max="50"></label>
            <button class="filter-btn" @click="loadTab()">Apply</button>
          </div>

          <div class="stats-row">
            <div class="stat-card stat-card--cyan">
              <span class="stat-card__label">Units Sold</span>
              <span class="stat-card__value">{{ reports.bestSellers.total_units_sold }}</span>
            </div>
          </div>

          <div class="chart-card" v-if="reports.bestSellers.best_sellers?.length">
            <h3 class="chart-card__title">Best Sellers</h3>
            <div class="bar-chart">
              <div
                v-for="(p, i) in reports.bestSellers.best_sellers.slice(0, 15)"
                :key="i"
                class="bar-item"
                :title="`${p.name}: ${p.units_sold} sold, $${p.total_revenue.toFixed(2)}`"
              >
                <div class="bar-fill bar-fill--accent" :style="{ height: (p.units_sold / barMax(reports.bestSellers.best_sellers.map(x => ({ count: x.units_sold })))) * 100 + '%' }" />
                <span class="bar-label" v-if="reports.bestSellers.best_sellers.length <= 15 || i % 2 === 0">{{ p.name.substring(0, 8) }}</span>
              </div>
            </div>
          </div>

          <div class="data-table-card">
            <h3 class="chart-card__title">Product Details</h3>
            <div class="data-table-wrapper">
              <table class="data-table" v-if="reports.bestSellers.best_sellers?.length">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Units Sold</th>
                    <th>Revenue</th>
                    <th>Stock</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(p, i) in reports.bestSellers.best_sellers" :key="p.id">
                    <td class="data-table__rank">{{ i + 1 }}</td>
                    <td class="data-table__name">
                      <span class="avatar-circle avatar-circle--sm">{{ (p.name || '?')[0].toUpperCase() }}</span>
                      {{ p.name }}
                    </td>
                    <td>{{ p.category || '-' }}</td>
                    <td class="data-table__amount">{{ formatCurrency(p.price) }}</td>
                    <td>{{ p.units_sold }}</td>
                    <td class="data-table__amount">{{ formatCurrency(p.total_revenue) }}</td>
                    <td>{{ p.stock }}</td>
                  </tr>
                </tbody>
              </table>
              <p v-else class="reports-empty">No product data found.</p>
            </div>
          </div>
        </div>

      </template>
    </section>
  </div>
</template>

<style scoped>
/* Header — same look as the shared page-hero */
.reports-header {
  position: relative;
  overflow: hidden;
  padding: clamp(28px, 4vw, 44px);
  border-radius: var(--radius-xl);
  color: #fff;
  background:
    radial-gradient(600px 240px at 100% 0%, rgba(110, 231, 183, 0.35), transparent 60%),
    radial-gradient(500px 220px at 0% 120%, rgba(245, 158, 11, 0.28), transparent 60%),
    linear-gradient(135deg, var(--brand-900), var(--brand-700) 60%, var(--brand-600));
  box-shadow: var(--shadow);
}
.reports-header .eyebrow { color: var(--brand-200); }
.reports-header h1 { margin: 6px 0 0; color: #fff; font-size: clamp(1.8rem, 3.6vw, 2.6rem); letter-spacing: -0.03em; }
.reports-header__lead { margin: 10px 0 0; max-width: 60ch; color: rgba(255, 255, 255, 0.82); }

/* Tabs */
.reports-tabs { display: flex; gap: 6px; padding: 6px; overflow-x: auto; border-radius: var(--radius-pill); background: #fff; border: 1px solid var(--line); box-shadow: var(--shadow-xs); width: fit-content; max-width: 100%; }
.reports-tab { display: inline-flex; align-items: center; gap: 8px; padding: 10px 16px; border: 0; border-radius: var(--radius-pill); background: none; color: var(--muted); font-weight: 700; font-size: 0.88rem; white-space: nowrap; cursor: pointer; transition: background 0.2s ease, color 0.2s ease; }
.reports-tab:hover { background: var(--stone-100); color: var(--ink); }
.reports-tab--active { background: var(--ink); color: #fff; box-shadow: 0 8px 18px -10px rgba(11, 42, 31, 0.7); }
.reports-tab--active:hover { background: var(--ink); color: #fff; }
.reports-tab__icon { display: inline-grid; place-items: center; }

.reports-status { display: grid; justify-items: center; padding: 48px 0; color: var(--muted); }
.reports-error { margin: 0; padding: 12px 16px; border-radius: var(--radius-md); background: #fef2f2; border: 1px solid #fecaca; color: #b91c1c; font-weight: 600; }
.reports-empty { padding: 36px 20px; border: 1.5px dashed var(--line-strong); border-radius: var(--radius-lg); text-align: center; color: var(--muted); }

.report-panel { display: grid; gap: 18px; animation: fadeUp 0.4s var(--ease) both; }

/* Filters */
.report-filters { display: flex; align-items: flex-end; gap: 12px; flex-wrap: wrap; padding: 16px; border-radius: var(--radius-lg); background: #fff; border: 1px solid var(--line); }
.filter-label { display: grid; gap: 6px; font-size: 0.78rem; font-weight: 800; color: var(--ink-2); }
.filter-input { height: 44px; padding: 0 14px; border: 1.5px solid var(--line); border-radius: var(--radius-md); background: var(--stone-100); color: var(--ink); outline: none; }
.filter-input:focus { background: #fff; border-color: var(--brand-500); box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.14); }
.filter-input--sm { width: 96px; }
.filter-btn { height: 44px; padding: 0 20px; border: 0; border-radius: var(--radius-pill); background: linear-gradient(135deg, var(--brand-500), var(--brand-700)); color: #fff; font-weight: 800; cursor: pointer; box-shadow: var(--shadow-brand); transition: transform 0.2s var(--ease); }
.filter-btn:hover { transform: translateY(-2px); }

/* Stat cards */
.stats-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.stats-row--4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.stat-card {
  --tone: var(--brand-500);
  position: relative;
  overflow: hidden;
  display: grid;
  gap: 4px;
  padding: 18px 20px;
  border-radius: var(--radius-lg);
  background: radial-gradient(160px 100px at 100% 0%, color-mix(in srgb, var(--tone) 16%, transparent), transparent 70%), #fff;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-xs);
  transition: transform 0.25s var(--ease), box-shadow 0.25s var(--ease);
}
.stat-card::before { content: ""; position: absolute; inset: 0 0 auto 0; height: 4px; background: linear-gradient(90deg, var(--tone), transparent 85%); }
.stat-card:hover { transform: translateY(-3px); box-shadow: var(--shadow-md); }
.stat-card--green { --tone: #10b981; }
.stat-card--cyan { --tone: #06b6d4; }
.stat-card--blue { --tone: #3b82f6; }
.stat-card--purple { --tone: #8b5cf6; }
.stat-card__label { color: var(--muted); font-size: 0.8rem; font-weight: 700; }
.stat-card__value { font-size: 1.8rem; font-weight: 800; letter-spacing: -0.03em; color: var(--ink); line-height: 1.15; }
.stat-card__trend { justify-self: start; padding: 3px 10px; border-radius: var(--radius-pill); font-size: 0.75rem; font-weight: 800; }
.stat-card__trend.up { background: var(--brand-50); color: var(--brand-700); }
.stat-card__trend.down { background: #fef2f2; color: #dc2626; }

/* Chart cards */
.chart-card, .data-table-card { padding: 20px 22px; border-radius: var(--radius-xl); background: #fff; border: 1px solid var(--line); box-shadow: var(--shadow-xs); }
.chart-card__title { margin: 0 0 16px; font-size: 1.05rem; font-weight: 800; }

.bar-chart { display: flex; align-items: flex-end; gap: 6px; height: 220px; padding: 10px 4px 26px; border-bottom: 1px solid var(--line); background: repeating-linear-gradient(to top, transparent 0 43px, var(--stone-100) 43px 44px); }
.bar-chart--sm { height: 170px; gap: 3px; }
.bar-item { position: relative; flex: 1; height: 100%; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; min-width: 0; cursor: default; }
.bar-fill {
  width: 100%;
  max-width: 34px;
  min-height: 3px;
  border-radius: 8px 8px 3px 3px;
  background: linear-gradient(180deg, var(--brand-300), var(--brand-600));
  transform-origin: bottom;
  animation: barGrow 0.7s var(--ease) both;
  transition: filter 0.2s ease, transform 0.2s var(--ease);
}
.bar-item:hover .bar-fill { filter: brightness(1.08) saturate(1.2); transform: scaleX(1.08); }
.bar-fill--green { background: linear-gradient(180deg, #6ee7b7, #047857); }
.bar-fill--accent { background: linear-gradient(180deg, #fcd34d, #f59e0b); }
.bar-label { position: absolute; bottom: -22px; font-size: 0.68rem; font-weight: 700; color: var(--muted); white-space: nowrap; }
@keyframes barGrow { from { transform: scaleY(0); } to { transform: scaleY(1); } }

.category-bars { display: grid; gap: 12px; }
.category-bar-row { display: grid; grid-template-columns: 120px 1fr auto; align-items: center; gap: 12px; }
.category-bar-name { font-weight: 700; font-size: 0.88rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.category-bar-track { height: 12px; border-radius: 99px; background: var(--stone-100); overflow: hidden; }
.category-bar-fill { height: 100%; border-radius: 99px; animation: grow 0.8s var(--ease) both; transform-origin: left; }
@keyframes grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.category-bar-value { font-weight: 800; font-size: 0.9rem; }

.status-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 10px; }
.status-item { display: flex; align-items: center; gap: 10px; padding: 12px 14px; border-radius: var(--radius-md); background: var(--bg-soft); border: 1px solid var(--line); }
.status-dot { width: 10px; height: 10px; flex: none; border-radius: 50%; }
.status-name { flex: 1; font-weight: 700; font-size: 0.88rem; text-transform: capitalize; }
.status-count { padding: 2px 9px; border-radius: var(--radius-pill); background: #fff; font-weight: 800; font-size: 0.8rem; }
.status-rev { font-weight: 800; font-size: 0.85rem; color: var(--brand-700); }

/* Tables */
.data-table-wrapper { overflow-x: auto; }
.data-table { width: 100%; min-width: 560px; border-collapse: collapse; font-size: 0.9rem; }
.data-table th { padding: 10px 12px; text-align: left; font-size: 0.72rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); border-bottom: 1px solid var(--line); }
.data-table td { padding: 12px; border-bottom: 1px solid var(--line); }
.data-table tbody tr { transition: background 0.15s ease; }
.data-table tbody tr:hover { background: var(--bg-soft); }
.data-table tbody tr:nth-child(-n+3) .data-table__rank { color: #fff; background: linear-gradient(135deg, #fbbf24, #f59e0b); }
.data-table__rank { display: inline-grid; place-items: center; width: 28px; height: 28px; margin: 6px 0; border-radius: 9px; background: var(--stone-100); font-weight: 800; font-size: 0.8rem; }
.data-table__name { display: flex; align-items: center; gap: 10px; font-weight: 700; }
.data-table__amount { font-weight: 800; text-align: right; }
.avatar-circle { display: inline-grid; place-items: center; width: 36px; height: 36px; flex: none; border-radius: 12px; background: linear-gradient(135deg, var(--brand-400), var(--brand-700)); color: #fff; font-weight: 800; }
.avatar-circle--sm { width: 30px; height: 30px; border-radius: 10px; font-size: 0.8rem; }

@media (max-width: 900px) {
  .stats-row, .stats-row--4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 560px) {
  .stats-row, .stats-row--4 { grid-template-columns: 1fr; }
  .category-bar-row { grid-template-columns: 90px 1fr auto; }
  .bar-chart { height: 180px; }
}
</style>
