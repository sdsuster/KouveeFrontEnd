<template>
  <v-container ref="dashboard_drawer" tag="section" style="min-height:100%" v-resize="resize" fluid>
    <v-data-table
      :headers="headers"
      :items="data"
      item-key="id"
      class="elevation-2 px-2"
      fixed-header
      :sort-by="sortByComputed"
      :items-per-page="100"
      hide-default-footer
      must-sort
      :search="filter"
      @update:options="optionChanged"
      :height="tableHeight"
      :loading="isLoadingComputed"
    >
      <template v-slot:top>
        <v-toolbar flat>
          <v-toolbar-title>Daftar Transaksi Layanan</v-toolbar-title>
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
        </v-toolbar>
      </template>
      <template v-slot:item.status="{ item }">
        <span :class="getStatusColor(item.totalPayment)">{{getStatus(item.totalPayment)}}</span>
      </template>
      <template v-slot:item.total="{ item }">
        <span>{{item.total | price}}</span>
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
      <template v-slot:item.done="{ item }">
        <v-simple-checkbox v-model="item.done" disabled></v-simple-checkbox>
      </template>
      <template v-slot:item.action="{ item }">
        <v-icon :disabled="item.done" small class="mr-2" @click="setDone(item)">
          fas fa-check</v-icon>
        <v-icon small class="mr-2" @click="showItem(item)">fa-eye</v-icon>
      </template>
    </v-data-table>

    <v-footer color="transparent" class="px-0">
      <v-container fluid class="pa-0">
        <v-layout justify-end>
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

    <v-dialog v-model="setDoneDialog" max-width="290">
      <v-card>
        <v-card-title class="headline">Apakah Anda yakin?</v-card-title>

        <v-card-text>
          Apakah Anda yakin jasa layanan telah selesai?
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>

          <v-btn color="error" text @click="setDoneAction" :loading="isLoadingComputed">Yakin

          </v-btn>

          <v-btn color="secondary" text @click="close" :loading="isLoadingComputed">Batal</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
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
import ServiceTransactionDetail from '../../components/ServiceTransactionDetail.vue';

export default {
  components: { ServiceTransactionDetail },
  data() {
    return {
      valid: false,
      setDoneDialog: false,
      rules: {
        page: [(v) => v && v <= this.pagingComputed.total_page],
      },
      deleteIndex: -1,
      filterCart: '',
      filter: '',
      localSelectedPage: 0,
      tempPageNo: 0,
      pageMask: '####',
      object: { detailServiceTransactionList: [], customerService: '' },
      showDialog: false,
      editState: -1,
      editText: '',
      tableHeight: 300,
      headers: [
        {
          text: 'No Transaksi',
          align: 'start',
          value: 'no',
        },
        {
          text: 'Status',
          align: 'start',
          value: 'status',
        },
        {
          text: 'Pelanggan',
          align: 'start',
          value: 'member_name',
        },
        {
          text: 'Total (Tidak Update)',
          align: 'start',
          value: 'total',
        },
        { text: 'CS', value: 'customerService.name' },
        { text: 'Dibuat tanggal', value: 'created' },
        {
          text: 'Selesai',
          value: 'done',
          align: 'center',
        },
        {
          text: 'Aksi',
          value: 'action',
          sortable: false,
          align: 'start',
        },
        // { text: 'Iron (%)', value: 'iron' },
        // { text: '', value: 'data-table-expand' },
      ],
    };
  },
  methods: {
    ...mapActions('masterServiceTransaction', [
      'changeLimit',
      'goto',
      'option',
      'keywordChanged',
      'all',
      'deleteMultiple',
      'done',
    ]),
    ...mapGetters('masterServiceTransaction', [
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
    SizeChanged(val) {
      this.changeLimit(val);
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
    close() {
      this.showDialog = false;
      this.setDoneDialog = false;
    },
    showItem(item) {
      this.object = item;
      this.showDialog = true;
    },
    setDone(item) {
      this.object = item;
      this.setDoneDialog = true;
    },
    setDoneAction() {
      this.done(this.object).then(() => {
        this.all();
        this.close();
      });
    },
    pageSizeChanged(val) {
      this.changeLimit(val);
    },
    getStatus(val) {
      return val > 0 ? 'Lunas' : 'Belum Lunas';
    },
    getStatusColor(val) {
      return val > 0 ? 'success--text' : 'error--text';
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
    sortByComputed() {
      return this.sortBy();
    },
    totalPriceC() {
      let buf = 0;
      for (
        let i = 0;
        i < this.object.detailServiceTransactionList.length;
        i += 1
      ) {
        // eslint-disable-next-line max-len
        buf
          += this.object.detailServiceTransactionList[i].product.price
          * this.object.detailServiceTransactionList[i].totalItem;
      }
      return buf;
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
};
</script>
