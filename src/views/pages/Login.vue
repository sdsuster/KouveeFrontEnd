<template>
  <v-layout tag="section" align-center justify-center fill-height row>
    <v-flex lg9 md10>
      <v-card class="ma-12" style="overflow:hidden" elevation="4" :raised="true">
        <v-layout row>
          <v-flex class="py-0" cols="7" style="overflow:hidden" lg7 md6>
            <v-img
              contain
              src="../../assets/login_img.jpg"
              min-height="505"
              min-width="450"
              class
            ></v-img>
          </v-flex>
          <v-flex class="text-center py-8" cols="5" lg5 md6>
            <div class="headline font-weight-light mt-8">MASUK AKUN</div>
            <v-container class="fill-height">
              <v-layout align-center row>
                <v-flex s12 class="pl-6">
                  <v-form>
                    <v-container><v-alert v-if="msg != ''" :type="msgType">
                        {{ msg }}
                      </v-alert>
                      <v-text-field
                        v-model="username"
                        prepend-inner-icon="fas fa-user"
                        label="Username"
                        outlined
                        shaped
                        required
                      ></v-text-field>
                      <v-text-field
                        v-model="password"
                        prepend-inner-icon="fa-lock"
                        :append-icon="show_password ? 'fas fa-eye' : 'fas fa-eye-slash'"
                        :type="show_password ? 'text' : 'password'"
                        name="input-10-1"
                        label="Password"
                        outlined
                        shaped
                        @click:append="show_password = !show_password"
                      ></v-text-field>
                      <v-btn
                        width="100%"
                        large
                        color="secondary"
                        v-on:click="on_login()"
                        class
                      >Masuk</v-btn>
                      <v-row class="my-2" align="center">
                        <v-col cols="4">
                          <hr />
                        </v-col>
                        <v-col cols="4">atau</v-col>
                        <v-col cols="4">
                          <hr />
                        </v-col>
                      </v-row>
                      <v-btn to="/register" width="100%" large class color="secondary"
                      outlined>Daftar</v-btn>
                    </v-container>
                  </v-form>
                </v-flex>
              </v-layout>
            </v-container>
          </v-flex>
        </v-layout>
      </v-card>
    </v-flex>
  </v-layout>
</template>
<style lang="scss" scoped></style>
<script>
import { mapActions } from 'vuex';

export default {
  data: () => ({
    username: '',
    password: '',
    show_password: false,
    msg: '',
    msgType: 'error',
  }),
  name: 'Login',
  methods: {
    ...mapActions('auth', ['login']),
    on_login() {
      const { username } = this;
      const { password } = this;
      this.login({ username, password })
        .then(() => {
          this.$router.push('/dashboard/profile/update');
        })
        .catch((err) => {
          if (err.response.status === 401) {
            this.msgType = 'error';
            this.msg = 'Email Anda belum terverifikasi. Mohon lakukan verifikasi!';
          }
          if (err.response.status === 404) {
            this.msgType = 'error';
            this.msg = 'Username atau password Anda salah!';
          }
        });
    },
  },
};
</script>
