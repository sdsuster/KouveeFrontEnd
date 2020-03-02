<template>
  <v-app :style="{background: $vuetify.theme.themes[theme].background}">
    <component :is="layoutC"></component>
  </v-app>
</template>
<script>
import { mapGetters, mapActions } from 'vuex';
import Default from '../layouts/Default.vue';
import Public from '../layouts/Public.vue';
import Dashboard from '../layouts/Dashboard.vue';

export default {
  name: 'App',

  components: {
    'default-layout': Default,
    'public-layout': Public,
    'dashboard-layout': Dashboard,
  },

  data: () => ({
    //
  }),
  computed: {
    theme() {
      return this.$vuetify.theme.dark ? 'dark' : 'light';
    },
    layoutC() {
      return this.layout();
    },
  },
  methods: {
    ...mapGetters('layout', ['layout']),

    ...mapActions('auth', ['refresh']),
  },
  created() {
    this.refresh();
  },
};
</script>
