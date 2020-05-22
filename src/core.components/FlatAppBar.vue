<template>
  <v-app-bar app :color="$vuetify.theme.dark?'dark':'light'" absolute elevation="3">
    <!-- <v-app-bar-nav-icon></v-app-bar-nav-icon> -->

    <v-toolbar-title>
      <v-btn link text href="/">Kouvee</v-btn>
    </v-toolbar-title>
    <v-toolbar-items>
      <v-list-item to="/services-status">
        <v-list-item-title>Status Transaksi Layanan</v-list-item-title>
      </v-list-item>
    </v-toolbar-items>
    <v-spacer></v-spacer>

    <!-- <v-btn icon>
          <v-icon>mdi-magnify</v-icon>
        </v-btn>

        <v-btn icon>
          <v-icon>mdi-heart</v-icon>
        </v-btn>

        <v-btn icon>
          <v-icon>mdi-dots-vertical</v-icon>
    </v-btn>-->
    <v-menu open-on-hover bottom offset-y>
      <template v-slot:activator="{ on }">
        <v-btn v-on="on" v-if="userC" class="px-2 mr-6" text>
          <v-list-item-avatar>
            <v-img :src="userC.photoUrl | serverImg"></v-img>
          </v-list-item-avatar>

          <v-list-item-title>{{  userC.name || userC.email }}</v-list-item-title>

          <v-icon right dark>fa fa-caret-down</v-icon>
      </v-btn>
      </template>

      <v-list>
        <v-list-item to="/dashboard/master/animal-size">
          <v-list-item-title>Dashboard</v-list-item-title>
        </v-list-item>
        <v-list-item to="/about">
          <v-list-item-title>Tentang Kami</v-list-item-title>
        </v-list-item>
      </v-list>
    </v-menu>

    <v-btn
      v-on:click="$store.dispatch('layout/TOGLE_THEME')"
      label="Dark Theme"
      style
      class
      icon
    ><v-icon>fa-sun</v-icon>
    </v-btn>
  </v-app-bar>
</template>
<script>
import { mapGetters, mapActions } from 'vuex';

export default {

  methods: {

    ...mapGetters('auth', ['user', 'isAuthorized']),
    ...mapActions('layout', ['TOGLE_THEME']),
    ...mapActions('auth', ['logout']),
  },
  computed: {
    userC() {
      return this.user();
    },
    isAuthorizedC(roleAcess) {
      return this.isAuthorized(roleAcess);
    },
  },
};
</script>
