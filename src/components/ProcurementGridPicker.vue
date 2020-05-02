<template>
  <v-container v-resize="resize" fluid>
    <v-row>
      <v-col cols="6" v-if="!isConfirmedC">
        <div class="py-4 px-2 subtitle text--secondary header-card">
          Daftar Produk --
          <b class="text--primary">
            {{ supplierC.name }}
            <span
              class="subtitle-2 font-weight-light"
            >({{ supplierC.telephone }})</span>
          </b>
        </div>
        <v-card :loading="searchLoading">
          <v-toolbar>
            <v-text-field
              v-model="filterProduct"
              outlined
              dense
              color="secondary"
              label="Cari.."
              filled
              single-line
              hide-details
              prepend-inner-icon="small fas fa-filter"
              class="ml-4 small-icon pt-4 pb-4"
              style="max-width:200px;"
              clearable
            ></v-text-field>
            <v-switch v-model="showBelowMinimum" hide-details class="ml-4" color="secondary"
             label="Stok hampir habis"></v-switch>
          </v-toolbar>
          <v-divider></v-divider>
          <grid-picker
            :lg="4"
            :md="6"
            :sm="12"
            :xl="3"
            :ignoredFieldForFilter="ignoredFieldForFilter"
            v-model="selected"
            :items="itemsComputed"
            :height="gridHeight"
            :hover="false"
            :filter="filterProduct"
          >
            <template v-slot:card="{item}">
              <v-hover v-slot:default="{ hover }">
                <v-card draggable @dragstart="drag(item) " @dragend="dragEnd" outlined shaped>
                  <v-img
                    :src="item.photoUrl | serverImg"
                    min-height="200"
                    max-height="200"
                    alt="foto profil"
                  >
                    <v-expand-transition>
                      <div
                        v-if="hover"
                        class="d-flex black white--text v-card--reveal pa-2"
                        style="height: 100%; "
                      >
                        <span class="title">
                          Terjual:
                          <b class="text--light">{{item.totalSold}} {{item.unit}}</b>
                        </span>
                        <span class="subtitle-2">
                          Minimum:
                          <b class="text--light">{{item.minimum}} {{item.unit}}</b>
                        </span>
                      </div>
                    </v-expand-transition>
                  </v-img>
                  <v-card-text class="px-6">
                    <v-row justify="start">
                      <span class="title">
                        <b>{{item.name}}</b>
                      </span>
                    </v-row>
                    <v-row justify="start" class="subtitle-1">
                      <span class="error--text">{{item.price | price}}</span>
                    </v-row>
                    <v-row
                      justify="start"
                      :class="'caption' + (item.stock < item.minimum ? ' warning--text':'')"
                    >
                      Tersisa:
                      <span class="font-weight-bold ml-2">{{ item.stock }}</span>
                    </v-row>
                  </v-card-text>
                </v-card>
              </v-hover>
            </template>
          </grid-picker>
        </v-card>
      </v-col>
      <v-col :cols="isConfirmedC?12:6">
        <div class="py-4 subtitle text--secondary px-2 header-card">
          Daftar Pesanan
          <b class="text--primary" v-if="isConfirmedC">
            -- {{ supplierC.name }}
            <span
              class="subtitle-2 mr-4 font-weight-light"
            >({{ supplierC.telephone }})</span>
            {{procurementC.noPO}}
          </b>
        </div>

        <v-card @dragover="allowDrop" @drop="drop">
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
              :disabled="isConfirmedC"
              :loading="isLoadingComputed"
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
            :lg="isConfirmedC?2:4"
            :md="isConfirmedC?3:6"
            :sm="isConfirmedC?4:12"
            :xl="isConfirmedC?2:3"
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
                    <span class="title">
                      <b>{{item.product.name}}</b>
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
          <v-fade-transition>
            <v-overlay v-if="dragging" absolute opacity=".2" color="secondary" class="headline">
              <v-card outlined class="pa-10" style="opacity:.8">Letakkan Di Sini</v-card>
            </v-overlay>
          </v-fade-transition>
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
      <v-btn
        :disabled="isConfirmedC||!isProductSelectedC "
        class="mr-4"
        color="secondary"
        @click="addDialog"
        :loading="isLoadingComputed"
      >
        <v-icon left small>fa-plus</v-icon>Tambah Pesanan
      </v-btn>
      <v-spacer></v-spacer>
      <span class="mr-2 text--secondary subtitle-2">Total:</span>
      <span class="mr-5 title error--text">{{totalPriceC | price}}</span>
      <v-btn
        class="mr-4"
        color="primary"
        @click="editDialog"
        :disabled="procurementC.noPO||!isDetailProcurementSelectedC"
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
        :disabled="isConfirmedC||!isDetailProcurementSelectedC"
        :loading="isLoadingComputed"
        icon
        outlined
      >
        <v-icon small>fa-trash</v-icon>
      </v-btn>
      <v-btn
        color="secondary"
        @click="downloadDetailMail()"
        v-if="isConfirmedC"
        :loading="isLoadingComputed"
      >
        <v-icon left small>fa-print</v-icon>Cetak Pemesanan
      </v-btn>
      <v-dialog v-model="procurementAccDialog" v-else max-width="300" persistent>
        <template v-slot:activator="{on}">
          <v-btn
            color="secondary"
            @click="save"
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
            <span>
              Sesi mengubah daftar produk yang akan diadakan
              <u>tidak dapat diulang</u>
            </span>
            <div>
              <v-checkbox v-model="downloadNow" label="Cetak Surat Pemesanan"></v-checkbox>
            </div>
          </v-card-text>
          <v-divider></v-divider>
          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn
              color="warning"
              @click="confirmProcurement"
              outlined
              :loading="isLoadingComputed"
            >Yakin</v-btn>
            <v-btn @click="procurementAccDialog = false" outlined
            :loading="isLoadingComputed">Batal</v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </v-row>
    <v-dialog v-model="addEditDialog" max-width="400" persistent>
      <v-form v-model="valid" ref="form" @submit.prevent="validate">
        <v-card>
          <v-card-title>{{ dialogTitleC }}</v-card-title>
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
<style lang="css" scoped>
.v-card--reveal {
  flex-direction: column;
  align-items: flex-start;
  bottom: 0;
  justify-content: center;
  opacity: 0.8;
  position: absolute;
  width: 100%;
}
</style>
<script>
import axios from 'axios';
import { mapActions, mapGetters } from 'vuex';
import { VMoney } from 'v-money';
import GridPicker from './GridPicker.vue';

export default {
  data() {
    return {
      showBelowMinimum: false,
      downloadNow: false,
      procurementAccDialog: false,
      selected: null,
      detailProcurementSelected: null,
      ignoredFieldForFilter: [
        'createdBy',
        'updatedBy',
        'procurement',
        'supplier',
      ],
      filterProduct: '',
      filter: '',
      deleteDialog: false,
      items: [],
      rules: {
        nItem: [
          (v) => !!v || 'Jumlah pengadaan tidak boleh kosong!',
          (v) => (v && v.length <= 18)
            || 'Jumlah pengadaan tidak boleh lebih dari 18 karakter',
          (v) => (v && parseInt(v, 32) > 0) || 'Jumlah pengadaan harus lebih dari 0',
        ],
      },
      searchLoading: false,
      paging: {},
      dragging: false,
      gridHeight: '300px',
      object: {},
      objectBuf: {},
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
    ...mapActions('detailProcurement', [
      'all',
      'add',
      'update',
      'delete',
      'deleteAll',
      'confirm',
      'downloadDetailMail',
    ]),
    ...mapGetters('detailProcurement', [
      'supplier',
      'list',
      'totalPrice',
      'isLoading',
      'procurement',
    ]),
    close() {
      this.$emit('abort');
    },
    save() {
      this.$emit('input', this.selected);
      this.$emit('select', this.selected);
    },
    singleDelete() {
      this.deleteState = -1;
      this.deleteDialog = true;
    },
    allDelete() {
      this.deleteState = 1;
      this.deleteDialog = true;
    },
    fetchProduct(val) {
      if (this.searchLoading) return;
      this.searchLoading = true;
      axios
        .get(`api/product/supplier/page?supplier=${val}`)
        .then((res) => {
          this.items = res.data.data;
          this.paging = res.data.paging;
        })
        .catch(() => {
          // commit('error');
        })
        .finally(() => {
          this.searchLoading = false;
        });
    },
    allowDrop(ev) {
      ev.preventDefault();
    },
    drag(ev) {
      this.dragging = true;
      this.objectBuf = ev;
    },
    dragEnd() {
      this.dragging = false;
      this.editState = -1;
    },
    drop() {
      this.object.product = { ...this.objectBuf };
      this.showDialog();
    },
    addDialog() {
      this.object.product = { ...this.selected };
      this.showDialog();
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
        this.delete(this.detailProcurementSelected).then(() => {
          this.deleteDialog = false;
        });
      } else {
        this.deleteAll().then(() => {
          this.deleteDialog = false;
        });
      }
    },

    // eslint-disable-next-line no-underscore-dangle
    save_() {
      if (this.editState < 0) {
        this.add(this.object).then(() => {
          // eslint-disable-next-line no-underscore-dangle
          this.close_();
        });
      } else {
        this.update(this.object).then(() => {
          // eslint-disable-next-line no-underscore-dangle
          this.close_();
        });
      }
    },
    // eslint-disable-next-line no-underscore-dangle
    close_() {
      this.addEditDialog = false;
      this.editState = -1;
      this.object = {};
    },
    confirmProcurement() {
      this.confirm().then(() => {
        if (this.downloadNow) {
          this.downloadDetailMail().finally(() => {
            this.downloadNow = false;
          });
        }
        this.procurementAccDialog = false;
        this.$emit('confirm');
      });
    },
  },
  computed: {
    itemsComputed() {
      if (this.showBelowMinimum) {
        return this.items.filter((v) => v.stock < v.minimum);
      }
      return this.items;
    },
    supplierC() {
      return this.supplier();
    },
    listC() {
      return this.list();
    },
    dialogTitleC() {
      return this.editState > -1 ? 'Ubah jumlah pengadaan' : 'Tambah poduk';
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
    procurementC() {
      return this.procurement();
    },
    isConfirmedC() {
      return this.procurementC.noPO != null && this.procurement.noPO !== '';
    },
  },
  watch: {
    id(val) {
      if (typeof val === 'number' && this.id > 0) {
        this.all(val);
      }
    },
    supplierC(val) {
      if (val != null || val !== undefined) {
        this.fetchProduct(val.id);
      }
    },
  },
  created() {
    // this.fetchUser('');
    if (typeof this.id === 'number' && this.id > 0) {
      this.all(this.id);
    }
    // axios.get('http://localhost:8080/kouvee/api/report', { responseType: 'arraybuffer' }).then((res) => {
    //   const blob = new Blob([res.data], { type: 'application/pdf' });
    //   const url = window.URL.createObjectURL(blob);

    //   const link = document.createElement('a');
    //   link.href = url;
    //   link.setAttribute('download', 'file.pdf');
    //   document.body.appendChild(link);
    //   link.click();
    // });
  },
  directives: { money: VMoney },
};
</script>
