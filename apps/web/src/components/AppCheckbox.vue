<script setup>
defineOptions({inheritAttrs:false})
const checked=defineModel({type:Boolean,required:true})
</script>

<template>
  <label class="app-checkbox">
    <input v-bind="$attrs" v-model="checked" type="checkbox">
    <span class="app-checkbox-box" aria-hidden="true"></span>
    <span><slot /></span>
  </label>
</template>
