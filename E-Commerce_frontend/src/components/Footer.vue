<script setup>
import { ref } from 'vue';
import logoUrl from '@/assets/logo.png';
import { useLocale } from '@/composables/useLocale';
const { t } = useLocale();

const email = ref('');
const subscribed = ref(false);
const year = new Date().getFullYear();

function subscribe() {
  if (!email.value) return;
  subscribed.value = true;
  email.value = '';
  setTimeout(() => { subscribed.value = false; }, 4000);
}
</script>

<template>
  <footer class="footer">
    <div class="footer__inner">
      <!-- Newsletter band -->
      <section class="news">
        <div class="news__copy">
          <span class="news__icon" aria-hidden="true">✉️</span>
          <div>
            <h3>{{ t('footer.newsletter') }}</h3>
            <p>{{ t('footer.newsletter_hint') }}</p>
          </div>
        </div>
        <form class="news__form" @submit.prevent="subscribe">
          <input v-model="email" type="email" :placeholder="t('footer.newsletter_placeholder')" required aria-label="Email address">
          <button type="submit" :aria-label="t('footer.newsletter_btn')" :data-tip="t('footer.newsletter_btn')"><AppIcon name="send" :size="18" /></button>
        </form>
        <Transition name="fade">
          <p v-if="subscribed" class="news__ok">🎉 Thanks for subscribing!</p>
        </Transition>
      </section>

      <div class="grid">
        <div class="brand">
          <div class="brand__lockup">
            <img :src="logoUrl" alt="">
            <strong>E-Commerce</strong>
          </div>
          <p>{{ t('footer.description') }}</p>
          <div class="social">
            <a href="#" aria-label="Facebook">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>
            </a>
            <a href="#" aria-label="Twitter">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" /></svg>
            </a>
            <a href="#" aria-label="Instagram">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" /></svg>
            </a>
          </div>
        </div>

        <div class="col">
          <h4>{{ t('footer.quick_links') }}</h4>
          <RouterLink to="/">{{ t('nav.home') }}</RouterLink>
          <RouterLink to="/products">{{ t('nav.products') }}</RouterLink>
          <RouterLink to="/categories">{{ t('nav.categories') }}</RouterLink>
          <RouterLink to="/promotions">{{ t('nav.promotions') }}</RouterLink>
          <RouterLink to="/orders">{{ t('nav.orders') }}</RouterLink>
          <RouterLink to="/about">About</RouterLink>
        </div>

        <div class="col col--contact">
          <h4>{{ t('footer.contact') }}</h4>
          <a href="mailto:pilipyom985@gmail.com">
            <span class="ico">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>
            </span>
            pilipyom985@gmail.com
          </a>
          <a href="tel:+85566509793">
            <span class="ico">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
            </span>
            +(855) 66 509 793
          </a>
          <span class="addr">
            <span class="ico">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
            </span>
            Phum Tropeang Chhuk (Borey Sorla), Sangtak, Street 371, Phnom Penh
          </span>
        </div>

        <div class="col">
          <h4>Why shop with us</h4>
          <span class="perk">🛒 Easy cart &amp; wishlist</span>
          <span class="perk">📦 Track every order &amp; receipt</span>
          <span class="perk">🏷️ Promotions &amp; discount codes</span>
          <span class="perk">🌐 English &amp; ភាសាខ្មែរ</span>
        </div>
      </div>

      <div class="bottom">
        <span>© {{ year }} E-Commerce. {{ t('footer.rights') }}</span>
        <span class="bottom__made">Made with 💚 in Phnom Penh</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  position: relative;
  margin-top: auto;
  overflow: hidden;
  color: rgba(255, 255, 255, 0.72);
  background:
    radial-gradient(700px 300px at 90% 0%, rgba(16, 185, 129, 0.22), transparent 60%),
    radial-gradient(600px 260px at 0% 100%, rgba(245, 158, 11, 0.12), transparent 60%),
    var(--ink);
}
.footer__inner {
  width: min(var(--content-width), calc(100% - 40px));
  margin: 0 auto;
  padding: 56px 0 0;
}

/* Newsletter */
.news {
  position: relative;
  display: grid;
  grid-template-columns: 1fr minmax(280px, 440px);
  align-items: center;
  gap: 24px;
  padding: 26px 28px;
  border-radius: var(--radius-xl);
  background: linear-gradient(120deg, rgba(16, 185, 129, 0.18), rgba(255, 255, 255, 0.04));
  border: 1px solid rgba(255, 255, 255, 0.1);
}
.news__copy { display: flex; align-items: center; gap: 16px; }
.news__icon { display: grid; place-items: center; width: 54px; height: 54px; flex: none; border-radius: 18px; background: rgba(255, 255, 255, 0.1); font-size: 1.5rem; }
.news h3 { margin: 0; color: #fff; font-size: 1.2rem; font-weight: 800; }
.news p { margin: 4px 0 0; font-size: 0.9rem; }
.news__form {
  display: flex;
  gap: 6px;
  padding: 6px;
  border-radius: var(--radius-pill);
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);
}
.news__form input {
  flex: 1;
  min-width: 0;
  padding: 10px 16px;
  border: 0;
  background: transparent;
  color: #fff;
  outline: none;
}
.news__form input::placeholder { color: rgba(255, 255, 255, 0.5); }
.news__form button {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  flex: none;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--brand-400), var(--brand-600));
  color: #fff;
  font-weight: 800;
  cursor: pointer;
  white-space: nowrap;
  transition: transform 0.2s var(--ease), box-shadow 0.2s ease;
}
.news__form button:hover { transform: translateY(-1px); box-shadow: 0 10px 20px -10px rgba(16, 185, 129, 0.8); }
.news__ok { position: absolute; right: 28px; bottom: -4px; margin: 0; font-size: 0.82rem; color: var(--brand-200); }

/* Columns */
.grid {
  display: grid;
  grid-template-columns: 1.4fr 0.9fr 1.3fr 1.1fr;
  gap: 40px;
  padding: 48px 0 40px;
}
.brand__lockup { display: flex; align-items: center; gap: 12px; }
.brand__lockup img { width: 48px; height: 48px; border-radius: 14px; object-fit: cover; background: #fff; }
.brand__lockup strong { color: #fff; font-size: 1.15rem; font-weight: 800; letter-spacing: -0.02em; }
.brand p { margin: 14px 0 0; font-size: 0.9rem; line-height: 1.7; max-width: 36ch; }
.social { display: flex; gap: 8px; margin-top: 18px; }
.social a {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  transition: background 0.2s ease, transform 0.2s var(--ease);
}
.social a:hover { background: var(--brand-600); transform: translateY(-2px); }

.col { display: flex; flex-direction: column; gap: 11px; }
.col h4 {
  margin: 0 0 6px;
  color: #fff;
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.col a, .col .addr, .perk { font-size: 0.9rem; color: rgba(255, 255, 255, 0.72); transition: color 0.2s ease, transform 0.2s ease; }
.col > a:hover { color: #fff; transform: translateX(3px); }
.col--contact a, .col--contact .addr { display: flex; align-items: flex-start; gap: 10px; line-height: 1.5; }
.ico { display: grid; place-items: center; width: 28px; height: 28px; flex: none; border-radius: 9px; background: rgba(16, 185, 129, 0.16); color: var(--brand-300); }

.bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  padding: 20px 0 26px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  font-size: 0.82rem;
}
.bottom__made { color: rgba(255, 255, 255, 0.6); }

.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

@media (max-width: 960px) {
  .grid { grid-template-columns: 1fr 1fr; }
  .news { grid-template-columns: 1fr; }
}
@media (max-width: 560px) {
  .footer__inner { width: calc(100% - 24px); padding-top: 32px; }
  .grid { grid-template-columns: 1fr; gap: 28px; }
  .news { padding: 20px; }
  .news__copy { align-items: flex-start; }
}
</style>
