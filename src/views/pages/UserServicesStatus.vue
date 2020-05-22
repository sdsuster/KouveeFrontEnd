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

            <template v-slot:item.total="{ item }">
              <span>{{item.total | price}}</span>
            </template>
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
            <template v-slot:item.action="{ item }">
              <v-icon small class="mr-2" @click="showItem(item)">fa-eye</v-icon>
            </template>
          </v-data-table>
          <v-divider></v-divider>
          <div class="mt-4 pa-2">
            <h3>Cari berdasar tanggal</h3>
            <div class="d-flex align-center mt-4">
              <v-menu
                :close-on-content-click="false"
                v-model="showDateStartMenu"
                :nudge-right="40"
                transition="scale-transition"
                offset-y
                max-width="290px"
                min-width="290px"
              >
                <template v-slot:activator="{ on }">
                  <v-text-field
                    outlined
                    hide-details
                    dense
                    style="max-width:290px"
                    label="Tanggal Mulai"
                    append-icon="far fa-calendar-alt"
                    readonly
                    :value="startDate"
                    v-on="on"
                  ></v-text-field>
                </template>
                <v-date-picker
                  locale="id"
                  v-model="startDate"
                  @input="showDateStartMenu = false"
                  color="secondary"
                ></v-date-picker>
              </v-menu>
              <span class="mx-2">-</span>
              <v-menu
                :close-on-content-click="false"
                v-model="showDateEndMenu"
                :nudge-right="40"
                transition="scale-transition"
                offset-y
                max-width="290px"
                min-width="290px"
              >
                <template v-slot:activator="{ on }">
                  <v-text-field
                    hide-details
                    outlined
                    dense
                    style="max-width:290px"
                    label="Tanggal Akhir"
                    append-icon="far fa-calendar-alt"
                    readonly
                    :value="endDate"
                    v-on="on"
                  ></v-text-field>
                </template>
                <v-date-picker
                  locale="id"
                  v-model="endDate"
                  @input="showDateEndMenu = false"
                  color="secondary"
                ></v-date-picker>
              </v-menu>
              <v-btn
                :disabled="endDate == null || startDate== null"
                @click="searchAction"
                class="ml-2"
                color="secondary">Cari
              </v-btn>
            </div>
          </div>
        </v-card>
      </v-card-text>
    </v-card>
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
          <ServiceTransactionDetail :cart="object.detailServiceTransactionList"
          :filt="filterCart" />
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions class="pa-6">
          <span class="caption text--secondary mr-2">Customer Service:</span>
          {{ this.object.customerService.name }}
          <v-spacer></v-spacer>
          <span class="caption mr-2 text--secondary">No Transaksi:</span>
          {{this.object.no}}
          <v-divider class="mx-4" vertical></v-divider>
          <span class="mr-2 text--secondary subtitle-2">Total:</span>
          <span class="mr-5 title error--text">{{this.object.total | price}}</span>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-layout>
</template>
<style lang="scss" scoped></style>
<script>
import { mapActions, mapGetters } from 'vuex';
import ServiceTransactionDetail from '../../components/ServiceTransactionDetail.vue';

export default {
  name: 'UserServicesStatus',
  components: { ServiceTransactionDetail },
  data() {
    return {
      showDialog: false,
      filterCart: '',
      showDateStartMenu: false,
      showDateEndMenu: false,
      startDate: null,
      endDate: null,
      object: { detailServiceTransactionList: [], customerService: '' },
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
          text: 'Total (Tidak Update)',
          align: 'start',
          value: 'total',
        },
        {
          text: 'Hewan',
          align: 'start',
          value: 'animal.name',
        },
        { text: 'CS', value: 'customerService.name' },
        { text: 'Dibuat tanggal', value: 'created' },
        {
          text: 'Aksi',
          value: 'action',
          sortable: false,
          align: 'start',
        },
      ],
      search: '',
    };
  },
  methods: {
    ...mapActions('masterServiceTransaction', ['allUser', 'allUserAndDate']),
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
    showItem(item) {
      this.object = item;

      this.showDialog = true;
    },
    searchAction() {
      this.allUserAndDate({ start: this.startDate, end: this.endDate });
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
    this.allUser();
  },
};
</script>
