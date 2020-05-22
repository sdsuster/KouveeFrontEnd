<template>
  <v-layout tag="section" align-center justify-center fill-height row>
    <v-card class="pa-2" width="1350" min-height="100%">
      <v-card-text>
        <v-card class="mt-4" outlined>
          <v-card-title>
            Status Transaksi Layanan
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
              :loading="isLoadingC"
              :headers="headers"
              :items="data"
              :search="search"
              multi-sort>

            <template v-slot:item.status="{ item }">
              <span :class="getStatusColor(item.totalPayment)">
                {{getStatus(item.totalPayment)}}</span>
            </template>
            <template v-slot:item.statusT="{ item }">
              <span :class="getStatusColorT(item.done)">
                {{getStatusT(item.done)}}</span>
            </template>
            <template v-slot:item.member_name="{ item }">
              <span>{{item.name || (item.member?item.member.name:"")}}</span>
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
          </v-data-table>
        </v-card>
      </v-card-text>
    </v-card>
  </v-layout>
</template>
<style lang="scss" scoped></style>
<script>
import { mapActions, mapGetters } from 'vuex';

export default {
  name: 'ServicesStatus',
  data() {
    return {
      headers: [
        {
          text: 'No Transaksi',
          align: 'start',
          value: 'no',
        },
        {
          text: 'Status Pembayaran',
          align: 'start',
          value: 'status',
        },
        {
          text: 'Status Transaksi',
          align: 'start',
          value: 'statusT',
        },
        {
          text: 'Pelanggan',
          align: 'start',
          value: 'member_name',
        },
        { text: 'CS', value: 'customerService.name' },
        { text: 'Dibuat tanggal', value: 'created' },
      ],
      search: '',
    };
  },
  methods: {
    ...mapActions('masterServiceTransaction', ['allWithoutPagination']),
    ...mapGetters('masterServiceTransaction', ['list', 'isLoading']),
    getStatus(val) {
      return val > 0 ? 'Lunas' : 'Belum Lunas';
    },
    getStatusT(val) {
      return val ? 'Selesai' : 'Belum Selesai';
    },
    getStatusColor(val) {
      return val > 0 ? 'success--text' : 'error--text';
    },
    getStatusColorT(val) {
      return val ? 'success--text' : 'error--text';
    },
  },
  computed: {
    data() {
      return this.list();
    },

    isLoadingC() {
      return this.isLoading();
    },
  },
  created() {
    this.allWithoutPagination();
  },
};
</script>
