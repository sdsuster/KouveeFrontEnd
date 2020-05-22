<template>
    <div class="pa-4">
        <h1>Laporan</h1>
        <v-row>
            <v-col md=6 sm="12">
                <v-combobox
                    :items="items"
                    v-model="selected"
                    outlined
                    hide-details
                    dense=""
                    label="Pilih jenis laporan"
                    item-text="name"
                    ></v-combobox>
            </v-col>
        </v-row>
        <v-row>
            <v-col md=6 sm="12">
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
                        label="Pilih Tanggal"
                        append-icon="far fa-calendar-alt"
                        readonly
                        :value="date"
                        v-on="on"
                      ></v-text-field>
                    </template>
                    <v-date-picker
                      locale="id"
                      v-model="date"
                      :max="maxDate"
                      @input="showDateMenu = false"
                      color="secondary"
                    ></v-date-picker>
                  </v-menu>
            </v-col>
        </v-row>
        <v-row >
            <v-col md=6 sm=12>
                <v-btn block color="secondary" @click="download">
                    Generate
                </v-btn >
            </v-col>
        </v-row>
    </div>
</template>

<script>
import axios from 'axios';

export default {
  data: () => ({
    selected: null,
    rules: {

      date: [(v) => !!v || 'Tanggal tidak boleh kosong'],
    },
    date: null,
    items: [
      {
        name: 'LAPORAN JASA LAYANAN TERLARIS',
        path: 'report/transaction/service/popular',
        year: true,
      },
      {
        name: 'LAPORAN PRODUK TERLARIS',
        path: 'report/transaction/product/popular',
        year: true,
      },
      {
        name: 'LAPORAN PENDAPATAN TAHUNAN',
        path: 'report/transaction/yearly',
        year: true,
      },
      {
        name: 'LAPORAN PENDAPATAN BULANAN',
        path: 'report/transaction/monthly',
        year: false,

      },
      {
        name: 'LAPORAN PENGADAAN PRODUK TAHUNAN',
        path: 'report/procurement/yearly',
        year: true,
      },
      {
        name: 'LAPORAN PENGADAAN PRODUK BULANAN',
        path: 'report/procurement/monthly',
        year: false,
      },
    ],
  }),
  methods: {
    download() {
      axios.get(`api/${this.selected.path}?${this.selected.year ? `year=${this.date.split('-')[0]}` : `date=${this.date}`}`, { responseType: 'arraybuffer' }).then((res) => {
        const headerLine = res.headers['content-disposition'];
        const startFileNameIndex = headerLine.indexOf('"') + 1;
        const endFileNameIndex = headerLine.lastIndexOf('"');
        const filename = headerLine.substring(startFileNameIndex, endFileNameIndex);
        const blob = new Blob([res.data], { type: 'application/pdf' });

        const url = window.URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
      }).catch(() => {
      });
    },
  },
};
</script>
