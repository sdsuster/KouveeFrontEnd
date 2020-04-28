<template>
    <v-form class="pa-4" @submit.prevent="validate" ref="form">
        <h2 class="mb-6">Ganti Kata Sandi</h2>
        <v-row class="pa-0">
            <v-col xl="4" sm="12" md="6">
                <v-alert v-if="alertMsg != ''" :type="alertType">
                    {{ alertMsg }}
                </v-alert>
            </v-col>
        </v-row>
        <v-row class="pa-0">
            <v-col xl="4" sm="12" md="6">
                <v-text-field
                    :rules="rules.oldPass"
                    v-model="oldPass"
                    outlined
                    label="Kata Sandi Lama">
                </v-text-field>
            </v-col>
        </v-row>
        <v-row>
            <v-col xl="4" sm="12" md="6">
                <v-text-field
                    :rules="rules.newPass"
                    v-model="newPass"
                    outlined
                    label="Kata Sandi Baru">
                </v-text-field>
            </v-col>
        </v-row>
        <v-row>
            <v-col xl="4" sm="12" md="6">
                <v-text-field
                    :rules="rules.confirmNewPass"
                    v-model="confirmNewPass"
                    outlined
                    label="Konfirmasi Kata Sandi Baru">
                </v-text-field>
            </v-col>
        </v-row>
        <v-row>
            <v-col xl="4" sm="12" md="6">
                <v-btn :loading="loading"
                type="submit"
                color="secondary"
                min-width="100%"> Simpan</v-btn>
            </v-col>
        </v-row>
    </v-form>
</template>

<script>
import { mapActions } from 'vuex';

export default {
  name: 'ChangePassword',
  data() {
    return {
      loading: false,
      rules: {
        confirmNewPass: [
          (V) => V === this.newPass || 'Konfirmasi kata sandi tidak sesuai',
          (v) => !!v || 'Konfirmasi kata sandi tidak boleh kosong',
        ],
        newPass: [
          (v) => !!v || 'Konfirmasi kata sandi tidak boleh kosong',
          (v) => v.length > 5 || 'Kata sandi minimal 6 karakter.',
        ],
        oldPass: [
          (v) => !!v || 'Kata sandi lama tidak boleh kosong',
        ],
      },
      oldPass: '',
      newPass: '',
      confirmNewPass: '',
      alertType: '',
      alertMsg: '',
    };
  },
  methods: {
    ...mapActions('profile', ['changePassword']),
    validate() {
      if (this.$refs.form.validate() && !this.loading) {
        this.loading = true;
        this.changePassword({
          currentPass: this.oldPass,
          confirmPass: this.confirmNewPass,
          newPass: this.newPass,
        })
          .then((res) => {
            if (res.data.data) {
              this.alertType = 'success';
              this.alertMsg = 'Berhasil mengganti password';
            } else {
              this.alertType = 'error';
              this.alertMsg = 'Gagal mengganti password, password Lama tidak sesuai atau konfirmasi password baru tidak sesuai';
            }
          })
          .finally(() => {
            this.loading = false;
          });
      }
    },
  },
};
</script>
