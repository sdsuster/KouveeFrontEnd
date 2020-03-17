<template>
  <v-container ref="dashboard_drawer" tag="section" style="min-height:100%" v-resize="resize" fluid>
    <v-data-table
      :headers="headers"
      :items="data"
      item-key="id"
      class="elevation-2 px-2"
      fixed-header
      hide-default-footer
      must-sort
      :search="filter"
      :height="tableHeight"
      disable-pagination
    >
      <template v-slot:top>
        <v-toolbar flat>
          <v-toolbar-title>Keranjang Layanan</v-toolbar-title>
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
        </v-toolbar>
      </template>
      <template v-slot:item.servicePrice.price="{item}">
        {{item.servicePrice.price | price}}
      </template>
      <template v-slot:item.servicePrice.subtotal="{item}">
        <span class="secondary--text">
          {{item.servicePrice.price * item.totalItem | price}}
        </span>
      </template>
    </v-data-table>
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


export default {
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
          value: 'servicePrice.service.name',
        },
        {
          text: 'Total Item',
          align: 'center',
          value: 'totalItem',
        },
        {
          text: 'Harga Satuan',
          align: 'start',
          value: 'servicePrice.price',
        },
        {
          text: 'Sub Total',
          align: 'start',
          value: 'servicePrice.subtotal',
        },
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
    ...mapActions('serviceCart', ['addCart']),
    ...mapGetters('serviceCart', ['cart']),
    resize() {
      this.tableHeight = window.innerHeight - 122 - 64 - this.offsetYC;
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
  },
  computed: {
    data() {
      return this.cart();
    },
    offsetYC() {
      return this.offsetY;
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
  },
};
</script>
