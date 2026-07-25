<script setup>
import { ref } from 'vue';
import logoUrl from '@/assets/logo.png';
import { useLocale } from '@/composables/useLocale';
const { t } = useLocale();

const email = ref('');
const subscribed = ref(false);

function subscribe() {
  if (!email.value) return;
  subscribed.value = true;
  email.value = '';
  setTimeout(() => { subscribed.value = false; }, 4000);
}
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer__inner">
      <div class="site-footer__grid">
        <div class="site-footer__brand">
          <div class="site-footer__brand-lockup">
            <img class="site-footer__logo" :src="logoUrl" alt="E-Commerce">
            <span class="site-footer__brand-name">E-Commerce</span>
          </div>
          <p class="site-footer__desc">{{ t('footer.description') }}</p>
          <div class="site-footer__social">
            <a href="#" class="social-link" aria-label="Facebook">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
            </a>
            <a href="#" class="social-link" aria-label="Twitter">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/></svg>
            </a>
            <a href="#" class="social-link" aria-label="Instagram">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
            </a>
          </div>
        </div>

        <div class="site-footer__col">
          <h4 class="site-footer__heading">{{ t('footer.quick_links') }}</h4>
          <ul class="site-footer__links">
            <li><RouterLink to="/">{{ t('nav.home') }}</RouterLink></li>
            <li><RouterLink to="/products">{{ t('nav.products') }}</RouterLink></li>
            <li><RouterLink to="/categories">{{ t('nav.categories') }}</RouterLink></li>
            <li><RouterLink to="/promotions">{{ t('nav.promotions') }}</RouterLink></li>
            <li><RouterLink to="/orders">{{ t('nav.orders') }}</RouterLink></li>
          </ul>
        </div>

        <div class="site-footer__col">
          <h4 class="site-footer__heading">{{ t('footer.contact') }}</h4>
          <ul class="site-footer__links site-footer__links--contact">
            <li>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              <span>pilipyom985@gmail.com</span>
            </li>
            <li>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              <span>+(855) 66 509 793</span>
            </li>
            <li>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              <span>Phum Tropeang Chhuk (Borey Sorla), Sangtak, Street 371, Phnom Penh</span>
            </li>
          </ul>
        </div>

        <div class="site-footer__col">
          <h4 class="site-footer__heading">{{ t('footer.newsletter') }}</h4>
          <p class="site-footer__newsletter-hint">{{ t('footer.newsletter_hint') }}</p>
          <form class="site-footer__newsletter" @submit.prevent="subscribe">
            <input type="email" v-model="email" :placeholder="t('footer.newsletter_placeholder')" required>
            <button type="submit">{{ t('footer.newsletter_btn') }}</button>
          </form>
          <p v-if="subscribed" class="site-footer__success">Thanks for subscribing!</p>
        </div>
      </div>

    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  background: #0a0a0a;
  border-top: 1px solid #1a1a1a;
  margin-top: auto;
}

.site-footer__inner {
  max-width: 1280px;
  margin: 0 auto;
  padding: 48px 24px 0;
}

.site-footer__grid {
  display: grid;
  grid-template-columns: 1.5fr 1fr 1.3fr 1.2fr;
  gap: 40px;
  padding-bottom: 40px;
}

.site-footer__logo {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  object-fit: cover;
}

.site-footer__desc {
  margin: 0 0 20px;
  font-size: 0.85rem;
  line-height: 1.7;
  color: #777;
}

.site-footer__social {
  display: flex;
  gap: 8px;
}

.social-link {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: #141414;
  border: 1px solid #222;
  color: #666;
  text-decoration: none;
  transition: all 0.2s;
}

.social-link:hover {
  background: #22c55e;
  border-color: #22c55e;
  color: #fff;
}

.site-footer__heading {
  margin: 0 0 16px;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #fff;
}

.site-footer__links {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.site-footer__links a {
  font-size: 0.88rem;
  color: #777;
  text-decoration: none;
  transition: color 0.2s;
}

.site-footer__links a:hover {
  color: #22c55e;
}

.site-footer__links--contact li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 0.85rem;
  color: #777;
  line-height: 1.5;
}

.site-footer__links--contact li svg {
  flex-shrink: 0;
  margin-top: 2px;
  color: #22c55e;
}

.site-footer__newsletter-hint {
  margin: 0 0 14px;
  font-size: 0.82rem;
  line-height: 1.5;
  color: #777;
}

.site-footer__newsletter {
  display: flex;
  gap: 8px;
}

.site-footer__newsletter input {
  flex: 1;
  min-width: 0;
  padding: 10px 14px;
  border: 1px solid #222;
  border-radius: 6px;
  background: #141414;
  font-size: 0.85rem;
  color: #ddd;
  outline: none;
  transition: border-color 0.2s;
}

.site-footer__newsletter input::placeholder {
  color: #555;
}

.site-footer__newsletter input:focus {
  border-color: #22c55e;
}

.site-footer__newsletter button {
  flex-shrink: 0;
  padding: 10px 18px;
  border: 0;
  border-radius: 6px;
  background: #22c55e;
  color: #fff;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s;
}

.site-footer__newsletter button:hover {
  opacity: 0.85;
}

.site-footer__success {
  margin: 12px 0 0;
  font-size: 0.82rem;
  color: #22c55e;
}

@media (max-width: 1024px) {
  .site-footer__grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 640px) {
  .site-footer__inner {
    padding: 32px 16px 0;
  }

  .site-footer__grid {
    grid-template-columns: 1fr;
    gap: 32px;
  }

  .site-footer__newsletter {
    flex-direction: column;
  }
}
</style>
