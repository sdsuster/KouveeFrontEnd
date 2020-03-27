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
                    <v-container>
                      <v-alert v-if="msg != ''" :type="msgType">
                        {{ msg }}
                      </v-alert>
                      <v-text-field
                        v-model="username"
                        prepend-inner-icon="fas fa-user"
                        label="Username"
                        :rules="rules.username"
                        outlined
                        shaped
                        required
                      ></v-text-field>
                      <v-text-field
                        v-model="email"
                        :rules="rules.email"
                        prepend-inner-icon="fas fa-at"
                        label="Email"
                        outlined
                        shaped
                        required
                      ></v-text-field>
                      <v-text-field
                        v-model="password"
                        prepend-inner-icon="fa-lock"
                        :rules="rules.password"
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
                        v-on:click="on_register"
                        :loading="isLoadingC"
                        class
                      >Daftar</v-btn>
                      <v-row class="my-2" align="center">
                        <v-col cols="4">
                          <hr />
                        </v-col>
                        <v-col cols="4">atau</v-col>
                        <v-col cols="4">
                          <hr />
                        </v-col>
                      </v-row>
                      <v-btn
                        :loading="isLoadingC" width="100%" large class color="secondary" to="/login"
                      outlined>Masuk</v-btn>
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
import { mapActions, mapGetters } from 'vuex';

export default {
  data: () => ({
    username: '',
    password: '',
    email: '',
    msg: '',
    msgType: 'error',
    show_password: false,
    rules: {
      username: [
        (v) => !!v || 'Username tidak boleh kosong',
        (v) => v.length >= 6 || 'Username setidaknya harus 6 karakter',
      ],
      email: [
        (v) => !!v || 'Email tidak boleh kosong',
        (v) => /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(v) || 'Email tidak benar',
      ],
      password: [
        (v) => !!v || 'Password tidak boleh kosong',
        (v) => v.length >= 6 || 'Password setidaknya harus 6 karakter',
      ],
    },
  }),
  name: 'Login',
  methods: {
    ...mapActions('auth', ['register']),
    ...mapGetters('auth', ['isLoading']),
    on_register() {
      const { username } = this;
      const { password } = this;
      const { email } = this;
      this.register({ username, password, email })
        .then(() => {
          this.msgType = 'success';
          this.msg = 'Berhasil membuat akun, selanjutnya silahkan lakukan verifikasi email';
        })
        .catch((err) => {
          if (err.response.status === 409) {
            this.msgType = 'error';
            this.msg = 'Email atau Username telah digunakan';
          }
        });
    },
  },
  computed: {
    isLoadingC() {
      return this.isLoading();
    },
  },
};
</script>
