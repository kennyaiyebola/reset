<script setup>
defineOptions({name:'StudioPage'})
</script>

<template>
  <section class="section photo-hero studio-hero">
    <div class="wrap">
      <div class="studio-hero-copy">
        <header>
          <h1>The studio</h1>
          <p class="lede">Reset is a fictional gender-neutral grooming and wellness studio.</p>
        </header>
        <div class="studio-hero-details">
          <h2>Care at your pace.</h2>
          <p>From a precise cut to an unhurried massage, the menu makes room for different routines and preferences. Choose a specialist or take the first available appointment.</p>
          <RouterLink class="text-link" to="/specialists">Meet the specialists <span aria-hidden="true">↗</span></RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>
