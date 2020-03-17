<template>
  <v-app :style="{background: $vuetify.theme.themes[theme].background}">
    <!-- <component :is="layoutC"></component> -->
    <core-app-bar v-model="drawer" />
    <core-drawer v-model="drawer"/>
    <core-view/>
  </v-app>
</template>
<style lang="css">
  .small.fa-filter{
    margin-top: 2px;
    font-size: 16px !important;
  }
</style>
<script>
import { mapActions } from 'vuex';
import Drawer from '../core.components/Drawer.vue';
import View from '../core.components/DashboardView.vue';
import AppBar from '../core.components/DashboardAppBar.vue';

export default {
  name: 'App',

  components: {
    'core-drawer': Drawer,
    'core-view': View,
    'core-app-bar': AppBar,
  },
  methods: {
    ...mapActions('productCart', ['load']),
    ...mapActions({
      serviceCartLoad: 'serviceCart/load',
    }),
  },

  data: () => ({
    //
    drawer: true,
  }),
  computed: {
    theme() {
      return this.$vuetify.theme.dark ? 'dark' : 'light';
    },
  },
  watch: {
  },
  mounted() {
    this.load();
    this.serviceCartLoad();
  },
};
</script>
