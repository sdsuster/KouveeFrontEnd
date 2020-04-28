<template>
  <v-container v-resize="resize" fluid>
    <v-row>
      <v-col :cols="12">
        <div class="py-4 subtitle text--secondary px-2 header-card">
          Daftar Keranjang
        </div>

        <v-card>
          <v-row align="center" class="px-7">
            <v-text-field
              v-model="filter"
              outlined
              dense
              color="secondary"
              label="Cari.."
              filled
              single-line
              hide-details
              prepend-inner-icon="small fas fa-filter"
              class="small-icon py-4"
              style="max-width:200px"
              clearable
            ></v-text-field>
            <v-spacer></v-spacer>
            <v-btn
              color="error"
              @click="allDelete"
              :loading="isLoadingComputed"
              :disabled="listC.length<=0"
            >
              <v-icon left small>fa-trash</v-icon>Hapus Semua
            </v-btn>
          </v-row>
          <v-divider></v-divider>
          <grid-picker
            :ignoredFieldForFilter="ignoredFieldForFilter"
            :filter="filter"
            v-model="detailProcurementSelected"
            :items="listC"
            :hover="false"
            :height="gridHeight"
            :lg="2"
            :md="3"
            :sm="42"
            :xl="2"
          >
            <template v-slot:card="{item}">
              <v-card outlined shaped>
                <v-img
                  :src="item.product.photoUrl | serverImg"
                  min-height="200"
                  max-height="200"
                  alt="foto profil"
                ></v-img>
                <v-card-text class="px-6">
                  <v-row justify="start">
                    <span class="title ">
                      <b>{{item.product.name}}</b>
                    </span>
                  </v-row>
                  <v-row justify="start">
                    <span class="caption font-weight-light">
                      <b>{{item.product.supplier.name}}</b>
                    </span>
                  </v-row>
                  <v-row justify="start" class="subtitle-1">
                    <span class="error--text">
                      {{item.product.price | price}}
                      <span
                        class="text--secondary caption"
                      >({{item.totalItem}})</span>
                    </span>
                  </v-row>
                  <v-row justify="start" class="caption">
                    <span>
                      Sub Total:
                      <span
                        class="secondary--text"
                      >{{ item.product.price*item.totalItem | price }}</span>
                    </span>
                  </v-row>
                </v-card-text>
              </v-card>
            </template>
          </grid-picker>
        </v-card>
      </v-col>
    </v-row>
    <v-divider></v-divider>
    <v-row class="pa-4" align="center">
      <!-- <span class="caption ml-2 text--secondary flex-shrink-0">
        Menampilkan
        <span class="text--primary font-weight-black">
        {{ elementOffset }} sampai
        <span>{{ elementLimit }}</span>
        dari {{ pagingComputed.total_item }}
        </span> item
      </span>-->
      <v-spacer></v-spacer>
      <span class="mr-2 text--secondary subtitle-2">Total:</span>
      <span class="mr-5 title error--text">{{totalPriceC | price}}</span>
      <v-btn
        class="mr-4"
        color="primary"
        @click="editDialog"
        :disabled="!isDetailProcurementSelectedC"
        :loading="isLoadingComputed"
        icon
        outlined
      >
        <v-icon small>fa-pen</v-icon>
      </v-btn>
      <v-btn
        class="mr-4"
        color="error"
        @click="singleDelete"
        :disabled="!isDetailProcurementSelectedC"
        :loading="isLoadingComputed"
        icon
        outlined
      >
        <v-icon small>fa-trash</v-icon>
      </v-btn>
      <v-dialog v-model="procurementAccDialog" max-width="500" persistent>
        <template v-slot:activator="{on}">
          <v-btn
            color="secondary"
            v-on="on"
            :disabled="listC.length<1"
            :loading="isLoadingComputed"
          >
            <v-icon left small>fa-check</v-icon>Pesan Sekarang
          </v-btn>
        </template>
        <v-card>
          <v-card-title>Pesan Sekarang</v-card-title>
          <v-divider></v-divider>
          <v-card-text class="py-4">
            <v-form v-model="valid">
              <v-autocomplete
                v-model="object.animal"
                :items="animalSearchComputed"
                :search-input.sync="animalSearch"
                :loading="animalSearchLoading"
                :rules="rules.animal"
                return-object
                validate-on-blur
                no-data-text="Hewan tidak ditemukan"
                item-text="name"
                label="Hewan (Cari..)"
                dense
                outlined
              ></v-autocomplete>
              <div v-if="object.animal && !object.animal.user">
                <v-text-field
                  v-model="object.name"
                  outlined
                  :rules="rules.name"
                  dense
                  label="Nama"
                  class
                  :counter="20"
                  style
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
                    @input="showDateMenu = false"
                    color="secondary"
                  ></v-date-picker>
                </v-menu>
                <v-text-field
                  v-model="object.telephone"
                  outlined
                  :rules="rules.telephone"
                  dense
                  label="Telepon"
                  :counter="15"
                  v-mask="telpMask"
                  class
                  style
                ></v-text-field>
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
              </div>
              <v-card v-if="object.animal && object.animal.user" outlined
                class="pa-2 d-flex flex-row align-center"
                width="100%">
                <v-avatar size="60">
                  <v-img :src="object.animal.user.photoUrl | serverImg"></v-img>
                </v-avatar>
                <v-card-text>
                  <div class="text--primary subtitle-1">{{object.animal.user.name}}</div>
                  <div>{{object.animal.user.telephone}}</div>
                </v-card-text>
                <v-card-text>
                  <div class="text-right">{{object.animal.user.birthDate | date}}
                      <v-icon small class="ml-2">fa-calendar-week
                    </v-icon></div>
                </v-card-text>
              </v-card>

            </v-form>
          </v-card-text>
          <v-divider></v-divider>
          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn
              color="warning"
              @click="confirmCart"
              :disabled="!valid"
              outlined
              :loading="isLoadingComputed"
            >Pesan</v-btn>
            <v-btn @click="procurementAccDialog = false" outlined
            :loading="isLoadingComputed">Batal</v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </v-row>
    <v-dialog v-model="addEditDialog" max-width="400" persistent>
      <v-form v-model="valid" ref="form" @submit.prevent="validate">
        <v-card>
          <v-card-title>Ubah Jumlah Produk</v-card-title>
          <v-divider></v-divider>
          <v-card-text class="pt-6">
            <v-text-field
              v-model="object.totalItem"
              outlined
              dense
              label="Jumlah Pengadaan"
              class
              :rules="rules.nItem"
              :prefix="object.unit"
              :counter="18"
              v-money="mask"
            ></v-text-field>
          </v-card-text>
          <v-divider></v-divider>
          <v-card-actions class="px-2 py-2">
            <v-spacer></v-spacer>
            <v-btn
              color="secondary"
              :disabled="!valid"
              @click="save_"
              :loading="isLoadingComputed"
            >Simpan</v-btn>
            <v-btn outlined color="secondary" @click="close_">Tutup</v-btn>
          </v-card-actions>
        </v-card>
      </v-form>
    </v-dialog>
    <v-dialog v-model="deleteDialog" max-width="290" persistent>
      <v-card>
        <v-card-title class="headline">Apakah Anda yakin?</v-card-title>

        <v-card-text>
          {{deleteDialogText}}
          <b
            v-if="deleteState < 0"
          >{{ detailProcurementSelected ? detailProcurementSelected.product.name : '' }}</b>
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>

          <v-btn color="error" text @click="deleteItem" :loading="isLoadingComputed">Yakin</v-btn>

          <v-btn
            color="secondary"
            text
            @click="deleteDialog = false"
            :loading="isLoadingComputed"
          >Batal</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>
<script>
import { mapActions, mapGetters } from 'vuex';
import { VMoney } from 'v-money';
import axios from 'axios';
import GridPicker from './GridPicker.vue';

export default {
  data() {
    return {
      procurementAccDialog: false,
      selected: null,
      detailProcurementSelected: null,
      showDateMenu: false,
      ignoredFieldForFilter: [
        'createdBy',
        'updatedBy',
        'procurement',
        'supplier',
      ],
      filter: '',
      deleteDialog: false,
      items: [],
      telpMask: '###############',
      rules: {
        nItem: [
          (v) => !!v || 'Jumlah pengadaan tidak boleh kosong!',
          (v) => (v && v.length <= 18)
            || 'Jumlah pengadaan tidak boleh lebih dari 18 karakter',
          (v) => (v && parseInt(v, 10) > 0) || 'Jumlah pengadaan harus lebih dari 0',
          (v) => (v && parseInt(v.replace(new RegExp(',', 'g'), ''), 10) <= this.object.product.stock)
            || 'Jumlah produk yang hendak ditambah tidak lebih dari stock',
        ],
        animal: [(v) => !!v || 'Hewan tidak boleh kosong'],
        telephone: [
          (v) => !!v || 'Telephone tidak boleh kosong!',
          (v) => (v && v.length <= 15) || 'Telephone tidak boleh lebih dari 15',
        ],
        address: [
          (v) => !!v || 'Alamat tidak boleh kosong!',
          (v) => (v && v.length <= 150) || 'Alamat tidak boleh lebih dari 150',
        ],
      },
      animalSearch: null,
      animalSearchLoading: false,
      animalList: [],
      searchLoading: false,
      gridHeight: '300px',
      object: {},
      addEditDialog: false,
      editState: -1,
      deleteState: -1,
      mask: {
        precision: 0,
      },
      valid: false,
    };
  },
  components: { GridPicker },
  props: {
    value: {},
    id: Number,
  },
  methods: {
    ...mapActions('productCart', [
      'load',
      'deleteCart',
      'deleteAllCart',
      'updateCart',
      'confirm',
      'setAnimal',
      'setNonCustomer',
    ]),
    ...mapGetters('productCart', [
      'cart',
      'isLoading',
      'totalPrice',
    ]),
    close() {
      this.$emit('abort');
    },
    singleDelete() {
      this.deleteState = -1;
      this.deleteDialog = true;
    },
    allDelete() {
      this.deleteState = 1;
      this.deleteDialog = true;
    },
    fetchAnimal(val) {
      axios
        .get(
          `${'api/animal'}/page?offset=1&limit=20&sortBy=name&orderBy=asc&keyword=${val}`,
        )
        .then((res) => {
          this.animalList = res.data.data;
        })
        .catch(() => {
          // commit('error');
        })
        .finally(() => {
          this.animalSearchLoading = false;
        });
    },
    editDialog() {
      this.object = { ...this.detailProcurementSelected };
      this.editState = 1;
      this.showDialog();
    },
    showDialog() {
      this.addEditDialog = true;
      this.$nextTick(() => {
        this.$refs.form.resetValidation();
      });
    },
    resize() {
      this.gridHeight = `${window.innerHeight - 122 - 130 - 64}px`;
    },
    validate() {
      return this.$refs.form.validate();
    },
    deleteItem() {
      if (this.deleteState < 0) {
        this.deleteCart(this.detailProcurementSelected).then(() => {
          this.deleteDialog = false;
        });
      } else {
        this.deleteAllCart().then(() => {
          this.deleteDialog = false;
        });
      }
    },

    // eslint-disable-next-line no-underscore-dangle
    save_() {
      this.updateCart(this.object).then(() => {
      // eslint-disable-next-line no-underscore-dangle
        this.close_();
      });
    },
    // eslint-disable-next-line no-underscore-dangle
    close_() {
      this.addEditDialog = false;
      this.editState = -1;
      this.object = {};
    },
    confirmCart() {
      this.setAnimal(this.object.animal)
        .then(() => {
          if (this.object.animal.user == null) {
            this.setNonCustomer(this.object).then(() => {
              this.confirm().then(() => {
                this.procurementAccDialog = false;
                this.$emit('confirm');
              });
            });
          } else {
            this.confirm().then(() => {
              this.procurementAccDialog = false;
              this.$emit('confirm');
            });
          }
        })
        .catch(() => {

        });
    },
  },
  computed: {
    listC() {
      return this.cart();
    },
    isProductSelectedC() {
      return this.selected !== null;
    },
    isDetailProcurementSelectedC() {
      return this.detailProcurementSelected !== null;
    },
    totalPriceC() {
      return this.totalPrice();
    },
    isLoadingComputed() {
      return this.isLoading();
    },
    deleteDialogText() {
      return this.deleteState < 0
        ? 'Apakah Anda yakin ingin menghapus pengadaan produk'
        : 'Apakah Anda yakin ingin menghapus semua pengadaan?';
    },
    animalSearchComputed() {
      if (!this.animalList) return [];

      return this.animalList;
    },
  },
  created() {
    this.load();
    this.fetchAnimal('');
  },
  watch: {

    animalSearch(val) {
      if (this.animalSearchLoading) return;

      this.animalSearchLoading = true;
      this.fetchAnimal(val);
    },
  },
  directives: { money: VMoney },
};
</script>
