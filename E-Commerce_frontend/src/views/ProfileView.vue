<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { RouterLink } from 'vue-router';
import api from '@/api/axios';
import { useAuth } from '@/stores/auth';
import { useLocale } from '@/composables/useLocale';

const auth = useAuth();
const loading = ref(false);
const saving = ref(false);
const message = ref('');
const errorMessage = ref('');
const activeTab = ref('profile');

const form = reactive({
  name: '',
  phone: '',
  address: '',
});

const passwordForm = reactive({
  current_password: '',
  new_password: '',
  new_password_confirmation: '',
});
const passwordSaving = ref(false);
const passwordMessage = ref('');
const passwordError = ref('');

const summary = ref({
  orders: 0,
  wishlist: 0,
  cart: 0,
  reviews: 0,
});

const recentOrders = ref([]);

const email = computed(() => auth.user?.email ?? '');
const avatarUrl = computed(() => auth.user?.image_url ?? null);
const imageFile = ref(null);
const imageInput = ref(null);
const avatarPreview = ref(null);

const initials = computed(() => {
  if (!auth.user?.name) return '?';
  return auth.user.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
});

const joinedDate = computed(() => {
  if (!auth.user?.created_at) return '';
  return new Date(auth.user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
});

const { t } = useLocale();

const statusColors = {
  pending: ['#fef3c7', '#92400e'],
  processing: ['#dbeafe', '#1e40af'],
  shipped: ['#e0e7ff', '#3730a3'],
  delivered: ['#d1fae5', '#065f46'],
  cancelled: ['#fee2e2', '#991b1b'],
};
function statusStyle(status) {
  const [bg, color] = statusColors[status] ?? ['#f3f4f6', '#4b5563'];
  return { background: bg, color };
}

// How complete the profile is (name, phone, address, photo) — nudges users to fill it in.
const completeness = computed(() => {
  const checks = [auth.user?.name, auth.user?.phone, auth.user?.address, auth.user?.image_url];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
});

async function loadProfile() {
  loading.value = true;
  try {
    const { data } = await api.get('/profile');
    form.name = data.user.name;
    form.phone = data.user.phone ?? '';
    form.address = data.user.address ?? '';
    summary.value = data.summary;
    auth.user = data.user;
  } finally {
    loading.value = false;
  }
}

async function loadRecentOrders() {
  try {
    const { data } = await api.get('/orders?per_page=3');
    recentOrders.value = data.data ?? [];
  } catch {
    // silently fail
  }
}

function handleImageChange(event) {
  const file = event.target.files?.[0] ?? null;
  if (file) {
    imageFile.value = file;
    avatarPreview.value = URL.createObjectURL(file);
  }
}

function openImagePicker() {
  imageInput.value?.click();
}

function removeImage() {
  imageFile.value = null;
  avatarPreview.value = null;
  if (imageInput.value) {
    imageInput.value.value = '';
  }
}

async function handleSubmit() {
  saving.value = true;
  message.value = '';
  errorMessage.value = '';

  try {
    const formData = new FormData();
    formData.append('name', form.name);
    formData.append('phone', form.phone ?? '');
    formData.append('address', form.address ?? '');
    if (imageFile.value) {
      formData.append('image', imageFile.value);
    }
    formData.append('_method', 'PATCH');

    const { data } = await api.post('/profile', formData);
    auth.user = data.user;
    imageFile.value = null;
    avatarPreview.value = null;
    message.value = data.message;
  } catch (error) {
    errorMessage.value = error.response?.data?.message ?? 'Unable to update profile.';
  } finally {
    saving.value = false;
  }
}

async function handlePasswordChange() {
  passwordSaving.value = true;
  passwordMessage.value = '';
  passwordError.value = '';

  try {
    const { data } = await api.post('/profile/password', passwordForm);
    passwordMessage.value = data.message;
    passwordForm.current_password = '';
    passwordForm.new_password = '';
    passwordForm.new_password_confirmation = '';
  } catch (error) {
    passwordError.value = error.response?.data?.message ?? 'Unable to change password.';
  } finally {
    passwordSaving.value = false;
  }
}

onMounted(async () => {
  await loadProfile();
  await loadRecentOrders();
});
</script>

<template>
  <div class="page prof">
    <!-- Header -->
    <section class="head">
      <div class="head__cover" />
      <div class="head__row">
        <button class="avatar" type="button" title="Change photo" @click="openImagePicker">
          <img v-if="avatarPreview || avatarUrl" :src="avatarPreview || avatarUrl" :alt="auth.user?.name">
          <span v-else>{{ initials }}</span>
          <i><AppIcon name="camera" :size="22" /></i>
        </button>
        <input ref="imageInput" class="hidden-file-input" type="file" accept="image/*" @change="handleImageChange">

        <div class="head__info">
          <h1>{{ auth.user?.name ?? 'User' }}</h1>
          <p>{{ email }}<template v-if="joinedDate"> · Member since {{ joinedDate }}</template></p>
          <span class="tag" :class="auth.user?.role === 'admin' ? 'tag--dark' : ''">{{ auth.user?.role ?? 'customer' }}</span>
        </div>

        <div class="head__actions">
          <RouterLink class="icon-btn" to="/orders" :aria-label="t('orders.title')" :data-tip="t('orders.title')"><AppIcon name="package" /></RouterLink>
          <RouterLink class="icon-btn" to="/wishlist" :aria-label="t('wishlist.title')" :data-tip="t('wishlist.title')"><AppIcon name="heart" /></RouterLink>
          <button class="icon-btn icon-btn--brand" type="button" :aria-label="t('profile.update')" :data-tip="t('profile.update')" @click="activeTab = 'edit'"><AppIcon name="edit" /></button>
        </div>
      </div>

      <div v-if="avatarPreview" class="photo-note">
        <span>📸 New photo selected — save your profile to keep it.</span>
        <div>
          <button class="icon-btn icon-btn--danger" type="button" aria-label="Discard photo" data-tip="Discard" @click="removeImage"><AppIcon name="x" /></button>
          <button class="icon-btn icon-btn--brand" type="button" :disabled="saving" aria-label="Save photo" data-tip="Save" @click="handleSubmit"><AppIcon :name="saving ? 'refresh' : 'check'" /></button>
        </div>
      </div>

      <div class="tiles">
        <RouterLink to="/orders" class="tile"><span>📦</span><strong>{{ summary.orders }}</strong><small>{{ t('orders.title') }}</small></RouterLink>
        <RouterLink to="/wishlist" class="tile"><span>❤️</span><strong>{{ summary.wishlist }}</strong><small>{{ t('wishlist.title') }}</small></RouterLink>
        <RouterLink to="/cart" class="tile"><span>🛒</span><strong>{{ summary.cart }}</strong><small>{{ t('cart.title') }}</small></RouterLink>
        <div class="tile"><span>⭐</span><strong>{{ summary.reviews }}</strong><small>{{ t('product.reviews') }}</small></div>
      </div>
    </section>

    <!-- Tabs -->
    <nav class="tabs" role="tablist">
      <button :class="{ 'is-on': activeTab === 'profile' }" role="tab" @click="activeTab = 'profile'"><AppIcon name="user" :size="16" /><span>Overview</span></button>
      <button :class="{ 'is-on': activeTab === 'edit' }" role="tab" @click="activeTab = 'edit'"><AppIcon name="edit" :size="16" /><span>{{ t('profile.update') }}</span></button>
      <button :class="{ 'is-on': activeTab === 'security' }" role="tab" @click="activeTab = 'security'"><AppIcon name="lock" :size="16" /><span>Security</span></button>
    </nav>

    <!-- Overview -->
    <section v-if="activeTab === 'profile'" class="grid">
      <aside class="stack">
        <div class="card">
          <h3>Contact details</h3>
          <ul class="info">
            <li><span><AppIcon name="mail" :size="17" /></span><div><small>Email</small><strong>{{ auth.user?.email }}</strong></div></li>
            <li><span><AppIcon name="phone" :size="17" /></span><div><small>Phone</small><strong>{{ auth.user?.phone || 'Not added yet' }}</strong></div></li>
            <li><span><AppIcon name="home" :size="17" /></span><div><small>Address</small><strong>{{ auth.user?.address || 'Not added yet' }}</strong></div></li>
          </ul>
        </div>
        <div class="card">
          <div class="complete__head">
            <h3>Profile strength</h3>
            <strong>{{ completeness }}%</strong>
          </div>
          <div class="complete__bar"><i :style="{ width: completeness + '%' }" /></div>
          <p class="muted">{{ completeness === 100 ? 'All set — checkout will be quick! 🎉' : 'Add your phone, address and a photo for faster checkout.' }}</p>
          <button v-if="completeness < 100" class="icon-btn icon-btn--label icon-btn--sm" type="button" @click="activeTab = 'edit'"><AppIcon name="sparkles" :size="15" /> Complete profile</button>
        </div>
      </aside>

      <div class="card">
        <div class="card__head">
          <h3>Recent orders</h3>
          <RouterLink to="/orders" class="icon-btn icon-btn--sm" aria-label="View all orders" data-tip="View all"><AppIcon name="arrow-right" :size="15" /></RouterLink>
        </div>
        <div v-if="loading" class="stack">
          <div v-for="n in 3" :key="n" class="skeleton" style="height: 74px;" />
        </div>
        <ul v-else-if="recentOrders.length" class="orders">
          <li v-for="order in recentOrders" :key="order.id">
            <span class="orders__icon"><AppIcon name="package" /></span>
            <div class="orders__info">
              <strong>Order #{{ order.id }}</strong>
              <small>{{ new Date(order.created_at).toLocaleDateString() }} · {{ order.items?.slice(0, 2).map(i => i.product?.name ?? 'Product').join(', ') }}<template v-if="order.items?.length > 2"> +{{ order.items.length - 2 }}</template></small>
            </div>
            <span class="status" :style="statusStyle(order.status)">{{ order.status }}</span>
            <strong class="orders__amt">${{ Number(order.total_amount).toFixed(2) }}</strong>
            <RouterLink class="icon-btn icon-btn--sm" :to="{ name: 'order-receipt', params: { id: order.id } }" aria-label="Receipt" data-tip="Receipt"><AppIcon name="receipt" :size="15" /></RouterLink>
          </li>
        </ul>
        <div v-else class="empty-state">
          <span class="empty-state__icon">🛍️</span>
          <p>{{ t('orders.empty_hint') }}</p>
          <RouterLink to="/products" class="button"><AppIcon name="bag" /> {{ t('home.shop_now') }}</RouterLink>
        </div>
      </div>
    </section>

    <!-- Edit profile -->
    <section v-if="activeTab === 'edit'" class="card form-card">
      <div class="card__head">
        <div>
          <h3>Profile information</h3>
          <p class="muted">Update your personal details and photo.</p>
        </div>
      </div>
      <form class="form" @submit.prevent="handleSubmit">
        <div class="form__photo">
          <button class="avatar avatar--md" type="button" @click="openImagePicker">
            <img v-if="avatarPreview || avatarUrl" :src="avatarPreview || avatarUrl" alt="">
            <span v-else>{{ initials }}</span>
            <i><AppIcon name="camera" :size="18" /></i>
          </button>
          <div>
            <strong>Profile photo</strong>
            <small>JPG or PNG. Click the picture to change it.</small>
          </div>
        </div>
        <div class="form__grid">
          <div class="field">
            <label for="p-name">Full name</label>
            <input id="p-name" v-model="form.name" class="input" type="text" required placeholder="Your full name">
          </div>
          <div class="field">
            <label for="p-phone">Phone number</label>
            <input id="p-phone" v-model="form.phone" class="input" type="tel" placeholder="e.g. 012 345 678">
          </div>
          <div class="field field--full">
            <label for="p-address">Shipping address</label>
            <textarea id="p-address" v-model="form.address" class="textarea" rows="3" placeholder="House no., street, district, city" />
          </div>
        </div>
        <p v-if="message" class="form-success">✅ {{ message }}</p>
        <p v-if="errorMessage" class="form-error">⚠️ {{ errorMessage }}</p>
        <div class="form__actions">
          <button class="icon-btn icon-btn--lg" type="button" :aria-label="t('general.cancel')" :data-tip="t('general.cancel')" @click="activeTab = 'profile'"><AppIcon name="x" /></button>
          <button class="button" type="submit" :disabled="saving"><AppIcon name="save" /> {{ saving ? t('general.loading') : t('general.save') }}</button>
        </div>
      </form>
    </section>

    <!-- Security -->
    <section v-if="activeTab === 'security'" class="card form-card">
      <div class="card__head">
        <div>
          <h3>Change password</h3>
          <p class="muted">Use at least 8 characters with a mix of letters and numbers.</p>
        </div>
      </div>
      <form class="form" @submit.prevent="handlePasswordChange">
        <div class="field">
          <label for="pw-cur">Current password</label>
          <input id="pw-cur" v-model="passwordForm.current_password" class="input" type="password" autocomplete="current-password" placeholder="Enter current password">
        </div>
        <div class="form__grid">
          <div class="field">
            <label for="pw-new">New password</label>
            <input id="pw-new" v-model="passwordForm.new_password" class="input" type="password" autocomplete="new-password" placeholder="Min 8 characters">
          </div>
          <div class="field">
            <label for="pw-conf">Confirm new password</label>
            <input id="pw-conf" v-model="passwordForm.new_password_confirmation" class="input" type="password" autocomplete="new-password" placeholder="Re-enter new password">
          </div>
        </div>
        <p v-if="passwordMessage" class="form-success">✅ {{ passwordMessage }}</p>
        <p v-if="passwordError" class="form-error">⚠️ {{ passwordError }}</p>
        <div class="form__actions">
          <button class="button" type="submit" :disabled="passwordSaving"><AppIcon name="lock" /> {{ passwordSaving ? t('general.loading') : 'Update password' }}</button>
        </div>
      </form>
    </section>
  </div>
</template>

<style scoped>
.prof { gap: 22px; }

.head { overflow: hidden; border-radius: var(--radius-xl); background: #fff; border: 1px solid var(--line); box-shadow: var(--shadow-sm); }
.head__cover {
  height: 150px;
  background:
    radial-gradient(500px 200px at 90% 0%, rgba(245, 158, 11, 0.4), transparent 60%),
    radial-gradient(400px 200px at 0% 100%, rgba(110, 231, 183, 0.4), transparent 60%),
    linear-gradient(135deg, var(--brand-900), var(--brand-600));
}
.head__row { display: flex; align-items: flex-end; gap: 20px; padding: 0 28px; margin-top: -54px; flex-wrap: wrap; }
.avatar {
  position: relative;
  display: grid;
  place-items: center;
  width: 120px;
  height: 120px;
  flex: none;
  padding: 0;
  border-radius: 36px;
  border: 5px solid #fff;
  background: linear-gradient(135deg, var(--brand-400), var(--brand-700));
  color: #fff;
  font-size: 2.2rem;
  font-weight: 800;
  cursor: pointer;
  overflow: hidden;
  box-shadow: var(--shadow-md);
}
.avatar img { width: 100%; height: 100%; object-fit: cover; }
.avatar i { position: absolute; inset: 0; display: grid; place-items: center; background: rgba(11, 42, 31, 0.5); font-style: normal; font-size: 1.6rem; opacity: 0; transition: opacity 0.2s ease; }
.avatar:hover i { opacity: 1; }
.avatar--md { width: 84px; height: 84px; border-radius: 26px; font-size: 1.6rem; border-width: 3px; }
.head__info { flex: 1; min-width: 220px; padding-bottom: 6px; }
.head__info h1 { margin: 0; font-size: clamp(1.5rem, 3vw, 2rem); }
.head__info p { margin: 4px 0 8px; color: var(--muted); }
.head__info .tag { text-transform: capitalize; }
.head__actions { display: flex; gap: 8px; padding-bottom: 10px; flex-wrap: wrap; }
.photo-note { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin: 16px 28px 0; padding: 12px 16px; border-radius: var(--radius-md); background: var(--sun-soft); color: #92400e; font-weight: 600; }
.photo-note div { display: flex; gap: 8px; }
.head__actions { align-items: center; }

.tiles { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; padding: 22px 28px 26px; }
.tile { display: grid; gap: 2px; padding: 14px 16px; border-radius: var(--radius-lg); background: var(--bg-soft); border: 1px solid var(--line); transition: transform 0.25s var(--ease), border-color 0.2s ease; }
a.tile:hover { transform: translateY(-3px); border-color: var(--brand-300); }
.tile span { font-size: 1.3rem; }
.tile strong { font-size: 1.6rem; font-weight: 800; letter-spacing: -0.03em; }
.tile small { color: var(--muted); font-weight: 650; }

.tabs { display: flex; gap: 6px; padding: 6px; border-radius: var(--radius-pill); background: #fff; border: 1px solid var(--line); width: fit-content; max-width: 100%; overflow-x: auto; }
.tabs button { display: inline-flex; align-items: center; gap: 8px; padding: 10px 18px; border: 0; border-radius: var(--radius-pill); background: none; color: var(--muted); font-weight: 700; cursor: pointer; white-space: nowrap; }
.tabs button:hover { background: var(--stone-100); color: var(--ink); }
.tabs button.is-on { background: var(--ink); color: #fff; }

.grid { display: grid; grid-template-columns: 340px minmax(0, 1fr); gap: 20px; align-items: start; }
.card h3 { margin: 0; font-size: 1.1rem; }
.card__head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 16px; }
.card__head p { margin: 4px 0 0; }
.link { color: var(--brand-700); font-weight: 700; font-size: 0.9rem; }

.info { display: grid; gap: 12px; margin: 14px 0 0; padding: 0; list-style: none; }
.info li { display: flex; gap: 12px; }
.info li > span { display: grid; place-items: center; width: 38px; height: 38px; flex: none; border-radius: 12px; background: var(--brand-50); color: var(--brand-700); }
.info small { display: block; color: var(--muted); font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; }
.info strong { font-weight: 650; overflow-wrap: anywhere; }

.complete__head { display: flex; justify-content: space-between; align-items: center; }
.complete__head strong { color: var(--brand-700); font-size: 1.2rem; }
.complete__bar { height: 9px; margin: 12px 0; border-radius: 99px; background: var(--stone-100); overflow: hidden; }
.complete__bar i { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, var(--brand-400), var(--brand-600)); transition: width 0.6s var(--ease); }
.card p.muted { margin: 0 0 12px; font-size: 0.88rem; }

.orders { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
.orders li { display: grid; grid-template-columns: 46px 1fr auto auto auto; align-items: center; gap: 12px; padding: 12px; border-radius: var(--radius-lg); background: var(--bg-soft); border: 1px solid var(--line); }
.orders__icon { display: grid; place-items: center; width: 46px; height: 46px; border-radius: 14px; background: #fff; color: var(--brand-700); }
.orders__info { display: grid; min-width: 0; }
.orders__info small { color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.status { padding: 4px 12px; border-radius: var(--radius-pill); font-size: 0.75rem; font-weight: 800; text-transform: capitalize; }
.orders__amt { font-size: 1rem; }

.form-card { max-width: 820px; }
.form { display: grid; gap: 16px; }
.form__photo { display: flex; align-items: center; gap: 16px; padding: 14px; border-radius: var(--radius-lg); background: var(--bg-soft); }
.form__photo div { display: grid; }
.form__photo small { color: var(--muted); }
.form__grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.field--full { grid-column: 1 / -1; }
.form__actions { display: flex; justify-content: flex-end; align-items: center; gap: 10px; }

@media (max-width: 960px) {
  .grid { grid-template-columns: 1fr; }
  .tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 600px) {
  .head__row { padding: 0 18px; gap: 14px; margin-top: -44px; }
  .avatar { width: 92px; height: 92px; border-radius: 28px; font-size: 1.7rem; }
  .head__actions { width: 100%; padding-bottom: 0; }
  .photo-note { margin: 14px 18px 0; }
  .head__cover { height: 120px; }
  .tiles { padding: 18px; }
  .form__grid { grid-template-columns: 1fr; }
  .orders li { grid-template-columns: 40px 1fr auto; }
  .orders .status, .orders .icon-btn { display: none; }
  .tabs { width: 100%; }
  .tabs button { flex: 1; justify-content: center; padding: 10px; }
  .tabs button span { display: none; }
  .tabs button.is-on span { display: inline; }
}
</style>
