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
          <v-toolbar-title>Layanan Tersedia</v-toolbar-title>
          <v-btn icon :loading="isLoadingComputed" @click="all(animalIdC)" class="ml-4">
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
      <template v-slot:item.service.name="{ item }">
        <v-layout align-baseline row justify-space-between class="px-3">
          <span>{{item.service.name}}</span>
          <v-chip
            v-if="item.acted"
            :color="getColor(item.acted)"
            small
            class="ma-2"
            label
          >
            <v-icon small left>fa-tag</v-icon>
            {{ getLabel(item.acted) }}
          </v-chip>
        </v-layout>
      </template>
      <template v-slot:item.price="{item}">
        {{item.price | price}}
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
      <template v-slot:item.action="{ item }">
        <v-btn
          icon
          outlined
          color="primary"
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
          <v-card class="d-inline-flex pa-2 align-center" outlined>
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
      scrollable
    >
      <v-card :color="$vuetify.theme.dark?'rgb(18, 18, 18)':''">

        <v-toolbar color="secondary">
          <v-toolbar-title class="white--text">Keranjang Layanan</v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn icon dark @click="cartDialog = false">
            <v-icon>fa-times</v-icon>
          </v-btn>
        </v-toolbar>
        <v-divider></v-divider>
        <v-card-text style="height: 100%;">
          <ServiceCart />
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions class="py-4">

          <v-spacer></v-spacer>
          <span class="mr-2 text--secondary subtitle-2">Total:</span>
          <span class="mr-5 title error--text">{{totalPriceC | price}}</span>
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
import { VMoney } from 'v-money';
import ServiceCart from '../../components/ServiceCart.vue';


export default {
  components: { ServiceCart },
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
          text: 'Nama',
          align: 'start',
          value: 'service.name',
        },
        {
          text: 'Jenis Hewan',
          align: 'start',
          value: 'type.name',
        },
        {
          text: 'Ukuran Hewan',
          align: 'start',
          value: 'size.name',
        },
        {
          text: 'Harga',
          align: 'start',
          value: 'price',
        },
        { text: 'Diperbaharui oleh', value: 'updatedBy' },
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
    ...mapActions('servicePriceAnimal', [
      'add',
      'changeLimit',
      'goto',
      'option',
      'keywordChanged',
      'all',
    ]),
    ...mapActions('serviceCart', ['addCart']),
    ...mapGetters('serviceCart', ['cart', 'totalPrice']),
    ...mapGetters('servicePriceAnimal', [
      'list',
      'paging',
      'totalItemSelect',
      'isLoading',
      'limit',
      'totalItem',
      'sortBy',
    ]),
    resize() {
      this.tableHeight = window.innerHeight - 122 - 80 - 64 - this.offsetYC;
    },
    addCartDialogShow(item) {
      this.object = { servicePrice: item };
      this.addToCartDialog = true;
      setTimeout(() => {
        this.$refs.form.resetValidation();
      }, 10);
    },
    addCartAction() {
      this.addCart(this.object)
        .then(() => {
          this.close();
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
      this.addToCartDialog = false;
      setTimeout(() => {
        this.object = {};
        this.$refs.form.resetValidation();
        this.editState = -1;
      }, 300);
    },
    validate() {
      return this.$refs.form.validate();
    },
    optionChanged(val) {
      if (this.animalIdC) {
        this.option({ ...val, id: this.animalIdC });
      }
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
    totalPriceC() {
      return this.totalPrice();
    },
    offsetYC() {
      return this.offsetY;
    },
    animalIdC() {
      return this.animalId;
    },
  },
  watch: {
    $route(to) {
      this.keywordChanged(to.query.keyword);
    },
    animalId(v) {
      this.all(v);
    },
  },
  beforeUpdate() {
    this.localSelectedPage = this.limitComputed;
  },
  directives: { money: VMoney },
  props: {
    offsetY: {
      type: Number,
      default: 0,
    },
    animalId: Number,
  },
};
</script>
