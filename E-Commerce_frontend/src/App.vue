<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import Navbar from './components/Navbar.vue';
import Footer from './components/Footer.vue';
import WelcomeBanner from './components/WelcomeBanner.vue';

const route = useRoute();
const isAuthPage = computed(() => route.meta?.layout === 'auth');
// The big welcome hero belongs to the home page only; inner pages use a compact page-hero.
const showBanner = computed(() => route.name === 'home');
</script>

<template>
  <template v-if="isAuthPage">
    <RouterView />
  </template>
  <template v-else>
    <div class="app-shell min-h-screen flex flex-col">
      <Navbar />
      <WelcomeBanner v-if="showBanner" />
      <main class="app-shell__main flex-1 w-full">
        <RouterView :key="route.path" />
      </main>
      <Footer />
    </div>
  </template>
</template>

