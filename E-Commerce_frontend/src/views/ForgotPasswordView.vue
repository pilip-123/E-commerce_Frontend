<script setup>
import { ref, computed } from 'vue';
import api from '@/api/axios';
import logoUrl from '@/assets/logo.png';

const email = ref('');
const isLoading = ref(false);
const successMessage = ref('');
const errorMessage = ref('');

const emailError = computed(() => {
  if (!email.value) return '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) return 'Please enter a valid email address';
  return '';
});

const isFormValid = computed(() => email.value && !emailError.value);

async function handleSubmit() {
  errorMessage.value = '';
  successMessage.value = '';
  if (!email.value) { errorMessage.value = 'Please enter your email address.'; return; }
  if (emailError.value) { errorMessage.value = emailError.value; return; }
  isLoading.value = true;
  try {
    const { data } = await api.post('/auth/forgot-password', { email: email.value });
    successMessage.value = data.message;
  } catch (error) {
    const messages = error.response?.data;
    if (messages?.errors?.email) errorMessage.value = messages.errors.email[0];
    else if (messages?.message) errorMessage.value = messages.message;
    else errorMessage.value = 'Something went wrong. Please try again later.';
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-bg-circle c1"></div>
    <div class="auth-bg-circle c2"></div>
    <div class="auth-bg-circle c3"></div>
    <div class="auth-bg-circle c4"></div>

    <div class="auth-card-sm">
      <div class="auth-card-sm-inner">
        <div class="auth-icon-circle">
          <svg class="auth-icon-svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 7v4a3 3 0 0 0 3 3h3m-3 0a9 9 0 1 1-9-9m3 0h-3m3 0V3" />
          </svg>
        </div>

        <h1 class="auth-heading">Forgot Password?</h1>
        <p class="auth-desc">No worries! Enter your email address and we'll send you a reset link.</p>

        <div v-if="successMessage" class="auth-msg auth-msg--success">{{ successMessage }}</div>
        <div v-if="errorMessage" class="auth-msg auth-msg--error">{{ errorMessage }}</div>

        <form @submit.prevent="handleSubmit" class="auth-form" novalidate>
          <div class="auth-field">
            <div class="auth-input-group">
              <span class="auth-input-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="M22 4 12 13 2 4" /></svg>
              </span>
              <input v-model="email" type="email" placeholder="Enter your email" class="auth-input" :class="{ 'input-error': emailError }">
            </div>
            <p v-if="emailError" class="auth-field-error">{{ emailError }}</p>
          </div>

          <button type="submit" :disabled="isLoading || !isFormValid" class="auth-btn">
            <template v-if="isLoading">Loading...</template>
            <template v-else>
              <span>Send Reset Link</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>
            </template>
          </button>
        </form>

        <p class="auth-footer-text">
          Remember your password?
          <RouterLink to="/login" class="auth-link">Sign in</RouterLink>
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: linear-gradient(135deg, #22c55e, #16a34a);
  position: relative;
  overflow: hidden;
}

.auth-bg-circle {
  position: fixed;
  border-radius: 50%;
  pointer-events: none;
}
.c1 { top: -100px; left: -100px; width: 500px; height: 500px; background: rgba(255,255,255,.08); }
.c2 { bottom: -150px; right: -150px; width: 600px; height: 600px; background: rgba(255,255,255,.05); }
.c3 { top: 30%; right: 0; width: 300px; height: 300px; background: rgba(255,255,255,.04); transform: translateX(50%); }
.c4 { bottom: 20%; left: 0; width: 250px; height: 250px; background: rgba(255,255,255,.05); transform: translateX(-50%); }

.auth-card-sm {
  width: 100%;
  max-width: 520px;
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 8px 40px rgba(0,0,0,.12);
  overflow: hidden;
  animation: slideUp .5s ease-out;
  position: relative;
  z-index: 1;
}

.auth-card-sm-inner {
  padding: 48px 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.auth-icon-circle {
  width: 64px;
  height: 64px;
  background: linear-gradient(135deg, #22c55e, #16a34a);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 16px rgba(34,197,94,.3);
  margin-bottom: 24px;
}

.auth-icon-svg {
  width: 32px;
  height: 32px;
  color: #fff;
}

.auth-heading {
  font-size: 1.75rem;
  font-weight: 800;
  color: #0f172a;
  margin: 0;
  line-height: 1.2;
}

.auth-desc {
  color: #94a3b8;
  margin: 8px 0 24px;
  font-size: .95rem;
  max-width: 360px;
  line-height: 1.5;
}

.auth-msg {
  width: 100%;
  padding: 14px 16px;
  border-radius: 12px;
  font-size: .85rem;
  font-weight: 500;
  text-align: center;
  margin-bottom: 16px;
}
.auth-msg--success { background: #f0fdf4; border: 1px solid #bbf7d0; color: #15803d; }
.auth-msg--error { background: #fef2f2; border: 1px solid #fecaca; color: #dc2626; }

.auth-form { width: 100%; }

.auth-field { margin-bottom: 20px; width: 100%; }

.auth-input-group {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
}

.auth-input-icon {
  position: absolute;
  left: 16px;
  color: #94a3b8;
  display: flex;
  transition: color .2s;
}

.auth-input-group:focus-within .auth-input-icon { color: #22c55e; }

.auth-input {
  width: 100%;
  height: 54px;
  padding: 0 16px 0 48px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  font-size: .92rem;
  color: #1e293b;
  outline: none;
  transition: border-color .2s, box-shadow .2s;
  background: #fff;
  box-sizing: border-box;
}

.auth-input:focus { border-color: #22c55e; box-shadow: 0 0 0 4px rgba(34,197,94,.08); }
.input-error { border-color: #fca5a5; }
.input-error:focus { border-color: #ef4444; box-shadow: 0 0 0 4px rgba(239,68,68,.08); }

.auth-field-error {
  margin: 6px 0 0;
  font-size: .8rem;
  color: #ef4444;
  font-weight: 500;
  text-align: left;
}

.auth-btn {
  width: 100%;
  height: 52px;
  border: 0;
  border-radius: 14px;
  background: linear-gradient(135deg, #22c55e, #16a34a);
  color: #fff;
  font-size: .95rem;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 4px 20px -4px rgba(34,197,94,.35);
  transition: opacity .2s, transform .15s, box-shadow .2s;
}

.auth-btn:hover { opacity: .9; transform: translateY(-1px); box-shadow: 0 8px 28px -4px rgba(34,197,94,.45); }
.auth-btn:active { transform: translateY(0); box-shadow: 0 2px 12px -4px rgba(34,197,94,.35); }
.auth-btn:disabled { opacity: .5; cursor: not-allowed; transform: none; box-shadow: 0 4px 20px -4px rgba(34,197,94,.35); }

.auth-footer-text {
  margin-top: 24px;
  font-size: .88rem;
  color: #64748b;
}

.auth-link {
  color: #22c55e;
  font-weight: 700;
  text-decoration: none;
  transition: color .2s;
}

.auth-link:hover { color: #16a34a; }

@keyframes slideUp {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 640px) {
  .auth-card-sm-inner { padding: 32px 24px; }
}
</style>
