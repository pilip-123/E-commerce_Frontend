<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import logoUrl from '@/assets/logo.png';
import { RouterLink, useRouter, useRoute } from 'vue-router';
import { logout, useAuth } from '@/stores/auth';
import { useCart, fetchCart } from '@/stores/cart';
import { useWishlist, fetchWishlist } from '@/stores/wishlist';
import { useLocale } from '@/composables/useLocale';
import ConfirmModal from './ConfirmModal.vue';
import NotificationBell from './NotificationBell.vue';

const auth = useAuth();
const cart = useCart();
const wishlist = useWishlist();
const router = useRouter();
const route = useRoute();
const { t, locale, setLocale } = useLocale();

const showLogoutModal = ref(false);
const mobileOpen = ref(false);
const showLang = ref(false);
const showUserMenu = ref(false);
const scrolled = ref(false);

const initials = computed(() => {
  if (!auth.user?.name) return '?';
  return auth.user.name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);
});

const isStaffUser = computed(() => ['admin', 'manager', 'staff'].includes(auth.user?.role));
const cartCount = computed(() => (cart.items || []).reduce((sum, item) => sum + (Number(item.quantity) || 1), 0));
const wishlistCount = computed(() => (wishlist.items || []).length);

const links = computed(() => [
  { to: '/', label: t('nav.home'), exact: true },
  { to: '/products', label: t('nav.products') },
  { to: '/categories', label: t('nav.categories') },
  { to: '/promotions', label: t('nav.promotions'), hot: true },
  ...(isStaffUser.value ? [{ to: '/reports', label: t('nav.reports') }] : []),
]);

function isActive(link) {
  return link.exact ? route.path === link.to : route.path.startsWith(link.to);
}

// Load the cart/wishlist once a user is signed in so the badges are right on every page.
async function loadCounts() {
  if (!auth.user) return;
  try { await Promise.all([fetchCart(), fetchWishlist()]); } catch { /* badges are optional */ }
}
watch(() => auth.user?.id, (id) => { if (id) loadCounts(); });

function onDocClick(e) {
  if (!e.target.closest('.lang-menu')) showLang.value = false;
  if (!e.target.closest('.user-menu')) showUserMenu.value = false;
}
function onScroll() { scrolled.value = window.scrollY > 8; }

onMounted(() => {
  document.addEventListener('click', onDocClick);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  loadCounts();
});
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick);
  window.removeEventListener('scroll', onScroll);
});

// Close menus whenever the route changes.
watch(() => route.fullPath, () => { mobileOpen.value = false; showUserMenu.value = false; });
watch(mobileOpen, (open) => { document.body.style.overflow = open ? 'hidden' : ''; });

function confirmLogout() {
  showLogoutModal.value = true;
  mobileOpen.value = false;
  showUserMenu.value = false;
}

async function handleLogout() {
  await logout();
  showLogoutModal.value = false;
  await router.push({ name: 'login' });
}
</script>

<template>
  <header class="topbar" :class="{ 'topbar--scrolled': scrolled }">
    <div class="topbar__inner">
      <RouterLink class="logo" to="/" aria-label="E-Commerce home">
        <img class="logo__img" :src="logoUrl" alt="">
        <span class="logo__text">
          <strong>E-Commerce</strong>
          <small>Fresh picks, every day</small>
        </span>
      </RouterLink>

      <nav class="links" aria-label="Main">
        <RouterLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="links__item"
          :class="{ 'is-active': isActive(link), 'links__item--hot': link.hot }"
        >
          {{ link.label }}
          <span v-if="link.hot" class="links__dot" aria-hidden="true" />
        </RouterLink>
      </nav>

      <div class="actions">
        <div class="lang-menu">
          <button class="pill-btn" type="button" :aria-label="t('nav.language')" data-tip-pos="bottom" :data-tip="t('nav.language')" @click="showLang = !showLang">
            <AppIcon name="globe" :size="16" />
            <span class="pill-btn__txt">{{ locale === 'en' ? 'EN' : 'KH' }}</span>
          </button>
          <Transition name="pop">
            <div v-if="showLang" class="menu menu--sm">
              <button :class="{ 'is-on': locale === 'en' }" @click="setLocale('en'); showLang = false">🇬🇧 English</button>
              <button :class="{ 'is-on': locale === 'km' }" @click="setLocale('km'); showLang = false">🇰🇭 ភាសាខ្មែរ</button>
            </div>
          </Transition>
        </div>

        <template v-if="auth.user">
          <RouterLink to="/wishlist" class="round-btn hide-sm" :aria-label="t('nav.wishlist')" data-tip-pos="bottom" :data-tip="t('nav.wishlist')">
            <AppIcon name="heart" :size="19" />
            <span v-if="wishlistCount" class="count count--coral">{{ wishlistCount }}</span>
          </RouterLink>
          <RouterLink to="/cart" class="round-btn" :aria-label="t('nav.cart')" data-tip-pos="bottom" :data-tip="t('nav.cart')">
            <AppIcon name="cart" :size="19" />
            <span v-if="cartCount" class="count">{{ cartCount > 99 ? '99+' : cartCount }}</span>
          </RouterLink>
          <NotificationBell />

          <div class="user-menu hide-sm">
            <button class="avatar" type="button" :aria-expanded="showUserMenu" @click="showUserMenu = !showUserMenu">
              <img v-if="auth.user.image_url" :src="auth.user.image_url" :alt="auth.user.name">
              <span v-else>{{ initials }}</span>
            </button>
            <Transition name="pop">
              <div v-if="showUserMenu" class="menu">
                <div class="menu__head">
                  <strong>{{ auth.user.name }}</strong>
                  <small>{{ auth.user.email }}</small>
                </div>
                <RouterLink to="/profile"><AppIcon name="user" :size="17" /> {{ t('nav.profile') }}</RouterLink>
                <RouterLink to="/orders"><AppIcon name="package" :size="17" /> {{ t('nav.orders') }}</RouterLink>
                <RouterLink to="/wishlist"><AppIcon name="heart" :size="17" /> {{ t('nav.wishlist') }}</RouterLink>
                <RouterLink v-if="isStaffUser" to="/reports"><AppIcon name="chart" :size="17" /> {{ t('nav.reports') }}</RouterLink>
                <button class="menu__danger" type="button" @click="confirmLogout"><AppIcon name="logout" :size="17" /> {{ t('nav.logout') }}</button>
              </div>
            </Transition>
          </div>
        </template>

        <template v-else>
          <RouterLink class="round-btn" to="/login" :aria-label="t('nav.login')" data-tip-pos="bottom" :data-tip="t('nav.login')">
            <AppIcon name="login" :size="19" />
          </RouterLink>
          <RouterLink class="join-btn hide-sm" to="/register" :aria-label="t('nav.register')">
            <AppIcon name="user-plus" :size="17" />
            <span>{{ t('nav.register') }}</span>
          </RouterLink>
        </template>

        <button class="burger" :class="{ 'is-open': mobileOpen }" type="button" aria-label="Menu" :aria-expanded="mobileOpen" @click="mobileOpen = !mobileOpen">
          <span /><span /><span />
        </button>
      </div>
    </div>
  </header>

  <!-- Mobile drawer -->
  <Transition name="fade">
    <div v-if="mobileOpen" class="drawer-backdrop" @click="mobileOpen = false" />
  </Transition>
  <aside class="drawer" :class="{ 'is-open': mobileOpen }" :aria-hidden="!mobileOpen">
    <div v-if="auth.user" class="drawer__user">
      <span class="avatar avatar--lg">
        <img v-if="auth.user.image_url" :src="auth.user.image_url" :alt="auth.user.name">
        <span v-else>{{ initials }}</span>
      </span>
      <div>
        <strong>{{ auth.user.name }}</strong>
        <small>{{ auth.user.email }}</small>
      </div>
    </div>

    <p class="drawer__label">Shop</p>
    <RouterLink v-for="link in links" :key="link.to" :to="link.to" class="drawer__link" :class="{ 'is-active': isActive(link) }">
      {{ link.label }} <span v-if="link.hot" class="tag tag--coral">HOT</span>
    </RouterLink>

    <template v-if="auth.user">
      <p class="drawer__label">Account</p>
      <RouterLink to="/cart" class="drawer__link"><span><AppIcon name="cart" /> {{ t('nav.cart') }}</span> <span v-if="cartCount" class="tag">{{ cartCount }}</span></RouterLink>
      <RouterLink to="/wishlist" class="drawer__link"><span><AppIcon name="heart" /> {{ t('nav.wishlist') }}</span> <span v-if="wishlistCount" class="tag tag--coral">{{ wishlistCount }}</span></RouterLink>
      <RouterLink to="/orders" class="drawer__link"><span><AppIcon name="package" /> {{ t('nav.orders') }}</span></RouterLink>
      <RouterLink to="/profile" class="drawer__link"><span><AppIcon name="user" /> {{ t('nav.profile') }}</span></RouterLink>
      <button class="drawer__link drawer__link--danger" type="button" @click="confirmLogout"><span><AppIcon name="logout" /> {{ t('nav.logout') }}</span></button>
    </template>
    <div v-else class="drawer__auth">
      <RouterLink class="button button--ghost button--block" to="/login"><AppIcon name="login" /> {{ t('nav.login') }}</RouterLink>
      <RouterLink class="button button--block" to="/register"><AppIcon name="user-plus" /> {{ t('nav.register') }}</RouterLink>
    </div>

    <p class="drawer__label">{{ t('nav.language') }}</p>
    <div class="drawer__langs">
      <button class="chip" :class="{ 'chip--active': locale === 'en' }" @click="setLocale('en')">🇬🇧 English</button>
      <button class="chip" :class="{ 'chip--active': locale === 'km' }" @click="setLocale('km')">🇰🇭 ខ្មែរ</button>
    </div>
  </aside>

  <ConfirmModal
    :show="showLogoutModal"
    title="Sign out"
    message="Are you sure you want to sign out?"
    confirm-text="Sign out"
    :danger="true"
    @confirm="handleLogout"
    @cancel="showLogoutModal = false"
  />
</template>

<style scoped>
.topbar {
  position: sticky;
  top: 0;
  z-index: 50;
  background: rgba(251, 250, 245, 0.78);
  backdrop-filter: saturate(160%) blur(16px);
  -webkit-backdrop-filter: saturate(160%) blur(16px);
  border-bottom: 1px solid transparent;
  transition: border-color 0.25s ease, box-shadow 0.25s ease, background 0.25s ease;
}
.topbar--scrolled {
  background: rgba(255, 255, 255, 0.88);
  border-color: var(--line);
  box-shadow: 0 10px 30px -22px rgba(11, 42, 31, 0.45);
}
.topbar__inner {
  display: flex;
  align-items: center;
  gap: 20px;
  width: min(var(--content-width), calc(100% - 40px));
  height: var(--header-h);
  margin: 0 auto;
}

/* Logo */
.logo { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.logo__img {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  object-fit: cover;
  background: #fff;
  box-shadow: 0 0 0 1px var(--line), 0 6px 14px -8px rgba(11, 42, 31, 0.4);
  transition: transform 0.3s var(--ease);
}
.logo:hover .logo__img { transform: rotate(-6deg) scale(1.05); }
.logo__text { display: grid; line-height: 1.15; }
.logo__text strong { font-size: 1rem; font-weight: 800; color: var(--ink); letter-spacing: -0.02em; }
.logo__text small { font-size: 0.72rem; color: var(--muted); font-weight: 500; }

/* Links */
.links {
  display: flex;
  align-items: center;
  gap: 2px;
  margin: 0 auto;
  padding: 5px;
  border-radius: var(--radius-pill);
  background: rgba(255, 255, 255, 0.7);
  border: 1px solid var(--line);
  box-shadow: var(--shadow-xs);
}
.links__item {
  position: relative;
  padding: 8px 16px;
  border-radius: var(--radius-pill);
  font-size: 0.88rem;
  font-weight: 650;
  color: var(--muted);
  white-space: nowrap;
  transition: color 0.2s ease, background 0.2s ease;
}
.links__item:hover { color: var(--ink); background: var(--stone-100); }
.links__item.is-active { color: #fff; background: var(--ink); box-shadow: 0 8px 18px -10px rgba(11, 42, 31, 0.7); }
.links__item--hot { color: #be123c; }
.links__dot {
  position: absolute;
  top: 6px;
  right: 8px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--coral);
  box-shadow: 0 0 0 0 rgba(242, 84, 91, 0.6);
  animation: ping 1.8s infinite;
}
@keyframes ping { 0% { box-shadow: 0 0 0 0 rgba(242, 84, 91, 0.55); } 80%, 100% { box-shadow: 0 0 0 7px rgba(242, 84, 91, 0); } }

/* Actions */
.actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
.pill-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding: 0 12px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--line);
  background: #fff;
  color: var(--ink-2);
  font-size: 0.78rem;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.2s ease;
}
.pill-btn:hover { border-color: var(--brand-400); color: var(--brand-700); }

.round-btn {
  position: relative;
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  border: 1px solid var(--line);
  background: #fff;
  color: var(--ink);
  transition: all 0.2s var(--ease);
}
.round-btn:hover { border-color: var(--brand-400); color: var(--brand-700); transform: translateY(-1px); box-shadow: var(--shadow-sm); }
.join-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 42px;
  padding: 0 16px 0 12px;
  border-radius: var(--radius-pill);
  background: linear-gradient(135deg, var(--brand-500), var(--brand-700));
  color: #fff;
  font-size: 0.85rem;
  font-weight: 800;
  box-shadow: var(--shadow-brand);
  transition: transform 0.2s var(--ease);
}
.join-btn:hover { transform: translateY(-2px); }
.drawer__link > span:first-child { display: inline-flex; align-items: center; gap: 12px; }
.round-btn.router-link-active { background: var(--brand-50); border-color: var(--brand-300); color: var(--brand-700); }
.count {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  display: grid;
  place-items: center;
  border-radius: var(--radius-pill);
  background: var(--brand-600);
  color: #fff;
  font-size: 0.66rem;
  font-weight: 800;
  border: 2px solid #fff;
  animation: bump 0.4s var(--ease);
}
.count--coral { background: var(--coral); }
@keyframes bump { 0% { transform: scale(0.4); } 70% { transform: scale(1.15); } 100% { transform: scale(1); } }

.avatar {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  padding: 0;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid #fff;
  background: linear-gradient(135deg, var(--brand-400), var(--brand-700));
  color: #fff;
  font-weight: 800;
  font-size: 0.9rem;
  cursor: pointer;
  box-shadow: 0 0 0 1px var(--line), var(--shadow-sm);
  transition: transform 0.2s var(--ease), box-shadow 0.2s ease;
}
.avatar:hover { transform: scale(1.05); box-shadow: 0 0 0 2px var(--brand-300), var(--shadow-sm); }
.avatar img { width: 100%; height: 100%; object-fit: cover; }
.avatar--lg { width: 52px; height: 52px; cursor: default; }

/* Dropdown menus */
.lang-menu, .user-menu { position: relative; }
.menu {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  min-width: 230px;
  padding: 8px;
  border-radius: var(--radius-lg);
  background: #fff;
  border: 1px solid var(--line);
  box-shadow: 0 24px 50px -20px rgba(11, 42, 31, 0.35);
  z-index: 60;
  display: grid;
  gap: 2px;
}
.menu--sm { min-width: 170px; }
.menu__head { display: grid; padding: 10px 12px 12px; margin-bottom: 4px; border-bottom: 1px solid var(--line); }
.menu__head strong { font-size: 0.92rem; }
.menu__head small { color: var(--muted); font-size: 0.78rem; overflow: hidden; text-overflow: ellipsis; }
.menu a, .menu button {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  border: 0;
  border-radius: 10px;
  background: none;
  color: var(--ink-2);
  font-size: 0.88rem;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
.menu a:hover, .menu button:hover { background: var(--stone-100); color: var(--ink); }
.menu .is-on { background: var(--brand-50); color: var(--brand-700); }
.menu .menu__danger { color: #dc2626; }
.menu .menu__danger:hover { background: #fef2f2; color: #b91c1c; }

.pop-enter-active, .pop-leave-active { transition: opacity 0.18s ease, transform 0.18s var(--ease); }
.pop-enter-from, .pop-leave-to { opacity: 0; transform: translateY(-6px) scale(0.98); }

/* Burger */
.burger {
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: 42px;
  height: 42px;
  padding: 0 11px;
  border-radius: 50%;
  border: 1px solid var(--line);
  background: #fff;
  cursor: pointer;
}
.burger span { display: block; height: 2px; border-radius: 2px; background: var(--ink); transition: transform 0.25s var(--ease), opacity 0.2s; }
.burger.is-open span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
.burger.is-open span:nth-child(2) { opacity: 0; }
.burger.is-open span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }

/* Drawer */
.drawer-backdrop { position: fixed; inset: 0; z-index: 70; background: rgba(11, 42, 31, 0.4); backdrop-filter: blur(3px); }
.drawer {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 80;
  width: min(340px, 88vw);
  height: 100dvh;
  padding: calc(22px + env(safe-area-inset-top)) 18px calc(28px + env(safe-area-inset-bottom));
  overflow-y: auto;
  background: #fff;
  box-shadow: -30px 0 60px -30px rgba(11, 42, 31, 0.45);
  transform: translateX(105%);
  transition: transform 0.35s var(--ease);
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.drawer.is-open { transform: translateX(0); }
.drawer__user { display: flex; align-items: center; gap: 12px; padding: 14px; margin-bottom: 6px; border-radius: var(--radius-lg); background: linear-gradient(135deg, var(--brand-50), #fff); border: 1px solid var(--brand-100); }
.drawer__user div { display: grid; min-width: 0; }
.drawer__user small { color: var(--muted); overflow: hidden; text-overflow: ellipsis; }
.drawer__label { margin: 14px 8px 4px; font-size: 0.7rem; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: var(--stone-400); }
.drawer__link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  min-height: 46px;
  padding: 10px 14px;
  border: 0;
  border-radius: 12px;
  background: none;
  color: var(--ink-2);
  font-size: 0.98rem;
  font-weight: 650;
  text-align: left;
  cursor: pointer;
}
.drawer__link:hover { background: var(--stone-100); }
.drawer__link.is-active { background: var(--ink); color: #fff; }
.drawer__link--danger { color: #dc2626; }
.drawer__auth { display: grid; gap: 10px; margin-top: 12px; }
.drawer__langs { display: flex; gap: 8px; padding: 0 6px; }

.fade-enter-active, .fade-leave-active { transition: opacity 0.25s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

/* Responsive */
@media (max-width: 1080px) {
  .logo__text small { display: none; }
  .links__item { padding: 8px 12px; }
}
@media (max-width: 900px) {
  .links { display: none; }
  .burger { display: flex; }
  .actions { margin-left: auto; }
}
@media (max-width: 560px) {
  .topbar__inner { width: calc(100% - 24px); gap: 10px; height: 64px; }
  .hide-sm { display: none !important; }
  .logo__text { display: none; }
  .actions { gap: 6px; }
  .pill-btn { padding: 0; width: 42px; justify-content: center; }
  .pill-btn__txt { display: none; }
}
</style>
