<template>
  <v-layout tag="section" align-center justify-center fill-height row>
    <v-card class="pa-2" width="1350" min-height="100%">
      <v-card-text class="title text--primary">
          <v-container style="height: 400px;">
      <v-row
        class="fill-height"
        align-content="center"
        justify="center"
      >
        <v-col
          class="diplay-2 primary--text text-center"
          cols="12"
        >
          About Us
        </v-col>
        <v-col cols="6">
          <v-progress-linear
            class="display-2 primary--text "
            buffer-value="0"
            stream
            rounded
            height="6"
          > </v-progress-linear>
          <h3 class="text-center title">Grup 1 Pengembangan Proyek Perangkat Lunak</h3>
          <h3 class="text-center title">Meet The Team:</h3>
          <v-col cols="3">
          <h3 class="body-2 text-center">-Jovianto</h3>
          </v-col>
          <v-col cols="5">
          <h3 class="body-2 text-center">-Yemima</h3>
          </v-col>
          <v-col cols="7">
          <h1 class="body-2 text-center">-Ivana</h1>
          </v-col>
          <v-col cols="9">
          <h3 class="body-2 text-center">-Nicolas</h3>
          </v-col>
          <v-col cols="11">
          <h3 class="body-2 text-center">-Leon</h3>
          </v-col>
        </v-col>
      </v-row>
    </v-container>
    <v-footer padless>
    <v-col
      class="text-center"
      cols="12"
    >
      {{ new Date().getFullYear() }} <strong>Kouvee-P3L</strong>
    </v-col>
  </v-footer>
      </v-card-text>
    </v-card>
  </v-layout>
</template>
<style lang="scss" scoped></style>
<script>

export default {
  name: 'About',
};
</script>
