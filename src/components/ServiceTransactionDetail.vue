<template>
  <v-container ref="dashboard_drawer" tag="section" v-resize="resize" style="min-height:100%" fluid>
    <v-data-table
      :headers="headers"
      :items="cart"
      item-key="id"
      class="elevation-2 px-2"
      fixed-header
      hide-default-footer
      must-sort
      :search="filtC"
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
<script>

export default {
  data() {
    return {
      procurementAccDialog: false,
      selected: null,
      detailProcurementSelected: null,
      ignoredFieldForFilter: [
        'createdBy',
        'updatedBy',
      ],
      filter: '',
      deleteDialog: false,
      items: [],
      rules: {
        nItem: [
          (v) => !!v || 'Jumlah pengadaan tidak boleh kosong!',
          (v) => (v && v.length <= 18)
            || 'Jumlah pengadaan tidak boleh lebih dari 18 karakter',
          (v) => (v && parseInt(v, 10) > 0) || 'Jumlah pengadaan harus lebih dari 0',
          (v) => (v
              && parseInt(v.replace(new RegExp(',', 'g'), ''), 10)
                <= this.object.product.stock)
            || 'Jumlah produk yang hendak ditambah tidak lebih dari stock',
        ],
      },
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
      searchLoading: false,
      gridHeight: '300px',
      tableHeight: 300,
    };
  },
  props: {
    value: {},
    id: Number,
    cart: { type: Array, default: () => [] },
    filt: {
      type: String,
      default: () => '',
    },
  },
  methods: {

    resize() {
      this.tableHeight = window.innerHeight - 122 - 80 - 64 - this.offsetYC;
    },
  },
  computed: {
    filtC() {
      return this.filt;
    },
    listC() {
      return this.cart;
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
  },
};
</script>
