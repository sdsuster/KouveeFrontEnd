<template>
  <v-layout tag="section" align-center justify-center fill-height row>
    <v-card class="pa-2" width="1350" min-height="100%">
      <v-card-text>
        <h3>Produk Teratas</h3>
        <div
          class="mt-4 d-flex flex-wrap justify-space-between">
          <div v-for="item in topC" :key="item.id">
            <v-card class="ma-1"  max-width="180">
              <!-- <v-img :src="item.photoUrl | serverImg" min-height="100"
              alt="foto profil"></v-img> -->
              <v-img :src="item.photoUrl | serverImg" height="180" width="180"
              alt="foto profil"></v-img>
              <v-card-text class="px-5">
                <v-row>
                  <h3>
                    <b>{{ item.name }}</b>
                  </h3>
                </v-row>
                <v-row>
                  <span>{{ item.supplier.name }}</span>
                </v-row>
                <v-row>
                  <h3 class="primary--text">
                    <b>{{ item.price | price }}</b>
                  </h3>
                </v-row>
                <v-row class="mt-2 caption">
                  <span>Stok: <b>{{ item.stock }} {{ item.unit }}</b></span>
                </v-row>
              </v-card-text>
            </v-card>
          </div>
        </div>
        <v-card class="mt-4" outlined>
          <v-card-title>
            Layanan yang Tersedia
            <v-spacer></v-spacer>
            <v-text-field
              v-model="search"

              append-icon="mdi-magnify"
              label="Cari"
              single-line
              hide-details
            ></v-text-field>
          </v-card-title>
          <v-data-table
            :headers="headers"
            :items="services"
            :search="search"
            multi-sort
          >
          <template v-slot:item.price = {item}>
            <span>{{item.price | price}}</span>
          </template>
          </v-data-table>
        </v-card>
          <div>
            <h3 class="mt-4">Produk Tersedia
              <v-combobox
                v-model="sortBy"
                :items="sorts"
                label="Urutkan berdasar"
                outlined
                style="width:200px"
                item-text="name"
                dense
                class="d-inline-block ml-3"
              ></v-combobox>
              <v-combobox
                v-model="orderBy"
                :items="orders"
                label="Urutan"
                outlined
                style="width:200px"
                item-text="name"
                dense
                class="d-inline-block ml-3"
              ></v-combobox>
            </h3>
          </div>
          <v-progress-linear indeterminate v-if="loading"></v-progress-linear>
        <div
          class="mt-4 d-flex flex-wrap justify-space-between">
          <div v-for="item in listC" :key="item.id">
            <v-card class="ma-1"  max-width="180">
              <!-- <v-img :src="item.photoUrl | serverImg" min-height="100"
              alt="foto profil"></v-img> -->
              <v-img :src="item.photoUrl | serverImg" height="180" width="180"
              alt="foto profil"></v-img>
              <v-card-text class="px-5">
                <v-row>
                  <h3>
                    <b>{{ item.name }}</b>
                  </h3>
                </v-row>
                <v-row>
                  <span>{{ item.supplier.name }}</span>
                </v-row>
                <v-row>
                  <h3 class="primary--text">
                    <b>{{ item.price | price }}</b>
                  </h3>
                </v-row>
                <v-row class="mt-2 caption">
                  <span>Stok: <b>{{ item.stock }} {{ item.unit }}</b></span>
                </v-row>
              </v-card-text>
            </v-card>
          </div>
        </div>
      </v-card-text>
    </v-card>
  </v-layout>
</template>
<style lang="scss" scoped></style>
<script>
import { mapActions, mapGetters } from 'vuex';

export default {
  data: () => ({
    search: '',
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
    // { text: 'Iron (%)', value: 'iron' },
    // { text: '', value: 'data-table-expand' },
    ],
    loading: false,
    sorts: [{ name: 'Harga', value: 'price' }, { name: 'Stok', value: 'stock' }],
    sortBy: { name: 'Harga', value: 'price' },
    orders: [{ name: 'a-Z Menaik', value: 'asc' }, { name: 'Z-a Menurun', value: 'desc' }],
    orderBy: { name: 'a-Z Menaik', value: 'asc' },
  }),
  computed: {
    services() {
      return this.spList();
    },
    topC() {
      return this.top();
    },
    listC() {
      return this.list();
    },
  },
  name: 'Home',
  methods: {
    ...mapActions('servicePrice', ['allWithoutPagination']),
    ...mapGetters({ spList: 'servicePrice/list' }),
    ...mapActions('product', ['loadTop', 'allHome']),
    ...mapGetters('product', ['top', 'list']),
  },
  watch: {
    sortBy() {
      this.loading = true;
      this.allHome({ sortBy: this.sortBy.value, orderBy: this.orderBy.value })
        .finally(() => {
          this.loading = false;
        });
    },

    orderBy() {
      this.allHome({ sortBy: this.sortBy.value, orderBy: this.orderBy.value })
        .finally(() => {
          this.loading = false;
        });
    },
  },
  created() {
    this.allWithoutPagination();
    this.loadTop();
    this.allHome({ sortBy: this.sortBy.value, orderBy: this.orderBy.value })
      .finally(() => {
        this.loading = false;
      });
  },
};
</script>
