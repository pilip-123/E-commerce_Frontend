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
      <button class="r-btn r-btn--print" @click="printReceipt">Print Receipt</button>
      <button class="r-btn r-btn--back" @click="router.push({ name: 'orders' })">Back</button>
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
          <p style="font-size:.7rem;color:#94a3b8;">Thank you for your purchase!</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: 'Inter', system-ui, -apple-system, sans-serif; background: #f1f5f9; color: #1e293b; }
</style>

<style scoped>
.r-screen {
  max-width: 720px;
  margin: 0 auto;
  padding: 24px 16px;
}

.r-loading {
  text-align: center;
  padding: 60px 0;
  color: #94a3b8;
  font-size: .9rem;
}

.r-actions {
  text-align: center;
  margin-bottom: 20px;
  display: flex;
  gap: 10px;
  justify-content: center;
}

.r-btn {
  padding: 10px 32px;
  border: 0;
  border-radius: 8px;
  font-size: .85rem;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  display: inline-block;
}

.r-btn--print {
  background: #059669;
  color: #fff;
}

.r-btn--print:hover { background: #047857; }

.r-btn--back {
  background: #f1f5f9;
  color: #475569;
}

.r-btn--back:hover { background: #e2e8f0; }

.r-wrap {
  max-width: 720px;
  margin: 0 auto;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 24px rgba(0,0,0,.08);
  overflow: hidden;
}

.r-header {
  background: linear-gradient(135deg, #059669, #047857);
  padding: 32px 36px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.r-shop {
  display: flex;
  align-items: center;
  gap: 14px;
}

.r-logo {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(255,255,255,.3);
  flex-shrink: 0;
}

.r-shop h2 {
  color: #fff;
  font-size: 1.3rem;
  font-weight: 800;
  margin: 0;
}

.r-shop small {
  color: rgba(255,255,255,.7);
  font-size: .8rem;
  display: block;
}

.r-badge {
  background: rgba(255,255,255,.2);
  color: #fff;
  padding: 6px 16px;
  border-radius: 20px;
  font-size: .8rem;
  font-weight: 700;
  text-align: center;
}

.r-body {
  padding: 32px 36px;
}

.r-section {
  margin-bottom: 28px;
}

.r-section:last-child { margin-bottom: 0; }

.r-section h6 {
  font-size: .7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: .08em;
  color: #94a3b8;
  margin-bottom: 10px;
}

.r-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.r-label {
  font-size: .75rem;
  color: #94a3b8;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: .04em;
}

.r-value {
  font-size: .9rem;
  font-weight: 600;
  color: #1e293b;
}

.r-muted {
  font-size: .8rem;
  color: #64748b;
}

.r-address-text {
  font-size: .88rem;
  color: #475569;
  line-height: 1.6;
  margin: 0;
}

.r-table {
  width: 100%;
  border-collapse: collapse;
}

.r-table thead th {
  text-align: left;
  font-size: .7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: .06em;
  color: #94a3b8;
  padding: 10px 0;
  border-bottom: 2px solid #f1f5f9;
}

.r-table thead th:last-child { text-align: right; }
.r-table thead th:nth-child(3) { text-align: center; }

.r-table tbody td {
  padding: 12px 0;
  border-bottom: 1px solid #f1f5f9;
  font-size: .85rem;
}

.r-table tbody td:last-child { text-align: right; font-weight: 700; }
.r-table tbody td:nth-child(3) { text-align: center; }

.r-table tfoot td {
  padding: 10px 0;
  font-size: .85rem;
}

.r-table tfoot td:last-child { text-align: right; }

.r-total-row td {
  font-size: 1.05rem;
  font-weight: 800;
  color: #059669;
  padding-top: 14px;
  border-top: 2px solid #059669;
}

.r-product-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.r-thumb {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  object-fit: cover;
  flex-shrink: 0;
}

.r-thumb--placeholder {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: #f1f5f9;
  display: grid;
  place-items: center;
  font-size: .85rem;
  font-weight: 700;
  color: #64748b;
  flex-shrink: 0;
}

.r-contact {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.r-contact-label {
  font-size: .75rem;
  color: #94a3b8;
  margin-bottom: 4px;
}

.r-contact-text {
  font-size: .85rem;
  color: #475569;
}

.fw-semibold { font-weight: 600; }

@media print {
  .r-screen { padding: 0; }
  .r-wrap { box-shadow: none; border-radius: 0; max-width: 100%; }
  .no-print { display: none !important; }
}

@media (max-width: 600px) {
  .r-header { flex-direction: column; text-align: center; gap: 12px; }
  .r-badge { text-align: center; }
  .r-grid { grid-template-columns: 1fr; }
  .r-contact { flex-direction: column; gap: 12px; text-align: left !important; }
  .r-contact div { text-align: left !important; }
}
</style>
