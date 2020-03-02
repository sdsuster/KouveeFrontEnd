<template>
  <v-container class="fill-height" fluid>
    <router-view></router-view>
    <v-switch v-on:click="$store.dispatch('layout/TOGLE_THEME')" label="Dark Theme"></v-switch>
  </v-container>
</template>
