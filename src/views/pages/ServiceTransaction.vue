<template>
  <v-container ref="dashboard_drawer" tag="section" style="min-height:100%" fluid>
    <v-stepper v-model="step">
      <v-stepper-header>
        <v-stepper-step
          color="secondary"
          edit-icon="fa-pen"
          :editable="stepperC > 1"
          :complete="stepperC > 1"
          step="1"
          style
          class
          id
        >Pilih Hewan</v-stepper-step>
        <v-divider></v-divider>
        <v-stepper-step
          color="secondary"
          edit-icon="fa-pen"
          :editable="stepperC >= 2"
          :complete="stepperC >= 2"
          step="2"
          style
          class
          id
        >Data Kustomer</v-stepper-step>
        <v-divider></v-divider>
        <v-stepper-step color="secondary" :editable="stepperC > 2"
          edit-icon="fa-pen"
          :complete="stepperC>2" step="3">
          Isi Keranjang</v-stepper-step>
        <v-divider></v-divider>
        <v-stepper-step color="secondary" step="4">Konfirmasi</v-stepper-step>
      </v-stepper-header>

      <v-stepper-items>
        <v-stepper-content step="1">
          <v-card class="mb-6">
            <AnimalTable v-model="selected" :offsetY="200" />
          </v-card>
          <v-row class="px-4">
            <v-spacer></v-spacer>

            <v-btn color="secondary" @click="setAnimalAction" :disabled="selected.length==0" text>
              Selanjutnya
              <v-icon right>fa-arrow-right</v-icon>
            </v-btn>
          </v-row>
        </v-stepper-content>

        <v-stepper-content step="2">
          <v-card class="mb-12" outlined tile>
            <v-card-text>
              <v-row>
                <v-col cols="12" lg="6" md="6" sm="12" xl="6">
                  <v-card outlined class="px-10 py-6" style="height:100%"
                  :disabled="(animalUserC == null || animalUserC == undefined)">
                    <v-row justify="center">
                      <div
                        class="pa-4"
                        style="border:solid 1px; border-radius:50%; width: 80px; height: 80px"
                      >
                        <v-icon x-large style="margin-top:2px">fa-user-tag</v-icon>
                      </div>
                    </v-row>
                    <v-row justify="center" class="mt-2 body-1">Area Member</v-row>
                    <v-row>
                      <v-card-text>
                        <v-form class="mt-6">
                          <v-text-field dense label="Member" outlined></v-text-field>
                        </v-form>
                      </v-card-text>
                      <v-card v-if="animalUserC" outlined
                       class="ma-4 pa-2 d-flex flex-row align-center"
                      width="100%">
                        <v-avatar size="60">
                          <v-img :src="animalUserC.photoUrl | serverImg"></v-img>
                        </v-avatar>
                        <v-card-text>
                          <div class="text--primary subtitle-1">{{animalUserC.name}}</div>
                          <div>{{animalUserC.telephone}}</div>
                        </v-card-text>
                        <v-card-text>
                          <div class="text-right">{{animalUserC.birthDate | date}}
                             <v-icon small class="ml-2">fa-calendar-week
                            </v-icon></div>
                        </v-card-text>
                      </v-card>
                    </v-row>
                  </v-card>
                </v-col>
                <v-col cols="12" lg="6" md="6" sm="12" xl="6">
                  <v-card outlined class="px-10 py-6"
                  :disabled="!(animalUserC == null || animalUserC == undefined)">
                    <v-row justify="center">
                      <div
                        class="pa-4"
                        style="border:solid 1px; border-radius:50%; width: 80px; height: 80px"
                      >
                        <v-icon x-large style="margin-top:2px; margin-left:5px">fa-user</v-icon>
                      </div>
                    </v-row>
                    <v-row justify="center" class="mt-2 body-1">Area Non Member</v-row>
                    <v-card-text>
                      <v-form v-model="valid" class="mt-6" ref="form" @submit.prevent="validate">
                        <v-text-field
                          v-model="object.name"
                          dense
                          label="Nama"
                          :rules="rules.name"
                          counter="20"
                          style
                          outlined
                        ></v-text-field>
                        <v-text-field
                          v-model="object.telephone"
                          dense
                          label="Telepon"
                          v-mask="telpMask"
                          :rules="rules.telephone"
                          counter="18"
                          style
                          outlined
                        ></v-text-field>
                        <v-menu
                          :close-on-content-click="false"
                          v-model="showDateMenu"
                          :nudge-right="40"
                          transition="scale-transition"
                          offset-y
                          max-width="290px"
                          min-width="290px"
                        >
                          <template v-slot:activator="{ on }">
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
                          </template>
                          <v-date-picker
                            locale="id"
                            v-model="object.birthDate"
                            :max="maxDate"
                            @input="showDateMenu = false"
                            color="secondary"
                          ></v-date-picker>
                        </v-menu>
                        <v-textarea
                          label="Alamat"
                          outlined
                          dense
                          rows="5"
                          v-model="object.address"
                          auto-grow
                          :counter="150"
                          :rules="rules.address"
                          id
                        ></v-textarea>
                      </v-form>
                    </v-card-text>
                  </v-card>
                </v-col>
              </v-row>
              <v-alert
                dense
                type="info"
                v-if="!(animalUserC == null || animalUserC == undefined)"
              >
                Hewan tersebut sudah ada  <strong>pemiliknya</strong>
                sehingga otomatis menjadi kustomer pada belanja kali ini
              </v-alert>
            </v-card-text>
          </v-card>

          <v-row class="px-4">
            <v-btn color="secondary" @click="stepper = 2" text>
              <v-icon left>fa-arrow-left</v-icon>Kembali
            </v-btn>

            <v-spacer></v-spacer>

            <v-btn color="secondary" @click="setNonCustomerAction" :disabled="!valid" text>
              Selanjutnya
              <v-icon right>fa-arrow-right</v-icon>
            </v-btn>
          </v-row>
        </v-stepper-content>

        <v-stepper-content step="3">
          <v-card class="mb-6">
            <ServiceTransactionServiceList :offsetY="200" :animalId="animalC.id"/>
          </v-card>
          <v-row class="px-4">
            <v-spacer></v-spacer>

            <v-btn color="secondary" @click="goLastStep" :disabled="cartCounterC<=0" text>
              Selanjutnya
              <v-icon right>fa-arrow-right</v-icon>
            </v-btn>
          </v-row>
        </v-stepper-content>
        <v-stepper-content step="4">
          <v-card class="mb-6">
            <v-row class="pa-4" no-gutters>
              <v-col cols="12" md="8" xl="9" lg="8" sm="12">
                <ServiceList :offsetY="200" />
              </v-col>
              <v-col cols="12" md="4" xl="3" lg="4" sm="12" class="pt-3">
                <v-card>
                  <v-card-title>Rincian</v-card-title>
                  <v-divider></v-divider>
                  <v-card-text class="d-flex flex-column align-center">
                    <v-avatar size="70">
                      <v-img  :src="photoImgC"></v-img>

                    </v-avatar>
                    <span class="mt-2 text--primary subtitle-1">{{ customerC.name }}</span>
                    <span class="caption">{{customerC.telephone}}</span>
                  </v-card-text>
                  <v-divider></v-divider>
                  <v-card-text class="d-flex flex-column">
                    <span class="mt-2 subtitle-2">
                      Tanggal Lahir :
                      <span class="text--primary">{{ customerC.birthDate | date }}</span>
                    </span>
                    <span class="mt-2 subtitle-2  text-truncate d-inline-block"
                      style="max-height:28px;">
                      Alamat :
                      <span class="text--primary">{{ customerC.address }}</span>
                    </span>
                  </v-card-text>
                  <v-divider></v-divider>
                  <v-card-text class="d-flex flex-column">
                    <span class="mt-2 subtitle-2">
                      Nama Hewan :
                      <span class="text--primary">{{ animalC.name }}</span>
                    </span>
                    <span class="mt-2 subtitle-2  text-truncate d-inline-block"
                      style="max-height:28px;">
                      Jenis - Ukuran :
                      <span class="text--primary">
                        {{ animalC.type.name }} - {{ animalC.size.name }}</span>
                    </span>
                  </v-card-text>
                  <v-divider></v-divider>
                  <v-card-text class="d-flex flex-column">
                    <v-row>
                      <v-col>Total</v-col>
                      <v-spacer></v-spacer>
                      <v-col class="error--text title text-right">{{ totalPriceC | price }}</v-col>
                    </v-row>
                    <v-btn color="secondary" @click="confirm">
                      <v-icon left small>fa-shopping-basket</v-icon>
                    Lakukan Transaksi</v-btn>
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>
          </v-card>
        </v-stepper-content>
      </v-stepper-items>
    </v-stepper>
  </v-container>
</template>

<style lang="css" scoped>
.small-textfield {
  max-width: 60px;
}
.select-n-item {
  max-width: 60px;
  max-height: 38px;
}
</style>

<script>
import { mapActions, mapGetters } from 'vuex';
import AnimalTable from '../../components/AnimalTable.vue';
import ServiceList from '../../components/ServiceCartList.vue';
import ServiceTransactionServiceList from './ServiceTransactionServiceList.vue';

export default {
  components: { AnimalTable, ServiceTransactionServiceList, ServiceList },
  data() {
    return {
      selected: [],
      valid: false,
      step: 1,
      maxDate: new Date().toISOString().substring(0, 10),
      showDateMenu: false,
      object: {},
      rules: {
        name: [
          (v) => !!v || 'Nama tidak boleh kosong!',
          (v) => (v && v.length <= 20) || 'Nama tidak boleh lebih dari 20',
        ],
        page: [(v) => v && v <= this.pagingComputed.total_page],
        telp: [
          (v) => !!v || 'Telepon tidak boleh kosong',
          (v) => (!!v && v.length <= 15) || 'Telepon tidak boleh lebih dari 15',
        ],
        type: [(v) => !!v || 'Tipe hewan tidak boleh kosong'],
        size: [(v) => !!v || 'Ukuran hewan tidak boleh kosong'],
        birthDate: [(v) => !!v || 'Tanggal lahir tidak boleh kosong'],
        telephone: [(v) => !!v || 'Telephone tidak boleh kosong'],

        address: [
          (v) => !!v || 'Alamat tidak boleh kosong!',
          (v) => (v && v.length <= 150) || 'Alamat tidak boleh lebih dari 150',
        ],
      },
      telpMask: '###############',
    };
  },
  methods: {
    ...mapActions('serviceCart', [
      'add',
      'delete',
      'setAnimal',
      'load',
      'setNonCustomer',
      'goLastStep',
      'confirm',
    ]),
    ...mapGetters('serviceCart', [
      'cart',
      'totalItemSelect',
      'isLoading',
      'stepper',
      'animalUser',
      'animal',
      'customer',
      'totalPrice',
    ]),
    setAnimalAction() {
      this.setAnimal(this.selected[0])
        .then(() => {
          this.step = this.stepperC;
        });
    },
    validate() {
      return this.$refs.form.validate();
    },
    setNonCustomerAction() {
      this.setNonCustomer(this.object);
    },
  },
  computed: {
    stepperC() {
      return this.stepper();
    },
    animalUserC() {
      return this.animalUser();
    },
    cartCounterC() {
      const list = this.cart();
      return list ? list.length : 0;
    },
    customerC() {
      return this.customer();
    },
    animalC() {
      return this.animal();
    },
    totalPriceC() {
      return this.totalPrice();
    },
    photoImgC() {
      return this.customerC.photoUrl ? this.$options.filters.serverImg(this.customerC.photoUrl) : 'https://intra.lipi.go.id/public/uploads/foto/default/women.jpg';
    },
  },
  watch: {
    stepperC(val) {
      this.step = val;
    },
    customerC(v) {
      this.object = v;
    },
  },
  beforeUpdate() {
    this.localSelectedPage = this.limitComputed;
  },
  created() {
    this.load();
  },
};
</script>
