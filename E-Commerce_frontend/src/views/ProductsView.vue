<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import ProductCard from '@/components/ProductCard.vue';
import { addToCart } from '@/stores/cart';
import { addToWishlist } from '@/stores/wishlist';
import { fetchCategories, fetchProducts, useProduct } from '@/stores/product';
import { useAuth } from '@/stores/auth';
import { useLocale } from '@/composables/useLocale';

const route = useRoute();
const router = useRouter();
const productState = useProduct();
const auth = useAuth();
const { t } = useLocale();

const filters = reactive({
  search: '',
  category_id: route.query.category_id || '',
  min_price: '',
  max_price: '',
});

const currentPage = ref(1);
const sort = ref('featured');

// Sorting is applied to the current page of results (the API returns them paginated).
const sortedProducts = computed(() => {
  const list = [...productState.products];
  const price = (p) => Number(p.has_discount ? p.discount_price : p.price) || 0;
  if (sort.value === 'price-asc') list.sort((a, b) => price(a) - price(b));
  if (sort.value === 'price-desc') list.sort((a, b) => price(b) - price(a));
  if (sort.value === 'name') list.sort((a, b) => String(a.name).localeCompare(String(b.name)));
  if (sort.value === 'deals') list.sort((a, b) => Number(!!b.has_discount) - Number(!!a.has_discount));
  return list;
});

const activeCategory = computed(() => productState.categories.find((c) => String(c.id) === String(filters.category_id)));

function pickCategory(id) {
  filters.category_id = filters.category_id === id ? '' : id;
}

async function clearOne(key) {
  filters[key] = '';
  syncQueryParams();
  await loadProducts(1);
}
const hasFilters = computed(() => filters.search || filters.category_id || filters.min_price || filters.max_price);

async function loadProducts(page = 1) {
  currentPage.value = page;
  const params = { ...filters, page, per_page: 9, status: 1 };
  await fetchProducts(params);
}

function goToPage(page) {
  if (page < 1 || page > productState.meta.last_page) return;
  loadProducts(page);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function loadCatalog() {
  await fetchCategories();
  await loadProducts();
}

async function handleSubmit() {
  syncQueryParams();
  await loadProducts();
}

async function handleReset() {
  filters.search = '';
  filters.category_id = '';
  filters.min_price = '';
  filters.max_price = '';
  router.replace({ query: {} });
  await loadProducts(1);
}

async function handleAddToCart(product) {
  if (!auth.token) {
    router.push({ name: 'login', query: { redirect: router.currentRoute.value.fullPath } });
    return;
  }
  await addToCart(product.id, 1);
  await router.push({ name: 'cart' });
}

async function handleAddToWishlist(product) {
  if (!auth.token) {
    router.push({ name: 'login', query: { redirect: router.currentRoute.value.fullPath } });
    return;
  }
  await addToWishlist(product.id);
  router.push({ name: 'wishlist' });
}

// Sync URL query params when filters change
function syncQueryParams() {
  const query = {};
  if (filters.search) query.search = filters.search;
  if (filters.category_id) query.category_id = filters.category_id;
  if (filters.min_price) query.min_price = filters.min_price;
  if (filters.max_price) query.max_price = filters.max_price;
  router.replace({ query });
}

onMounted(async () => {
  await loadCatalog();
});

// Re-read category_id from route when navigating back from another page
watch(() => route.query.category_id, (val) => {
  if (val && val !== filters.category_id) {
    filters.category_id = val;
    loadProducts(1);
  }
});

// Auto-apply filter when category dropdown changes
watch(() => filters.category_id, () => {
  syncQueryParams();
  loadProducts(1);
});
</script>

<template>
  <div class="page catalog">
    <!-- Hero -->
    <section class="page-hero">
      <div>
        <span class="eyebrow">🛍️ {{ t('products.catalog') }}</span>
        <h1>{{ activeCategory ? activeCategory.name : t('products.title') }}</h1>
        <p>{{ t('products.subtitle') }}</p>
      </div>
      <div class="page-hero__stats">
        <div class="page-hero__stat">
          <strong>{{ productState.meta.total }}</strong>
          <span>{{ t('products.count') }}</span>
        </div>
        <div class="page-hero__stat">
          <strong>{{ productState.categories.length }}</strong>
          <span>{{ t('nav.categories') }}</span>
        </div>
      </div>
    </section>

    <!-- Search + filters -->
    <section class="toolbar">
      <form class="toolbar__form" @submit.prevent="handleSubmit">
        <label class="search">
          <AppIcon name="search" :size="18" />
          <input v-model="filters.search" type="search" :placeholder="t('products.search_placeholder')" aria-label="Search products">
          <button class="icon-btn icon-btn--brand icon-btn--sm search__go" type="submit" :aria-label="t('products.search_btn')" :data-tip="t('products.search_btn')">
            <AppIcon name="arrow-right" :size="16" />
          </button>
        </label>

        <div class="price">
          <span>$</span>
          <input v-model="filters.min_price" type="number" step="0.01" min="0" :placeholder="t('products.min_price')" aria-label="Minimum price">
          <i>–</i>
          <span>$</span>
          <input v-model="filters.max_price" type="number" step="0.01" min="0" :placeholder="t('products.max_price')" aria-label="Maximum price">
        </div>

      </form>

      <div class="toolbar__row">
        <div class="cats" role="group" aria-label="Categories">
          <button class="chip" :class="{ 'chip--active': !filters.category_id }" type="button" @click="pickCategory('')">
            ✨ {{ t('products.all_categories') }}
          </button>
          <button
            v-for="category in productState.categories"
            :key="category.id"
            class="chip"
            :class="{ 'chip--active': String(filters.category_id) === String(category.id) }"
            type="button"
            @click="pickCategory(category.id)"
          >
            {{ category.name }}
            <span class="chip__count">{{ category.products_count ?? 0 }}</span>
          </button>
        </div>

        <label class="sort">
          <AppIcon name="sort" :size="16" />
          <select v-model="sort" class="select">
            <option value="featured">Featured</option>
            <option value="deals">Deals first</option>
            <option value="price-asc">Price: low → high</option>
            <option value="price-desc">Price: high → low</option>
            <option value="name">Name A → Z</option>
          </select>
        </label>
      </div>
    </section>

    <!-- Result summary -->
    <div class="summary">
      <p>
        <strong>{{ productState.meta.total }}</strong> {{ t('products.count').toLowerCase() }}
        <template v-if="hasFilters"> match your filters</template>
      </p>
      <div v-if="hasFilters" class="summary__pills">
        <button v-if="filters.search" class="pill" type="button" @click="clearOne('search')">“{{ filters.search }}” ✕</button>
        <button v-if="activeCategory" class="pill" type="button" @click="clearOne('category_id')">{{ activeCategory.name }} ✕</button>
        <button v-if="filters.min_price" class="pill" type="button" @click="clearOne('min_price')">≥ ${{ filters.min_price }} ✕</button>
        <button v-if="filters.max_price" class="pill" type="button" @click="clearOne('max_price')">≤ ${{ filters.max_price }} ✕</button>
        <button class="icon-btn icon-btn--sm icon-btn--danger" type="button" :aria-label="t('products.clear_all')" :data-tip="t('products.clear_all')" @click="handleReset"><AppIcon name="refresh" :size="15" /></button>
      </div>
    </div>

    <!-- Grid -->
    <section class="section">
      <div v-if="productState.loading" class="grid-products">
        <div v-for="n in 6" :key="n" class="skeleton" style="height: 360px; border-radius: 20px;" />
      </div>

      <template v-else>
        <div v-if="sortedProducts.length" class="grid-products">
          <ProductCard
            v-for="product in sortedProducts"
            :key="product.id"
            :product="product"
            @add-to-cart="handleAddToCart"
            @add-to-wishlist="handleAddToWishlist"
          />
        </div>

        <div v-else class="empty-state">
          <span class="empty-state__icon">🔎</span>
          <h3>{{ t('products.empty') }}</h3>
          <p>{{ t('products.empty_hint') }}</p>
          <button v-if="hasFilters" class="icon-btn icon-btn--label" type="button" @click="handleReset"><AppIcon name="refresh" :size="16" /> {{ t('products.clear_all') }}</button>
        </div>

        <nav v-if="productState.meta.last_page > 1" class="pager" aria-label="Pagination">
          <button class="icon-btn" :disabled="currentPage <= 1" :aria-label="t('products.prev')" :data-tip="t('products.prev')" @click="goToPage(currentPage - 1)"><AppIcon name="chevron-left" /></button>
          <div class="pager__pages">
            <button
              v-for="p in productState.meta.last_page"
              :key="p"
              class="pager__page"
              :class="{ 'is-active': p === currentPage }"
              :aria-current="p === currentPage ? 'page' : undefined"
              @click="goToPage(p)"
            >{{ p }}</button>
          </div>
          <button class="icon-btn" :disabled="currentPage >= productState.meta.last_page" :aria-label="t('products.next')" :data-tip="t('products.next')" @click="goToPage(currentPage + 1)"><AppIcon name="chevron-right" /></button>
        </nav>
      </template>
    </section>
  </div>
</template>

<style scoped>
.catalog { gap: 22px; }

/* Toolbar */
.toolbar {
  position: sticky;
  top: calc(var(--header-h) + 8px);
  z-index: 20;
  display: grid;
  gap: 14px;
  padding: 14px;
  border-radius: var(--radius-xl);
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(14px);
  border: 1px solid var(--line);
  box-shadow: var(--shadow-md);
}
.toolbar > * { min-width: 0; }
.toolbar__form { display: flex; gap: 10px; flex-wrap: wrap; min-width: 0; }
.search {
  flex: 1 1 280px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 16px;
  border-radius: var(--radius-pill);
  background: var(--stone-100);
  border: 1.5px solid transparent;
  color: var(--muted);
  transition: all 0.2s ease;
}
.search:focus-within { background: #fff; border-color: var(--brand-500); box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.14); color: var(--brand-700); }
.search { padding-right: 6px; }
.search__go { flex: none; }
.search input { flex: 1; min-width: 0; height: 46px; border: 0; background: transparent; outline: none; color: var(--ink); font-size: 0.95rem; }
.price {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 0 14px;
  border-radius: var(--radius-pill);
  background: var(--stone-100);
  border: 1.5px solid transparent;
  color: var(--muted);
  font-weight: 700;
}
.price:focus-within { background: #fff; border-color: var(--brand-500); }
.price input { width: 76px; height: 46px; border: 0; background: transparent; outline: none; color: var(--ink); }
.price i { font-style: normal; margin: 0 6px; color: var(--stone-400); }

.toolbar__row { min-width: 0; display: flex; align-items: center; justify-content: space-between; gap: 14px; }
.cats { min-width: 0; display: flex; gap: 8px; overflow-x: auto; padding: 2px; scrollbar-width: none; }
.cats::-webkit-scrollbar { display: none; }
.sort { display: flex; align-items: center; gap: 8px; flex: none; font-size: 0.82rem; font-weight: 700; color: var(--muted); }
.sort .select { width: auto; padding-top: 9px; padding-bottom: 9px; border-radius: var(--radius-pill); font-weight: 650; }

/* Summary */
.summary { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.summary p { margin: 0; color: var(--muted); }
.summary strong { color: var(--ink); }
.summary__pills { display: flex; gap: 8px; flex-wrap: wrap; }
.pill {
  padding: 6px 12px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--brand-200);
  background: var(--brand-50);
  color: var(--brand-800);
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
}
.pill:hover { background: var(--brand-100); }
.pill--clear { background: none; border-color: transparent; color: #dc2626; }

/* Pagination */
.pager { display: flex; align-items: center; justify-content: center; gap: 10px; margin-top: 12px; flex-wrap: wrap; }
.pager__pages { display: flex; gap: 6px; padding: 5px; border-radius: var(--radius-pill); background: #fff; border: 1px solid var(--line); }
.pager__page, .pager__nav {
  min-width: 40px;
  height: 40px;
  padding: 0 14px;
  border-radius: var(--radius-pill);
  border: 0;
  background: transparent;
  color: var(--ink-2);
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}
.pager__nav { background: #fff; border: 1px solid var(--line); }
.pager__page:hover, .pager__nav:hover:not(:disabled) { background: var(--brand-50); color: var(--brand-700); }
.pager__page.is-active { background: var(--ink); color: #fff; }
.pager__nav:disabled { opacity: 0.4; cursor: not-allowed; }

@media (max-width: 760px) {
  .toolbar { position: static; }
  .toolbar__row { flex-direction: column; align-items: stretch; }
  .search { flex: 1 1 100%; }
  .price { flex: 1 1 100%; min-width: 0; justify-content: space-between; }
  .price input { flex: 1; width: 0; min-width: 0; }
  .toolbar { padding: 12px; border-radius: var(--radius-lg); }
}
</style>
