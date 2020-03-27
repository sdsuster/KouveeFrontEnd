<template>
  <v-layout tag="section" align-center justify-center fill-height row>

    <v-card v-if="done == null">
      <v-card-text>
        <v-progress-circular class="mr-4" v-show="true" indeterminate></v-progress-circular>
        Verifikasi
      </v-card-text>
    </v-card>
    <v-card v-else-if="done == true">
      <v-card-text>Verifikasi telah berhasil. Anda akan dialihkan dalam <b>{{count}} detik</b>

      </v-card-text>
    </v-card>
    <v-card v-else-if="done == false">
      <v-card-text>Verifikasi gagal, token tidak valid.</v-card-text>
    </v-card>
  </v-layout>
</template>
<style lang="scss" scoped></style>
<script>
import { mapActions, mapGetters } from 'vuex';

export default {
  data: () => ({
    count: 5,
    done: null,
  }),
  name: 'Verify',
  methods: {
    ...mapActions('auth', ['verify']),
    ...mapGetters('auth', ['isLoading']),
  },
  created() {
    this.verify(this.$route.params.token)
      .then(() => {
        this.done = true;
        setInterval(() => {
          this.count -= 1;
          if (this.count === 0) {
            this.$router.push('/login');
          }
        }, 1000);
      })
      .catch(() => {
        this.done = false;
      });
  },
};
</script>
