<script setup>
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { fetchCategories, useProduct } from '@/stores/product';
import { useLocale } from '@/composables/useLocale';
import { categoryLook } from '@/utils/categoryLook';

const productState = useProduct();
const { t } = useLocale();
const currentPage = ref(1);
const cm = () => productState.categoryMeta;

const totalProducts = computed(() =>
  productState.categories.reduce((sum, c) => sum + (c.products_count ?? 0), 0)
);

const maxCount = computed(() => Math.max(1, ...productState.categories.map((c) => c.products_count ?? 0)));
const loading = ref(true);

async function loadCategories(page = 1) {
  currentPage.value = page;
  try { await fetchCategories({ page, per_page: 10 }); } finally { loading.value = false; }
}

function goToPage(page) {
  if (page < 1 || page > cm().last_page) return;
  loadCategories(page);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

onMounted(() => loadCategories(1));
</script>

<template>
  <div class="page">
    <section class="page-hero">
      <div>
        <span class="eyebrow">🗂️ {{ t('categories.all') }}</span>
        <h1>{{ t('categories.title') }}</h1>
        <p>{{ t('categories.subtitle') }}</p>
      </div>
      <div class="page-hero__stats">
        <div class="page-hero__stat"><strong>{{ cm().total }}</strong><span>{{ t('categories.count') }}</span></div>
        <div class="page-hero__stat"><strong>{{ totalProducts }}</strong><span>{{ t('products.count') }}</span></div>
      </div>
    </section>

    <section class="section">
      <div class="section__header">
        <div>
          <span class="eyebrow">{{ t('categories.overview') }}</span>
          <h2>{{ t('categories.all') }}</h2>
        </div>
        <RouterLink class="icon-btn icon-btn--lg icon-btn--dark" to="/products" :aria-label="t('categories.all_products')" :data-tip="t('categories.all_products')"><AppIcon name="arrow-right" :size="20" /></RouterLink>
      </div>

      <div v-if="loading && !productState.categories.length" class="grid">
        <div v-for="n in 6" :key="n" class="skeleton" style="height: 210px; border-radius: 24px;" />
      </div>

      <div v-else-if="productState.categories.length" class="grid">
        <RouterLink
          v-for="(category, i) in productState.categories"
          :key="category.id"
          class="card-cat reveal"
          :class="`reveal-${(i % 5) + 1}`"
          :style="{ '--tone': categoryLook(category.name, i).tone, '--tone-soft': categoryLook(category.name, i).soft }"
          :to="{ name: 'products', query: { category_id: category.id } }"
        >
          <div class="card-cat__head">
            <span class="card-cat__emoji">{{ categoryLook(category.name, i).emoji }}</span>
            <div>
              <strong>{{ category.name }}</strong>
              <small>/{{ category.slug }}</small>
            </div>
            <span class="card-cat__arrow" aria-hidden="true"><AppIcon name="arrow-right" :size="16" /></span>
          </div>
          <p>{{ category.description || 'Explore everything in this category.' }}</p>
          <div class="card-cat__foot">
            <div class="card-cat__bar"><i :style="{ width: ((category.products_count ?? 0) / maxCount) * 100 + '%' }" /></div>
            <span>{{ category.products_count ?? 0 }} {{ t('products.title').toLowerCase() }}</span>
          </div>
        </RouterLink>
      </div>

      <div v-else class="empty-state">
        <span class="empty-state__icon">🗂️</span>
        <h3>{{ t('categories.empty') }}</h3>
        <p>{{ t('categories.empty_hint') }}</p>
      </div>

      <nav v-if="cm().last_page > 1" class="pager" aria-label="Pagination">
        <button class="icon-btn" :disabled="currentPage <= 1" :aria-label="t('categories.prev')" @click="goToPage(currentPage - 1)"><AppIcon name="chevron-left" /></button>
        <button
          v-for="p in cm().last_page"
          :key="p"
          class="pager__nav"
          :class="{ 'is-active': p === currentPage }"
          @click="goToPage(p)"
        >{{ p }}</button>
        <button class="icon-btn" :disabled="currentPage >= cm().last_page" :aria-label="t('categories.next')" @click="goToPage(currentPage + 1)"><AppIcon name="chevron-right" /></button>
      </nav>
    </section>
  </div>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 18px; }
.card-cat {
  position: relative;
  display: grid;
  gap: 14px;
  padding: 22px;
  border-radius: 24px;
  overflow: hidden;
  background: linear-gradient(165deg, var(--tone-soft), #fff 62%);
  border: 1px solid color-mix(in srgb, var(--tone) 20%, white);
  transition: transform 0.3s var(--ease), box-shadow 0.3s var(--ease);
}
.card-cat::before {
  content: "";
  position: absolute;
  top: -50px;
  right: -50px;
  width: 140px;
  height: 140px;
  border-radius: 50%;
  background: var(--tone);
  opacity: 0.08;
  transition: transform 0.45s var(--ease);
}
.card-cat:hover { transform: translateY(-5px); box-shadow: 0 28px 48px -28px color-mix(in srgb, var(--tone) 75%, transparent); }
.card-cat:hover::before { transform: scale(1.6); }
.card-cat__head { position: relative; display: flex; align-items: center; gap: 14px; }
.card-cat__head div { flex: 1; display: grid; }
.card-cat__head strong { font-size: 1.15rem; font-weight: 800; color: var(--ink); }
.card-cat__head small { color: var(--muted); font-size: 0.78rem; }
.card-cat__emoji {
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  flex: none;
  border-radius: 20px;
  background: #fff;
  font-size: 1.8rem;
  box-shadow: 0 12px 22px -14px color-mix(in srgb, var(--tone) 90%, transparent);
}
.card-cat__arrow {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--tone);
  color: #fff;
  font-weight: 800;
  transition: transform 0.3s var(--ease);
}
.card-cat:hover .card-cat__arrow { transform: translateX(3px) rotate(-35deg); }
.card-cat p {
  position: relative;
  margin: 0;
  color: var(--muted);
  font-size: 0.9rem;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 2.9em;
}
.card-cat__foot { position: relative; display: flex; align-items: center; gap: 12px; font-size: 0.82rem; font-weight: 700; color: var(--ink-2); }
.card-cat__bar { flex: 1; height: 7px; border-radius: 99px; background: rgba(255, 255, 255, 0.9); box-shadow: inset 0 0 0 1px var(--line); overflow: hidden; }
.card-cat__bar i { display: block; height: 100%; border-radius: 99px; background: var(--tone); min-width: 6px; }

.pager { display: flex; justify-content: center; gap: 6px; flex-wrap: wrap; margin-top: 8px; }
.pager__nav { min-width: 42px; height: 42px; padding: 0 14px; border-radius: var(--radius-pill); border: 1px solid var(--line); background: #fff; font-weight: 700; cursor: pointer; }
.pager__nav:hover:not(:disabled) { background: var(--brand-50); }
.pager__nav.is-active { background: var(--ink); color: #fff; border-color: var(--ink); }
.pager__nav:disabled { opacity: 0.4; cursor: not-allowed; }
</style>
