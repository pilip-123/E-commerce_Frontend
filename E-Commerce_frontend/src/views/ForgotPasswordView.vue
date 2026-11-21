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

