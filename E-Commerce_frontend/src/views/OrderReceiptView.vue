<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '@/api/axios';
import logoUrl from '@/assets/logo.png';

const route = useRoute();
const router = useRouter();
const order = ref(null);
const loading = ref(true);

onMounted(async () => {
  try {
    const { data } = await api.get(`/orders/${route.params.id}`);
    order.value = data.data;
  } catch {
    router.push({ name: 'orders' });
  } finally {
    loading.value = false;
  }
});

function printReceipt() {
  window.print();
}
</script>

<template>
  <div class="r-screen" v-if="loading">
    <p class="r-loading">Loading receipt...</p>
  </div>

  <div class="r-screen" v-else-if="order">
    <div class="r-actions no-print">
      <button class="icon-btn icon-btn--lg" type="button" aria-label="Back to orders" data-tip="Back to orders" @click="router.push({ name: 'orders' })"><AppIcon name="arrow-left" :size="20" /></button>
      <button class="icon-btn icon-btn--lg icon-btn--brand" type="button" aria-label="Print receipt" data-tip="Print" @click="printReceipt"><AppIcon name="print" :size="20" /></button>
    </div>

    <div class="r-wrap">
      <div class="r-header">
        <div class="r-shop">
          <img :src="logoUrl" alt="E-Commerce" class="r-logo">
          <div>
            <h2>E-Commerce</h2>
            <small>Your trusted online marketplace</small>
          </div>
        </div>
        <div class="r-badge">
          <div style="font-size:.65rem;opacity:.8;">Receipt</div>
          <div>#{{ order.id }}</div>
        </div>
      </div>

      <div class="r-body">
        <div class="r-section">
          <div class="r-grid">
            <div>
              <div class="r-label">Customer</div>
              <div class="r-value">{{ order.user_name || '—' }}</div>
              <div class="r-muted">{{ order.user_email || '' }}</div>
            </div>
            <div>
              <div class="r-label">Order Date</div>
              <div class="r-value">{{ new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) }}</div>
              <div class="r-muted">{{ new Date(order.created_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) }}</div>
            </div>
            <div>
              <div class="r-label">Phone</div>
              <div class="r-value">{{ order.phone || '—' }}</div>
            </div>
            <div>
              <div class="r-label">Status</div>
              <div class="r-value" style="text-transform:capitalize;">{{ order.status }}</div>
            </div>
          </div>
        </div>

        <div class="r-section" v-if="order.shipping_address">
          <h6>Shipping Address</h6>
          <p class="r-address-text">{{ order.shipping_address }}</p>
        </div>

        <div class="r-section">
          <h6>Order Items ({{ order.items?.length || 0 }})</h6>
          <table class="r-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Qty</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in order.items" :key="item.id">
                <td>
                  <div class="r-product-cell">
                    <img v-if="item.product?.image" :src="item.product.image" alt="" class="r-thumb">
                    <div v-else class="r-thumb--placeholder">{{ (item.product?.name || '?')[0] }}</div>
                    <span class="fw-semibold">{{ item.product?.name || 'Product' }}</span>
                  </div>
                </td>
                <td>${{ Number(item.price).toFixed(2) }}</td>
                <td>{{ item.quantity }}</td>
                <td>${{ Number(item.price * item.quantity).toFixed(2) }}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td colspan="3" style="text-align:right;font-weight:600;">Subtotal ({{ order.items.reduce((s, i) => s + i.quantity, 0) }} items)</td>
                <td>${{ Number(order.items.reduce((s, i) => s + i.price * i.quantity, 0)).toFixed(2) }}</td>
              </tr>
              <tr class="r-total-row">
                <td colspan="3" style="text-align:right;">Total</td>
                <td>${{ Number(order.total_amount).toFixed(2) }}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div class="r-section" style="border-top:1px solid #f1f5f9;padding-top:20px;">
          <div class="r-contact">
            <div>
              <p class="r-contact-label">Contact</p>
              <p class="r-contact-text">pilipyom985@gmail.com</p>
              <p class="r-contact-text">+(855) 66 509 793</p>
            </div>
            <div style="text-align:right;">
              <p class="r-contact-label">Address</p>
              <p class="r-contact-text" style="max-width:240px;line-height:1.5;">Phum Tropeang Chhuk (Borey Sorla), Sangtak, Street 371, Phnom Penh</p>
            </div>
          </div>
        </div>

        <div style="text-align:center;padding-top:16px;border-top:1px solid #f1f5f9;margin-top:20px;">
          <p class="r-thanks">💚 Thank you for your purchase!</p>
        </div>
      </div>
    </div>
  </div>
</template>


<style scoped>
.r-screen {
  min-height: 100vh;
  padding: 32px 16px 56px;
  background:
    radial-gradient(700px 360px at 90% 0%, rgba(16, 185, 129, 0.16), transparent 60%),
    radial-gradient(600px 300px at 0% 100%, rgba(245, 158, 11, 0.12), transparent 60%),
    var(--cream);
}
.r-loading { margin-top: 30vh; text-align: center; color: var(--muted); font-weight: 600; }

.r-actions { display: flex; justify-content: center; gap: 10px; margin-bottom: 22px; flex-wrap: wrap; }
.r-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 11px 22px;
  border-radius: var(--radius-pill);
  font-weight: 800;
  font-size: 0.9rem;
  cursor: pointer;
  transition: transform 0.2s var(--ease), box-shadow 0.2s ease;
}
.r-btn:hover { transform: translateY(-2px); }
.r-btn--print { border: 0; background: linear-gradient(135deg, var(--brand-500), var(--brand-700)); color: #fff; box-shadow: var(--shadow-brand); }
.r-btn--back { border: 1.5px solid var(--line-strong); background: #fff; color: var(--ink); }

.r-wrap {
  position: relative;
  width: min(760px, 100%);
  margin: 0 auto;
  overflow: hidden;
  border-radius: 28px;
  background: #fff;
  border: 1px solid var(--line);
  box-shadow: 0 40px 90px -40px rgba(11, 42, 31, 0.45);
  animation: fadeUp 0.5s var(--ease) both;
}
.r-header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 28px 32px 36px;
  color: #fff;
  background:
    radial-gradient(400px 200px at 100% 0%, rgba(245, 158, 11, 0.35), transparent 60%),
    linear-gradient(135deg, var(--brand-900), var(--brand-700));
}
/* torn-paper edge */
.r-header::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 14px;
  background: radial-gradient(circle at 10px 14px, #fff 9px, transparent 9.5px) 0 0 / 20px 14px repeat-x;
}
.r-shop { display: flex; align-items: center; gap: 14px; }
.r-shop h2 { margin: 0; color: #fff; font-size: 1.35rem; }
.r-shop small { color: rgba(255, 255, 255, 0.75); }
.r-logo { width: 54px; height: 54px; border-radius: 16px; background: #fff; object-fit: cover; }
.r-badge { padding: 10px 16px; border-radius: 16px; background: rgba(255, 255, 255, 0.14); border: 1px solid rgba(255, 255, 255, 0.22); text-align: right; font-weight: 800; font-size: 1.2rem; text-transform: uppercase; letter-spacing: 0.06em; }

.r-body { padding: 26px 32px 30px; }
.r-section { margin-bottom: 22px; }
.r-section h6 { margin: 0 0 10px; font-size: 0.75rem; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: var(--brand-600); }
.r-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.r-grid > div { padding: 14px; border-radius: 16px; background: var(--bg-soft); border: 1px solid var(--line); }
.r-label { font-size: 0.7rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); }
.r-value { margin-top: 4px; font-weight: 750; color: var(--ink); overflow-wrap: anywhere; }
.r-muted { color: var(--muted); font-size: 0.8rem; overflow-wrap: anywhere; }
.r-address-text { margin: 0; padding: 14px 16px; border-radius: 16px; background: var(--bg-soft); border: 1px dashed var(--brand-200); line-height: 1.6; }

.r-table { width: 100%; border-collapse: collapse; font-size: 0.92rem; }
.r-table th { padding: 10px 12px; text-align: left; font-size: 0.72rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); border-bottom: 1px solid var(--line); }
.r-table td { padding: 12px; border-bottom: 1px dashed var(--line); }
.r-table th:not(:first-child), .r-table td:not(:first-child) { text-align: right; }
.r-product-cell { display: flex; align-items: center; gap: 12px; }
.r-thumb, .r-thumb--placeholder { width: 44px; height: 44px; flex: none; border-radius: 12px; object-fit: cover; }
.r-thumb--placeholder { display: grid; place-items: center; background: var(--brand-50); color: var(--brand-700); font-weight: 800; }
.fw-semibold { font-weight: 650; }
.r-table tfoot td { border-bottom: 0; color: var(--muted); }
.r-total-row td { padding-top: 16px; border-top: 2px solid var(--ink); font-size: 1.25rem; font-weight: 800; color: var(--ink) !important; }

.r-contact { display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.r-contact-label { margin: 0 0 4px; font-size: 0.7rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); }
.r-contact-text { margin: 0; font-size: 0.85rem; color: var(--ink-2); }
.r-thanks { margin: 0; font-weight: 700; color: var(--brand-700); }

@media (max-width: 640px) {
  .r-header, .r-body { padding-left: 20px; padding-right: 20px; }
  .r-grid { grid-template-columns: 1fr 1fr; }
  .r-table th:nth-child(2), .r-table td:nth-child(2) { display: none; }
}

@media print {
  .no-print { display: none !important; }
  .r-screen { padding: 0; background: #fff; }
  .r-wrap { box-shadow: none; border: 0; border-radius: 0; width: 100%; }
  .r-header { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
</style>
