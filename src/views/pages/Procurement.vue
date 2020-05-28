<template>
  <v-container ref="dashboard_drawer" tag="section" style="min-height:100%" v-resize="resize" fluid>
    <v-data-table
      :headers="headers"
      :items="data"

      item-key="id"
      class="elevation-2 px-2"
      :items-per-page="100"
      fixed-header
      :sort-by="sortByComputed"
      hide-default-footer
      must-sort
      :search="filter"
      @update:options="optionChanged"
      :height="tableHeight"
      :loading="isLoadingComputed"
    >
      <template v-slot:top>
        <v-toolbar flat>
          <v-toolbar-title>Pengadaan</v-toolbar-title>
          <v-btn icon :loading="isLoadingComputed" @click="all()" class="ml-4">
            <v-icon small>fa-sync</v-icon>
          </v-btn>
          <v-text-field
            v-model="filter"
            outlined
            dense
            color="secondary"
            label="Filter"
            filled

            single-line
            hide-details
            prepend-inner-icon="small fas fa-filter"
            class="ml-6 small-icon"
            style="max-width:200px"
          ></v-text-field>

          <v-spacer></v-spacer>
          <v-scale-transition origin="center center">
            <v-btn
              v-show="isSelectedComputed"
              color="error"
              class="mr-2"
              @click="deleteMultipleCall"
            >
              <v-icon small left>fa-trash</v-icon>
              Hapus ({{ selected.length }})
            </v-btn>
          </v-scale-transition>
          <v-btn @click="showAdd" color="secondary">
            <v-icon left small>fa-plus</v-icon>Tambah Data
          </v-btn>
          <v-dialog v-model="showDialog" max-width="500px" persistent>
            <v-form v-model="valid" ref="form" @submit.prevent="validate">
              <v-card>
                <v-card-title>
                  <span class="headline">{{ formTitle }}</span>
                </v-card-title>
                <v-divider></v-divider>

                <v-card-text class="pt-4">
                  <v-autocomplete
                    v-model="object.supplier"
                    :items="supplierSearchComputed"
                    :search-input.sync="supplierSearch"
                    :loading="supplierSearchLoading"
                    :rules="rules.supplier"
                    return-object
                    validate-on-blur
                    no-data-text="Supplier tidak ditemukan"
                    item-text="name"
                    label="Supplier (Cari..)"
                    dense
                    outlined
                  ></v-autocomplete>
                </v-card-text>
                <v-divider></v-divider>

                <v-card-actions class="px-4 py-2">
                  <div v-if="editState >= 0">
                    <v-icon small>fa-clock</v-icon>
                    <span class="ml-2 caption">
                      <span class="text--secondary">Dibuat:</span>
                      <span class="font-weight-bold">{{ object.created | date }}</span>
                      - {{ object.createdBy }}
                    </span>
                  </div>
                  <v-spacer></v-spacer>
                  <v-btn
                    color="secondary"
                    :disabled="!valid"
                    @click="save"
                    :loading="isLoadingComputed"
                    type="submit"
                  >Simpan</v-btn>
                  <v-btn
                    color="secondary"
                    outlined
                    @click="close"
                    :loading="isLoadingComputed"
                    style
                  >Batal</v-btn>
                </v-card-actions>
              </v-card>
            </v-form>
          </v-dialog>
        </v-toolbar>
      </template>
      <template v-slot:item.name="{ item }">
        <v-layout align-baseline row justify-space-between class="px-3">
          <span>{{item.name}}</span>
          <v-chip v-if="item.acted" :color="getColor(item.acted)" small class="ma-2" label>
            <v-icon small left>fa-tag</v-icon>
            {{ getLabel(item.acted) }}
          </v-chip>
        </v-layout>
      </template>
      <template v-slot:item.done="{ item }">
        <v-simple-checkbox v-model="item.done" disabled></v-simple-checkbox>
      </template>
      <template v-slot:item.noPO="{ item }">
        <span
          :class="item.noPO? 'font-weight-bold':'error--text'"
          style
        >{{item.noPO || 'Belum Rilis'}}</span>
      </template>
      <template v-slot:item.total="{ item }">
        <span v-if="item.noPO">{{item.total | price}}</span>
        <span v-else>-</span>
      </template>
      <template v-slot:item.totalProduct="{ item }">
        <span v-if="item.noPO">{{item.totalProduct}}</span>
        <span v-else>-</span>
      </template>
      <template v-slot:item.created="{ item }">
        <div class="py-2">
          <div>
            <v-icon small>far fa-clock</v-icon>
            <span class="mx-2 font-weight-normal">{{ item.created | time}}</span>
            <b class="font-weight-black">WIB</b>
          </div>
          <div class="font-weight-medium grey--text caption">{{ item.created | date}}</div>
        </div>
      </template>
      <template v-slot:item.action="{ item }">
        <div v-if="item.noPO">
          <v-icon small class="mr-2" @click="editItem(item)">fa-eye</v-icon>
          <v-tooltip top color="secondary">
            <template v-slot:activator="{on}">
              <v-icon
                v-on="on"
                small
                class="mr-2"
                @click="showSetDoneDialog(item)"
                :disabled="item.done"
              >fa-clipboard-check</v-icon>
            </template>
            Produk Sudah Datang?
          </v-tooltip>
        </div>
        <div v-else>
          <v-icon small class="mr-2" @click="editItem(item)">fa-pencil-alt</v-icon>
          <v-icon small @click="showDeleteDialog(item)">fa-trash-alt</v-icon>
        </div>
      </template>
    </v-data-table>
    <v-footer color="transparent" class="px-0">
      <v-container fluid class="pa-0">
        <v-layout justify-end>
          <v-flex align-self-center>
            <span class="text--secondary caption pa-2">
              Menampilkan
              <span class="text--primary font-weight-black">
                {{ elementOffset }} sampai
                <span>{{ elementLimit }}</span>
                dari {{ pagingComputed.total_item }}
              </span> item
            </span>
          </v-flex>
          <v-spacer></v-spacer>
          <v-card class="d-inline-flex pa-2 align-center">
            <v-flex d-flex align-center class="flex-shrink-1">
              <span class="caption text--secondary ml-2 mr-4">Jumlah:</span>
              <v-select
                :items="totalItemSelectComputed"
                v-model="localSelectedPage"
                class="select-n-item"
                single-line
                label
                @change="pageSizeChanged"
                dense
                height="32"
              ></v-select>
            </v-flex>
            <v-flex grow>
              <v-container fluid>
                <v-pagination
                  v-model="pagingComputed.page"
                  :length="pagingComputed.total_page"
                  :total-visible="7"
                  :value="pagingComputed.page"
                  class
                  style
                  @input="goto"
                ></v-pagination>
              </v-container>
            </v-flex>
            <v-divider vertical></v-divider>
            <v-flex d-flex align-center shrink>
              <span class="caption mx-2 text--secondary">Hal:</span>
              <v-text-field
                v-model="tempPageNo"
                color="light"
                :rules="rules.page"
                full-width
                class="small-textfield flex-shrink-0"
                outlined
                filled
                dense
                @keyup.enter.native="onGotoField"
                single-line
                v-mask="pageMask"
                hide-details
              ></v-text-field>
              <span class="caption ml-2 text--secondary flex-shrink-0">
                dari
                <span
                  class="body-2 font-weight-black text--primary mr-2 flex-shrink-0"
                >{{ pagingComputed.total_page }}</span>
              </span>
            </v-flex>
          </v-card>
        </v-layout>
      </v-container>
    </v-footer>

    <v-dialog v-model="deleteDialog" max-width="290" persistent>
      <v-card>
        <v-card-title class="headline">Apakah Anda yakin?</v-card-title>

        <v-card-text>
          Apakah Anda yakin ingin menghapus item
          <b v-if="editState != -2">{{ object.name }}</b>
          <b v-else-if="selected[0]">{{ selected[0].name }}, ...</b>
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>

          <v-btn color="error" text @click="deleteItem" :loading="isLoadingComputed">Yakin</v-btn>

          <v-btn color="secondary" text @click="close" :loading="isLoadingComputed">Batal</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog
      v-model="procurementEditDialog"
      fullscreen
      hide-overlay
      transition="dialog-bottom-transition"
    >
      <v-card :color="$vuetify.theme.dark?'rgb(18, 18, 18)':''">
        <v-toolbar color="secondary">
          <v-toolbar-title class="white--text">Pengadaan</v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn icon dark @click="procurementEditDialog = false">
            <v-icon>fa-times</v-icon>
          </v-btn>
        </v-toolbar>
        <ProductGridPicker :id="procurementId" v-on:confirm="this.all"/>
      </v-card>
    </v-dialog>
    <v-dialog v-model="setDoneDialog" max-width="400" persistent>
      <v-card>
        <v-card-title>Konfirmasi kedatangan</v-card-title>
        <v-divider></v-divider>
        <v-card-text class="py-4">
          Produk yang dipesan sudah tiba? mohon masukan konfirmasi.
          <div class="mt-3 caption">
            Masukan no PO:
            <span class="secondary--text subtitle-2">
              <u>{{object.noPO}}</u>
            </span>
          </div>
          <v-text-field
            v-model="object.noPOBuf"
            class="mt-4"
            hide-details
            label="No  PO"
            outlined
            dense
          ></v-text-field>
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn
            color="secondary"
            @click="setDoneAction"
            :disabled="object.noPO != object.noPOBuf"
          >OK</v-btn>
          <v-btn color="secondary" @click="closeSetDoneDialog" outlined>Batal</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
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
import axios from 'axios';
import { VMoney } from 'v-money';
import ProductGridPicker from '../../components/ProcurementGridPicker.vue';

const supplierEndpoint = 'api/supplier';

export default {
  components: {
    ProductGridPicker,
  },
  data() {
    return {
      setDoneDialog: false,
      procurementId: -1,
      procurementEditDialog: false,
      valid: false,
      supplierSearch: null,
      supplierSearchLoading: false,
      selectedImage: null,
      rules: {
        supplier: [(v) => v != null || 'Supplier tidak boleh kosong!'],
      },
      deleteIndex: -1,
      filter: '',
      deleteDialog: false,
      localSelectedPage: 0,
      tempPageNo: 0,
      pageMask: '####',
      object: {},
      showDialog: false,
      editState: -1,
      editText: '',
      expanded: [],
      singleExpand: false,
      selected: [],
      tableHeight: 300,
      headers: [
        {
          text: 'No. PO',
          align: 'start',
          value: 'noPO',
        },
        {
          text: 'Supplier',
          value: 'supplier.name',
        },
        {
          text: 'Harga',
          value: 'total',
          sortable: false,
        },
        {
          text: 'Total Produk',
          value: 'totalProduct',
          sortable: false,
        },
        {
          text: 'Ketibaan',
          value: 'done',
          align: 'center',
        },
        { text: 'Dibuat tanggal', value: 'created' },
        { text: 'Aksi', value: 'action', sortable: false },
        // { text: 'Iron (%)', value: 'iron' },
        // { text: '', value: 'data-table-expand' },
      ],
      supplierList: [],
      selectedSupplier: null,
      priceMask: {
        precision: 0,
      },
    };
  },
  methods: {
    ...mapActions('procurement', [
      'add',
      'changeLimit',
      'goto',
      'update',
      'delete',
      'option',
      'keywordChanged',
      'all',
      'deleteMultiple',
      'setDone',
    ]),
    ...mapGetters('procurement', [
      'list',
      'paging',
      'totalItemSelect',
      'isLoading',
      'limit',
      'totalItem',
      'sortBy',
    ]),
    resize() {
      this.tableHeight = window.innerHeight - 122 - 80 - 64;
    },
    save() {
      if (this.validate()) {
        if (this.editState >= 0) {
          if (this.selectedImage != null) {
            this.object.photoUrl = this.selectedImage;
          }
          this.update({ index: this.editState, data: this.object }).then(() => {
            this.close();
          });
        } else {
          if (this.selectedImage != null) {
            this.object.photoUrl = this.selectedImage;
          }
          this.add(this.object).then(() => {
            this.close();
          });
        }
      }
    },
    getColor(val) {
      return val === 'created' ? 'success' : 'info';
    },
    getLabel(val) {
      return val === 'created' ? 'Baru!' : 'Berubah!';
    },
    pageSizeChanged(val) {
      this.changeLimit(val);
    },
    editItem(item) {
      this.procurementId = item.id;
      this.procurementEditDialog = true;
    },
    showSetDoneDialog(item) {
      this.editState = this.data.indexOf(item);
      this.object = item;
      this.setDoneDialog = true;
    },
    deleteItem() {
      if (this.editState === -2) {
        this.deleteMultiple(this.selected).then(() => {
          this.close();
          this.selected.splice(0, this.selected.length);
        });
      } else {
        this.delete({ index: this.deleteIndex, data: this.object }).then(() => {
          this.close();
        });
      }
    },
    showDeleteDialog(item) {
      this.deleteIndex = this.data.indexOf(item);
      this.object = { ...item };
      this.deleteDialog = true;
    },
    close() {
      this.showDialog = false;
      this.deleteDialog = false;
      this.supplierSearch = null;
      this.selectedImage = null;
      setTimeout(() => {
        this.object = {};
        this.editState = -1;
      }, 300);
    },
    validate() {
      return this.$refs.form.validate();
    },
    optionChanged(val) {
      this.option(val);
    },
    deleteMultipleCall() {
      this.editState = -2;
      this.deleteDialog = true;
    },
    showAdd() {
      this.showDialog = true;
      setTimeout(() => {
        this.$refs.form.resetValidation();
      }, 10);
    },
    onGotoField() {
      if (this.pagingComputed.total_page >= this.tempPageNo) {
        this.goto(this.tempPageNo);
      }
    },
    setDoneAction() {
      this.setDone({ index: this.editState, data: this.object }).then(() => {
        this.closeSetDoneDialog();
      });
    },

    fetchSupplier(val) {
      axios
        .get(
          `${supplierEndpoint}/page?offset=1&limit=10&sortBy=name&orderBy=asc&keyword=${val}`,
        )
        .then((res) => {
          this.supplierList = res.data.data;
        })
        .catch(() => {
          // commit('error');
        })
        .finally(() => {
          this.supplierSearchLoading = false;
        });
    },
    closeSetDoneDialog() {
      this.object = {};
      this.setDoneDialog = false;
      this.editState = -1;
    },
  },
  computed: {
    data() {
      return this.list();
    },
    pagingComputed() {
      const paging = this.paging();
      // eslint-disable-next-line vue/no-side-effects-in-computed-properties
      this.tempPageNo = paging.page;
      return paging;
    },
    formTitle() {
      return this.editState === -1 ? 'Tambah Item' : 'Ubah Item';
    },
    totalItemSelectComputed() {
      return this.totalItemSelect();
    },
    isLoadingComputed() {
      return this.isLoading();
    },
    elementOffset() {
      return this.totalItem() > 0
        ? (this.paging().page - 1) * this.limit() + 1
        : 0;
    },
    elementLimit() {
      return this.totalItem() > 0
        ? this.elementOffset + this.totalItem() - 1
        : 0;
    },
    limitComputed() {
      return this.limit();
    },
    isSelectedComputed() {
      return this.selected.length !== 0;
    },
    sortByComputed() {
      return this.sortBy();
    },
    supplierSearchComputed() {
      if (!this.supplierList) return [];

      return this.supplierList;
    },
    photoUrlComputed() {
      if (this.selectedImage) {
        return URL.createObjectURL(this.selectedImage);
      }
      if (typeof this.object.photoUrl === 'string') {
        return this.$options.filters.serverImg(this.object.photoUrl);
      }
      // eslint-disable-next-line global-require
      return require('../../assets/img-placeholder.png');
    },
  },
  watch: {
    $route(to) {
      this.keywordChanged(to.query.keyword);
    },
    supplierSearch(val) {
      if (this.supplierSearchLoading) return;

      this.supplierSearchLoading = true;
      this.fetchSupplier(val);
    },
  },
  beforeUpdate() {
    this.localSelectedPage = this.limitComputed;
  },
  created() {
    this.fetchSupplier('');
  },
  directives: { money: VMoney },
};
</script>
