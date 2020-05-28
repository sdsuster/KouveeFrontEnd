<template>
  <div class="pa-4">
    <v-row>
      <v-col md="3" sm="6">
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
              :rules="rules.date"
              dense
              label="Tanggal Mulai"
              append-icon="far fa-calendar-alt"
              readonly
              :value="date1"
              hide-details
              v-on="on"
            ></v-text-field>
          </template>
          <v-date-picker
            locale="id"
            v-model="date1"
            @input="showDateMenu = false"
            color="secondary"></v-date-picker>
        </v-menu>
      </v-col>
      <v-col md="3" sm="6">
        <v-menu
          :close-on-content-click="false"
          v-model="showDateMenu2"
          :nudge-right="40"
          transition="scale-transition"
          offset-y
          max-width="290px"
          min-width="290px"
        >
          <template v-slot:activator="{ on }">
            <v-text-field
              outlined
              :rules="rules.date"
              dense
              label="Tanggal Selesai"
              append-icon="far fa-calendar-alt"
              readonly
              :value="date2"
              hide-details
              v-on="on"
            ></v-text-field>
          </template>
          <v-date-picker
            locale="id"
            v-model="date2"
            @input="showDateMenu2 = false"
            color="secondary"></v-date-picker>
        </v-menu>
      </v-col>
    </v-row>
    <v-row>
      <v-col md="6" sm="12">
        <v-btn block color="secondary"
            @click="search">Cari</v-btn>
      </v-col>
    </v-row>
    <v-row>
      <v-col md="6" sm="12">
        <v-combobox
          :items="items"
          v-model="selected"
          @change="selectedChange"
          outlined
          hide-details
          dense
          label="Pilih jenis riwayat"
          item-text="name"
        ></v-combobox>
      </v-col>
    </v-row>
    <v-row>
      <v-col md="6" sm="12" v-for="d in data" :key="d.id">
        <v-card @click="object = d;showDialog=true">
          <v-card-title>{{ d.no }}</v-card-title>
          <v-card-subtitle>
            <div>
              <b class="secondary--text">
                {{ d.total | price }}
                <span
                  class="primary--text text--thin"
                >(diskon {{ d.totalDiscount | price}})</span>
              </b>
            </div>
            <div v-if="selected.product">
                Total Item: {{ d.detailProductTransactionList.length }}</div>
            <div v-else>
                Total Item: {{ d.detailServiceTransactionList.length }}</div>
            <div>Tanggal: {{ d.created | date }}</div>
          </v-card-subtitle>
        </v-card>
      </v-col>
      <v-col md="6" sm="12" v-if="!data.length">
          Tidak ada data tersedia
      </v-col>
    </v-row>
    <v-dialog v-model="showDialog" scrollable>
      <v-card>
        <v-toolbar>
          Detail Transaksi
          <v-text-field
            v-model="filterCart"
            outlined
            dense
            color="secondary"
            label="Cari.."
            filled
            single-line
            hide-details
            prepend-inner-icon="small fas fa-filter"
            class="small-icon py-4 ml-8"
            style="max-width:200px"
            clearable
          ></v-text-field>
          <v-spacer></v-spacer>
          <v-btn icon @click="showDialog = false">
            <v-icon>fa-times</v-icon>
          </v-btn>
        </v-toolbar>
        <v-card-text style="height: 100%">
          <ProductTransactionDetail :cart="object.detailProductTransactionList"
            v-if="selected.product"
          :filt="filterCart" />
          <ServiceTransactionDetail
            v-else
            :cart="object.detailServiceTransactionList"
            :filt="filterCart" />
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions class="pa-6">
          <span class="caption text--secondary mr-2">Customer Service:</span>
          {{ object.customerService.name }}
          <v-spacer></v-spacer>
          <span class="caption mr-2 text--secondary">No Transaksi:</span>
          {{object.no}}
          <v-divider class="mx-4" vertical></v-divider>
          <span class="mr-2 text--secondary subtitle-2">Total:</span>
          <span class="mr-5 title error--text">{{object.total | price}}</span>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import axios from 'axios';
import ServiceTransactionDetail from '../../components/ServiceTransactionDetail.vue';
import ProductTransactionDetail from '../../components/ProductTransactionDetail.vue';

export default {
  components: { ServiceTransactionDetail, ProductTransactionDetail },

  data: () => ({
    rules: {},
    showDateMenu: false,
    showDateMenu2: false,
    showDialog: false,

    object: { customerService: {} },
    filterCart: '',
    items: [
      {
        name: 'Transaksi Produk',
        path: 'api/transaction/product/history',
        product: true,
      },
      {
        name: 'Transaksi Layanan',
        path: 'api/transaction/service/history',
        product: false,
      },
    ],
    date1: null,
    date2: null,
    selected: {
      name: 'Transaksi Produk',
      path: 'api/transaction/product/history',
      product: true,
    },
    data: [],
  }),
  created() {
    axios.get(this.selected.path).then((res) => {
      this.data = res.data.data;
    });
  },
  methods: {
    selectedChange() {
      this.data = [];
      axios.get(this.selected.path).then((res) => {
        this.data = res.data.data;
      });
    },
    search() {
      this.data = [];
      axios.get(`${this.selected.path}?start=${this.date1}&end=${this.date2}`).then((res) => {
        this.data = res.data.data;
      });
    },
  },
};
</script>
