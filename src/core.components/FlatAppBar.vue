<template>
  <v-app-bar app :color="$vuetify.theme.dark?'dark':'light'" absolute elevation="3">
    <!-- <v-app-bar-nav-icon></v-app-bar-nav-icon> -->

    <v-toolbar-title>Kouvee</v-toolbar-title>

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
