<script setup>
import { ref,useId } from 'vue'
import { useRouter } from 'vue-router'
import AppButton from './AppButton.vue'
import AppForm from './AppForm.vue'
import AppModal from './AppModal.vue'
import { request,session } from '../api.js'

const router=useRouter()
const store=session()
const formId=useId()
const open=ref(false), busy=ref(false)
const name=ref(''), error=ref(''), message=ref('')

function openProfile() {
  name.value=store.user.name
  error.value=''
  message.value=''
  open.value=true
}
function closeProfile() {
  if (!busy.value) open.value=false
}
async function run(action) {
  if (busy.value) return
  busy.value=true
  error.value=''
  message.value=''
  try { await action() }
  catch (failure) { error.value=failure.message }
  finally { busy.value=false }
}
function saveProfile() {
  return run(async()=>{
    const user=await request('/me',{method:'PATCH',body:{name:name.value}})
    store.set({user,accessToken:store.token})
    name.value=user.name
    message.value='Profile saved.'
  })
}
function resendVerification() {
  return run(async()=>{
    await request('/auth/resend-verification',{method:'POST'})
    message.value='Verification link requested.'
  })
}
function signOut() {
  return run(async()=>{
    await request('/auth/logout',{method:'POST',publicOnly:true})
    open.value=false
    store.set(null)
    await router.push('/login')
  })
}
</script>

<template>
  <button v-if="store.user" type="button" class="account-profile-button" aria-label="Open profile" aria-haspopup="dialog" @click="openProfile">
    <span class="account-profile-icon" aria-hidden="true"></span>
  </button>
  <AppModal v-if="open && store.user" title="Profile" @request-close="closeProfile">
    <div class="account-email">
      <p>{{store.user.email}}</p>
      <p>{{store.user.verified?'Email verified':'Email verification needed'}}</p>
      <button v-if="!store.user.verified" type="button" class="text-link" :disabled="busy" @click="resendVerification">Resend verification link</button>
    </div>
    <AppForm :id="formId" class="account-profile-form" @submit.prevent="saveProfile">
      <label>Name<input v-model.trim="name" required minlength="2" maxlength="100" autocomplete="name"></label>
    </AppForm>
    <p v-if="error" class="error" role="alert">{{error}}</p>
    <p v-if="message" class="notice" role="status">{{message}}</p>
    <button type="button" class="text-link" :disabled="busy" @click="signOut">Sign out</button>
    <template #actions>
      <AppButton variant="text" :disabled="busy" @click="closeProfile">Close</AppButton>
      <AppButton small type="submit" :form="formId" :disabled="busy">Save profile</AppButton>
    </template>
  </AppModal>
</template>
