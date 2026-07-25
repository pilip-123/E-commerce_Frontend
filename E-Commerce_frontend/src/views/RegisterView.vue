<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { register } from '@/stores/auth';
import api from '@/api/axios';
import { useLocale } from '@/composables/useLocale';

const router = useRouter();
const errorMessage = ref('');
const isLoading = ref(false);
const showPassword = ref(false);
const showConfirmPassword = ref(false);

const form = reactive({ first_name: '', last_name: '', email: '', phone: '', password: '', password_confirmation: '' });
const errors = reactive({ first_name: '', last_name: '', email: '', phone: '', password: '', password_confirmation: '' });

const { t } = useLocale();

function validateForm() {
  let valid = true;
  Object.keys(errors).forEach(k => errors[k] = '');
  if (!form.first_name) { errors.first_name = 'First name is required'; valid = false; }
  if (!form.last_name) { errors.last_name = 'Last name is required'; valid = false; }
  if (!form.email) { errors.email = 'Email is required'; valid = false; }
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { errors.email = 'Please enter a valid email'; valid = false; }
  if (!form.password) { errors.password = 'Password is required'; valid = false; }
  else if (form.password.length < 6) { errors.password = 'Password must be at least 6 characters'; valid = false; }
  if (form.password !== form.password_confirmation) { errors.password_confirmation = 'Passwords do not match'; valid = false; }
  return valid;
}

async function handleSubmit() {
  errorMessage.value = '';
  if (!validateForm()) return;
  isLoading.value = true;
  try {
    await register({ ...form, name: form.first_name + ' ' + form.last_name });
    await router.push({ name: 'home' });
  } catch (error) {
    errorMessage.value = error.response?.data?.message ?? 'Unable to register.';
  } finally {
    isLoading.value = false;
  }
}

async function socialLogin(provider) {
  try {
    const { data } = await api.get('/auth/' + provider + '/redirect');
    window.location.href = data.url;
  } catch (e) {
    errorMessage.value = 'Unable to initiate ' + provider + ' login.';
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="auth-illustration">
        <svg viewBox="0 0 300 300" class="auth-svg">
          <defs>
            <linearGradient id="g2" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#22c55e" /><stop offset="100%" stop-color="#16a34a" />
            </linearGradient>
          </defs>
          <circle cx="150" cy="150" r="130" fill="url(#g2)" opacity=".08" />
          <circle cx="150" cy="150" r="100" fill="url(#g2)" opacity=".12" />
          <circle cx="150" cy="150" r="70" fill="url(#g2)" opacity=".15" />
          <path d="M150 55 L225 90 L225 160 C225 210 150 255 150 255 C150 255 75 210 75 160 L75 90 Z" fill="url(#g2)" opacity=".85" />
          <rect x="128" y="150" width="44" height="30" rx="5" fill="white" opacity=".95" />
          <path d="M135 150 V138 C135 128 142 122 150 122 C158 122 165 128 165 138 V150" fill="none" stroke="white" stroke-width="4" stroke-linecap="round" opacity=".95" />
          <circle cx="150" cy="162" r="5" fill="#22c55e" />
          <path d="M150 167 V174" stroke="#22c55e" stroke-width="2.5" stroke-linecap="round" />
        </svg>
        <p class="auth-copy">&copy; 2026 E-Commerce. All rights reserved.</p>
      </div>

      <div class="auth-form-col">
        <h1 class="auth-title">Create Account</h1>
        <p class="auth-subtitle">Sign up to get started</p>

        <div v-if="errorMessage" class="auth-alert auth-alert--error">{{ errorMessage }}</div>

        <form @submit.prevent="handleSubmit" class="auth-form" novalidate>
          <div class="auth-row-2">
            <div class="auth-field">
              <div class="auth-input-wrap">
                <svg class="auth-input-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                <input v-model="form.first_name" type="text" placeholder="First Name *" class="auth-input" @input="errors.first_name = ''">
              </div>
              <p v-if="errors.first_name" class="auth-field-error">{{ errors.first_name }}</p>
            </div>
            <div class="auth-field">
              <div class="auth-input-wrap">
                <svg class="auth-input-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                <input v-model="form.last_name" type="text" placeholder="Last Name *" class="auth-input" @input="errors.last_name = ''">
              </div>
              <p v-if="errors.last_name" class="auth-field-error">{{ errors.last_name }}</p>
            </div>
          </div>

          <div class="auth-field">
            <div class="auth-input-wrap">
              <svg class="auth-input-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 4 12 13 2 4"/></svg>
              <input v-model="form.email" type="email" placeholder="Email address" class="auth-input" @input="errors.email = ''">
            </div>
            <p v-if="errors.email" class="auth-field-error">{{ errors.email }}</p>
          </div>

          <div class="auth-field">
            <div class="auth-input-wrap">
              <svg class="auth-input-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              <input v-model="form.phone" type="text" placeholder="Phone number" class="auth-input" @input="errors.phone = ''">
            </div>
            <p v-if="errors.phone" class="auth-field-error">{{ errors.phone }}</p>
          </div>

          <div class="auth-field">
            <div class="auth-input-wrap">
              <svg class="auth-input-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              <input v-model="form.password" :type="showPassword ? 'text' : 'password'" placeholder="Password" class="auth-input" @input="errors.password = ''">
              <button type="button" class="auth-pwd-toggle" @click="showPassword = !showPassword">
                <svg v-if="showPassword" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
            </div>
            <p v-if="errors.password" class="auth-field-error">{{ errors.password }}</p>
          </div>

          <div class="auth-field">
            <div class="auth-input-wrap">
              <svg class="auth-input-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              <input v-model="form.password_confirmation" :type="showConfirmPassword ? 'text' : 'password'" placeholder="Confirm password" class="auth-input">
              <button type="button" class="auth-pwd-toggle" @click="showConfirmPassword = !showConfirmPassword">
                <svg v-if="showConfirmPassword" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
            </div>
            <p v-if="errors.password_confirmation" class="auth-field-error">{{ errors.password_confirmation }}</p>
          </div>

          <button type="submit" :disabled="isLoading" class="auth-btn">
            <template v-if="isLoading">Loading...</template>
            <template v-else><span>Create Account</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></template>
          </button>
        </form>

        <div class="auth-divider"><span>or</span></div>

        <div class="auth-social">
          <button class="auth-social-btn" @click="socialLogin('google')">
            <svg width="20" height="20" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            Google</button>
          <button class="auth-social-btn" @click="socialLogin('github')">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#1B1F23"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>
            GitHub</button>
        </div>

        <p class="auth-switch">Already have an account? <RouterLink to="/login">Sign In</RouterLink></p>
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
.auth-page::before { content: ''; position: fixed; top: -100px; left: -100px; width: 500px; height: 500px; border-radius: 50%; background: rgba(255,255,255,.08); pointer-events: none; }
.auth-page::after { content: ''; position: fixed; bottom: -150px; right: -150px; width: 600px; height: 600px; border-radius: 50%; background: rgba(255,255,255,.05); pointer-events: none; }

.auth-card {
  display: grid;
  grid-template-columns: 1fr 1fr;
  max-width: 1000px;
  width: 100%;
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 8px 40px rgba(0,0,0,.12);
  overflow: hidden;
  animation: slideUp .5s ease-out;
  position: relative;
  z-index: 1;
}

.auth-illustration {
  background: linear-gradient(135deg, #f0fdf4, #dcfce7);
  padding: 48px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  min-height: 500px;
}
.auth-svg { width: 100%; max-width: 260px; margin: 24px 0; }
.auth-copy { font-size: .78rem; color: #94a3b8; }

.auth-form-col {
  padding: 48px;
  position: relative;
}


.auth-form-col {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.auth-title { font-size: 2rem; font-weight: 800; color: #0f172a; margin: 0 0 4px; }
.auth-subtitle { color: #94a3b8; margin: 0 0 20px; font-size: 1rem; }

.auth-alert {
  padding: 12px 16px;
  border-radius: 10px;
  font-size: .85rem;
  font-weight: 500;
  text-align: center;
  margin-bottom: 16px;
}
.auth-alert--error { background: #fef2f2; border: 1px solid #fecaca; color: #dc2626; }

.auth-field { margin-bottom: 14px; }
.auth-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

.auth-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.auth-input-icon {
  position: absolute;
  left: 14px;
  color: #94a3b8;
  pointer-events: none;
  transition: color .2s;
}
.auth-input-wrap:focus-within .auth-input-icon { color: #22c55e; }

.auth-input {
  width: 100%;
  height: 50px;
  padding: 0 40px 0 44px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  font-size: .88rem;
  color: #1e293b;
  outline: none;
  transition: border-color .2s, box-shadow .2s;
  background: #fff;
  box-sizing: border-box;
}
.auth-input:focus { border-color: #22c55e; box-shadow: 0 0 0 4px rgba(34,197,94,.08); }

.auth-pwd-toggle {
  position: absolute;
  right: 10px;
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  padding: 4px;
  display: flex;
}
.auth-pwd-toggle:hover { color: #64748b; }

.auth-field-error { margin: 4px 0 0; font-size: .78rem; color: #ef4444; font-weight: 500; }

.auth-btn {
  width: 100%;
  height: 50px;
  border: 0;
  border-radius: 12px;
  background: linear-gradient(135deg, #22c55e, #16a34a);
  color: #fff;
  font-size: .95rem;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 4px 16px -4px rgba(34,197,94,.35);
  transition: opacity .2s, transform .15s;
  margin-top: 4px;
}
.auth-btn:hover { opacity: .9; transform: translateY(-1px); }
.auth-btn:disabled { opacity: .5; cursor: not-allowed; transform: none; }

.auth-divider { display: flex; align-items: center; gap: 12px; margin: 20px 0; }
.auth-divider::before, .auth-divider::after { content: ''; flex: 1; height: 1px; background: #e2e8f0; }
.auth-divider span { font-size: .8rem; color: #94a3b8; white-space: nowrap; }

.auth-social { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px; }
.auth-social-btn {
  height: 44px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #fff;
  font-size: .85rem;
  font-weight: 600;
  color: #1e293b;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: background .2s;
}
.auth-social-btn:hover { background: #f8fafc; }

.auth-switch { text-align: center; font-size: .85rem; color: #64748b; margin: 0; }
.auth-switch a { color: #22c55e; font-weight: 700; text-decoration: none; }
.auth-switch a:hover { color: #16a34a; }

@keyframes slideUp {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 768px) {
  .auth-card { grid-template-columns: 1fr; }
  .auth-illustration { padding: 32px; min-height: auto; }
  .auth-illustration .auth-svg { max-width: 180px; }
  .auth-form-col { padding: 32px; }
  .auth-row-2 { grid-template-columns: 1fr; }
}
</style>
