<template>
  <v-app :style="{background: $vuetify.theme.themes[theme].background}">
    <!-- <component :is="layoutC"></component> -->
    <core-app-bar :drawer.sync="drawer"/>
    <core-view/>
  </v-app>
</template>
<script>
import View from '../core.components/FlatView.vue';
import AppBar from '../core.components/FlatAppBar.vue';

export default {
  name: 'App',

  components: {
    'core-view': View,
    'core-app-bar': AppBar,
  },

  data: () => ({
    //
    drawer: true,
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

  },
};
</script>
