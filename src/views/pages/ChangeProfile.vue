<template>
    <v-form class="pa-4" @submit.prevent="validate" ref="form">
        <h2 class="mb-6">Ubah Profil</h2>
        <v-row class="pa-0">
          <v-col xl="4" sm="12" md="6">
            <v-file-input
              v-model="selectedImg"
              accept="image/png, image/jpeg"
              placeholder="Upload gambar"
              prepend-icon="fa-camera"
              :rules="rules.img"
              label="Gambar"
              dense
              class="mt-4"
            >
              <template v-slot:append-outer>
                <v-avatar tile size="84" class="mt-n6">
                  <v-img :src="photoUrlComputed" alt="Gambar Produk" />
                </v-avatar>
              </template>
            </v-file-input>
          </v-col>
        </v-row>
        <v-row>
          <v-col xl="4" sm="12" md="6">
            <v-divider></v-divider>
          </v-col>
        </v-row>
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
                    v-model="object.email"
                    disabled
                    outlined
                    label="Email">
                </v-text-field>
            </v-col>
        </v-row>
        <v-row class="pa-0">
            <v-col xl="4" sm="12" md="6">
                <v-text-field
                    v-model="object.username"
                    disabled
                    outlined
                    label="Username">
                </v-text-field>
            </v-col>
        </v-row>
        <v-row class="pa-0">
            <v-col xl="4" sm="12" md="6">
                <v-text-field
                    :rules="rules.name"
                    v-model="object.name"
                    outlined
                    label="Nama">
                </v-text-field>
            </v-col>
        </v-row>
        <v-row class="pa-0">
          <v-menu
            :close-on-content-click="false"
            :nudge-right="40"
            transition="scale-transition"
            offset-y
            max-width="290px"
            min-width="290px"
          >
            <template v-slot:activator="{ on }">
            <v-col xl="4" sm="12" md="6">
              <v-text-field
                outlined
                :rules="rules.birthDate"
                dense
                label="Tanggal Lahir"
                append-icon="far fa-calendar-alt"
                readonly
                :value="object.birthDate"
                v-on="on"
              ></v-text-field>
            </v-col>
            </template>
            <v-date-picker
              locale="id"
              v-model="object.birthDate"
              :max="maxDate"
              @input="showDateMenu = false"
              color="secondary"
            ></v-date-picker>
          </v-menu>
        </v-row>
        <v-row>
            <v-col xl="4" sm="12" md="6">
                <v-text-field
                    :rules="rules.telephone"
                    v-model="object.telephone"
                    outlined
                    label="Telepon">
                </v-text-field>
            </v-col>
        </v-row>
        <v-row>
          <v-col xl="4" sm="12" md="6">
            <v-textarea
              v-model="object.address"
              :rules="rules.address"
              label="Alamat"
              outlined
              dense
              rows="5"
              auto-grow
              :counter="150"
            ></v-textarea>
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
import { mapActions, mapGetters } from 'vuex';
import axios from 'axios';

export default {
  name: 'ChangePassword',
  data() {
    return {
      loading: false,
      selectedImg: null,
      object: {},
      maxDate: new Date().toISOString().substring(0, 10),
      rules: {
        address: [
          (v) => !!v || 'Alamat tidak boleh kosong!',
          (v) => (v && v.length <= 150) || 'Alamat tidak boleh lebih dari 150',
        ],
        birthDate: [
          (v) => !!v || 'Konfirmasi kata sandi tidak boleh kosong',
        ],
        telephone: [
          (v) => !!v || 'Telephone tidak boleh kosong!',
          (v) => (v && v.length <= 15) || 'Telephone tidak boleh lebih dari 15',
        ],
        img: [
        ],
        name: [
          (v) => !!v || 'Kata sandi lama tidak boleh kosong',
          (v) => !!v || 'Konfirmasi kata sandi tidak boleh kosong',
          (v) => (v && v.length <= 20) || 'Kata sandi maksimal 20 karakter.',
        ],
      },
      birthDate: '',
      name: '',
      newPass: '',
      confirmNewPass: '',
      alertType: '',
      alertMsg: '',
    };
  },
  methods: {
    ...mapActions('profile', ['update']),
    ...mapGetters('auth', ['user']),
    ...mapActions('auth', ['getUser', 'refresh']),
    validate() {
      if (this.$refs.form.validate() && !this.loading) {
        this.loading = true;
        this.update(this.object)
          .then((res) => {
            if (res.data.data) {
              if (this.selectedImg == null) {
                this.alertType = 'success';
                this.alertMsg = 'Berhasil mengganti profile';
              } else {
                const formData = new FormData();
                formData.append('file', this.selectedImg);

                axios.post('file/upload/image/user/', formData).then(() => {
                  this.alertType = 'success';
                  this.alertMsg = 'Berhasil mengganti profile';
                  this.selectedImg = null;
                }).catch(() => {
                  this.alertType = 'warning';
                  this.alertMsg = 'Berhasil mengganti data profile, namun gagal mengubah foto profil';
                }).finally(() => {
                  this.refresh();
                });
              }
            } else {
              this.alertType = 'error';
              this.alertMsg = 'Gagal mengganti profile';
            }
          })
          .finally(() => {
            this.loading = false;
          });
      }
    },
  },
  created() {
    this.getUser().then((res) => {
      this.object = res.data.data;
      this.object.birthDate = (new Date(this.object.birthDate)).toISOString().substring(0, 10);
    });
  },
  computed: {
    userC() {
      return this.user();
    },
    photoUrlComputed() {
      if (this.selectedImg) {
        return URL.createObjectURL(this.selectedImg);
      }
      return this.$options.filters.serverImg(this.userC.photoUrl);
    },
  },
};
</script>
