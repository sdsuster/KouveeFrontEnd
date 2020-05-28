<template>
  <v-container v-resize="resize" fluid>
    <v-row>
      <v-col :cols="12">
        <div class="py-4 subtitle text--secondary px-2 header-card">
          Daftar Transaksi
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
          </v-row>
          <v-divider></v-divider>
          <grid-picker
            :ignoredFieldForFilter="ignoredFieldForFilter"
            :filter="filter"
            v-model="detailProcurementSelected"
            :items="itemC.detailProductTransactionList"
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
          (v) => (v && (parseInt(v.replace(new RegExp(',', 'g'), ''), 10) - this.nn) <= this.object.product.stock)
            || `Jumlah produk yang hendak ditambah tidak lebih dari stock (${this.object.product.stock + this.nn})`,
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
      val: this.value,
      animalSearch: null,
      animalSearchLoading: false,
      animalList: [],
      searchLoading: false,
      gridHeight: '300px',
      object: {},
      addEditDialog: false,
      editState: -1,
      deleteState: -1,
      nn: 0,
      mask: {
        precision: 0,
      },
      valid: false,
    };
  },

  components: { GridPicker },
  props: {
    value: {
      type: Object,
      default: () => {},
    },
    id: Number,
  },
  methods: {
    ...mapActions('productCart', [
      'load',
      'deleteCart',
      'deleteAllCart',
      'updateCart',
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
      this.object = { ...this.detailProcurementSelected };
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
      this.nn = this.object.totalItem;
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
      axios.delete(`api/transaction/product/detail/${this.object.id}`).then((res) => {
      // eslint-disable-next-line no-underscore-dangle
        this.val = res.data.data;
        this.deleteDialog = false;
      });
    },

    // eslint-disable-next-line no-underscore-dangle
    save_() {
      axios.put(`api/transaction/product/detail/${this.object.id}?to=${this.object.totalItem}`).then((res) => {
      // eslint-disable-next-line no-underscore-dangle
        this.close_();
        this.val = res.data.data;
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
      return this.val.total;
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
    itemC() {
      return this.val;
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
