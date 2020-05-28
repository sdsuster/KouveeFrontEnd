<template>
  <v-container ref="dashboard_drawer" tag="section" style="min-height:100%" v-resize="resize" fluid>
    <v-data-table
      :headers="headers"
      :items="data"
      item-key="id"
      class="elevation-2 px-2"
      fixed-header
      :items-per-page="100"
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
          <v-toolbar-title>Produk Tersedia</v-toolbar-title>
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
          <v-badge
            bordered
            color="error"
            :value="cartCounterC"
            :content="cartCounterC"
            offset-x="15"
            offset-y="18"
          >
            <v-btn icon outlined @click="cartDialog=true">
              <v-icon>fa-shopping-cart</v-icon>
            </v-btn>
          </v-badge>
        </v-toolbar>
      </template>
      <template v-slot:item.photoUrl="{item}">
        <v-avatar tile size="62" class="my-2">
          <v-img :src="item.photoUrl | serverImg" alt="Gambar Produk" />
        </v-avatar>
      </template>
      <template v-slot:item.stock="{item}">
        <span :class="(item.stock>0)?'':'error--text'">{{item.stock}}</span>
      </template>
      <template v-slot:item.price="{ item }">
        <span>{{item.price | price}}</span>
      </template>
      <template v-slot:item.updated="{ item }">
        <div class="py-2">
          <div>
            <v-icon small>far fa-clock</v-icon>
            <span class="mx-2 font-weight-normal">{{ item.updated | time}}</span>
            <b class="font-weight-black">WIB</b>
          </div>
          <div class="font-weight-medium grey--text caption">{{ item.updated | date}}</div>
        </div>
      </template>
      <template v-slot:expanded-item="{ headers }">
        <td :colspan="headers.length">Peek-a-boo!</td>
      </template>
      <template v-slot:item.action="{ item }">
        <v-btn
          icon
          outlined
          color="primary"
          :disabled="item.stock<=0"
          @click="addCartDialogShow(item)"
        >
          <v-icon small>fa-cart-plus</v-icon>
        </v-btn>
      </template>
    </v-data-table>
    <v-footer color="transparent" class="px-0">
      <v-container fluid class="pa-0">
        <v-layout justify-end align-center>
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
    <v-dialog v-model="addToCartDialog" max-width="400" persistent>
      <v-form v-model="valid" ref="form" @submit.prevent="validate">
        <v-card>
          <v-card-title>Tambah Keranjang</v-card-title>
          <v-divider></v-divider>
          <v-card-text class="pt-6">
            <v-text-field
              v-model="object.totalItem"
              outlined
              dense
              label="Jumlah Produk"
              class
              :rules="rules.nItem"
              :suffix="object.product?object.product.unit:''"
              :counter="18"
            ></v-text-field>
          </v-card-text>
          <v-divider></v-divider>
          <v-card-actions class="px-2 py-2">
            <v-spacer></v-spacer>
            <v-btn
              color="secondary"
              :disabled="!valid"
              @click="addCartAction"
              :loading="isLoadingComputed"
            >Simpan</v-btn>
            <v-btn outlined color="secondary" @click="addToCartDialog=false">Tutup</v-btn>
          </v-card-actions>
        </v-card>
      </v-form>
    </v-dialog>
    <v-dialog
      v-model="cartDialog"
      fullscreen
      hide-overlay
      transition="dialog-bottom-transition"
    >
      <v-card :color="$vuetify.theme.dark?'rgb(18, 18, 18)':''">
        <v-toolbar color="secondary">
          <v-toolbar-title class="white--text">Transaksi Produk</v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn icon dark @click="cartDialog = false">
            <v-icon>fa-times</v-icon>
          </v-btn>
        </v-toolbar>
        <ProductCart v-on:confirm="all()"/>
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
import { VMoney } from 'v-money';
import ProductCart from '../../components/ProductCart.vue';


export default {
  components: { ProductCart },
  data() {
    return {
      addToCartDialog: false,
      valid: false,
      cartDialog: false,
      supplierSearch: null,
      supplierSearchLoading: false,
      selectedImage: null,

      rules: {
        nItem: [
          (v) => !!v || 'Jumlah pengadaan tidak boleh kosong!',
          (v) => (v && v.length <= 18)
            || 'Jumlah pengadaan tidak boleh lebih dari 18 karakter',
          (v) => (v && parseInt(v, 10) > 0) || 'Jumlah pengadaan harus lebih dari 0',
          (v) => (v && parseInt(v.replace(new RegExp(',', 'g'), ''), 10) <= this.object.product.stock)
            || 'Jumlah produk yang hendak ditambah tidak lebih dari stock',
        ],
      },
      mask: {
        precision: 0,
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
          text: 'Gambar',
          align: 'start',
          value: 'photoUrl',
        },
        {
          text: 'Nama',
          align: 'start',
          value: 'name',
        },
        {
          text: 'Supplier',
          value: 'supplier.name',
        },
        {
          text: 'Harga',
          value: 'price',
        },
        {
          text: 'Stok',
          value: 'stock',
        },
        {
          text: 'Terjual',
          value: 'totalSold',
        },
        {
          text: 'Unit',
          value: 'unit',
        },
        { text: 'Diperbaharui tanggal', value: 'updated' },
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
    ...mapActions('product', [
      'add',
      'changeLimit',
      'goto',
      'option',
      'keywordChanged',
      'all',
    ]),
    ...mapActions('productCart', ['addCart']),
    ...mapGetters('productCart', ['cart']),
    ...mapGetters('product', [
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
    addCartDialogShow(item) {
      this.object = { product: item };
      this.addToCartDialog = true;
    },
    addCartAction() {
      this.addCart(this.object)
        .then(() => {
          this.addToCartDialog = false;
        });
    },
    pageSizeChanged(val) {
      this.changeLimit(val);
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
    onGotoField() {
      if (this.pagingComputed.total_page >= this.tempPageNo) {
        this.goto(this.tempPageNo);
      }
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
    cartCounterC() {
      return this.cart().length;
    },
  },
  watch: {
    $route(to) {
      this.keywordChanged(to.query.keyword);
    },
  },
  beforeUpdate() {
    this.localSelectedPage = this.limitComputed;
  },
  directives: { money: VMoney },
};
</script>
