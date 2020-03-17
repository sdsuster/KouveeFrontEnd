<template>
  <v-container v-resize="resize" fluid>
      <grid-picker
        :ignoredFieldForFilter="ignoredFieldForFilter"
        :filter="filtC"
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
                <span class="title">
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
  </v-container>
</template>
<script>
import GridPicker from './GridPicker.vue';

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
      searchLoading: false,
      gridHeight: '300px',
    };
  },
  components: { GridPicker },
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
      this.gridHeight = `${window.innerHeight - 122 - 130 - 64}px`;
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
