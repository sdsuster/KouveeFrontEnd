<template>
  <v-container ref="dashboard_drawer" tag="section" style="min-height:100%" v-resize="resize" fluid>
    <v-data-table
      :headers="headers"
      :items="data"
      item-key="id"
      class="elevation-2 px-2 "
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
          <v-toolbar-title>Pembayaran Transaksi Produk</v-toolbar-title>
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

          <v-spacer></v-spacer>
          <v-scale-transition origin="center center">
            <v-btn
              v-show="isSelectedComputed"
              color="error"
              class="mr-2"
              @click="deleteMultipleCall"
            >
              <v-icon small left>fa-trash</v-icon>
              Hapus ({{ selected.length }})
            </v-btn>
          </v-scale-transition>
          <v-dialog v-model="showDialog" max-width="500px" persistent>
            <v-form v-model="valid" ref="form" @submit.prevent="validate">
              <v-card>
                <v-card-title>
                  <span class="headline">{{ formTitle }}</span>
                </v-card-title>
                <v-divider></v-divider>

                <v-card-text class="pt-4">
                  <h2 class="mb-6">Total:
                    <span class="error--text">{{ calculatePrice | price }}</span>
                  </h2>
                  <v-text-field
                    v-model="object.totalPayment"
                    outlined
                    dense
                    label="Total Pembayaran"
                    class
                    :rules="rules.totalPayment"
                    :counter="18"
                  ></v-text-field>
                  <v-text-field
                  v-if="object.member"
                    v-model="object.totalDiscount"
                    outlined
                    :rules="rules.totalDiscount"
                    dense
                    label="Total Diskon"
                    class
                    :counter="18"
                    style
                  ></v-text-field>
                </v-card-text>
                <v-divider></v-divider>

                <v-card-actions class="px-4 py-2">
                  <div v-if="editState >= 0">
                    <v-icon small>fa-clock</v-icon>
                    <span class="ml-2 caption">
                      <span class="text--secondary">Dibuat: </span>
                      <span class="font-weight-bold">{{ object.created | date }}</span>
                      - {{ object.createdBy }}
                    </span>
                  </div>
                  <v-spacer></v-spacer>
                  <v-btn
                    color="secondary"
                    :disabled="!valid || !isPaymentValid"
                    @click="save"
                    :loading="isLoadingComputed"
                    type="submit"
                  >Bayar</v-btn>
                  <v-btn
                    color="secondary"
                    outlined
                    @click="close"
                    :loading="isLoadingComputed"
                    style
                  >Batal</v-btn>
                </v-card-actions>
              </v-card>
            </v-form>
          </v-dialog>
        </v-toolbar>
      </template>
      <template v-slot:item.name="{ item }">
        <v-layout align-baseline row justify-space-between class="px-3">
          <span>{{item.name}}</span>
          <v-chip v-if="item.acted" :color="getColor(item.acted)" small class="ma-2" label>
            <v-icon small left>fa-tag</v-icon>
            {{ getLabel(item.acted) }}
          </v-chip>
        </v-layout>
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
      <template v-slot:item.total="{ item }">
        <div class="py-2">
          {{item.total | price}}
        </div>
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
      <template v-slot:expanded-item="{ headers }">
        <td :colspan="headers.length">Peek-a-boo!</td>
      </template>
      <template v-slot:item.action="{ item }">
        <v-icon
          small
          :disabled="item.totalPayment > 0"
          class="mr-2"
          @click="editItem(item)">fa-pen</v-icon>
        <v-icon
          small
          :disabled="item.totalPayment > 0"
          class="mr-2"
          @click="payItem(item)">fa-wallet</v-icon>
        <v-icon
          :disabled="item.totalPayment > 0"
          small
          @click="showDeleteDialog(item)">fa-times</v-icon>
      </template>
      <template v-slot:item.status="{ item }">
        <span :class="getStatusColor(item.totalPayment)">{{getStatus(item.totalPayment)}}</span>
      </template>
      <template v-slot:item.member_name="{ item }">
        <span>{{item.name || (item.member?item.member.name:"")}}
          <span v-if="item.member">
            (Member)
          </span>
        </span>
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
    <v-dialog v-model="kembalianDialog" max-width="290" persistent>
      <v-card>
        <v-card-title class="headline">Pembayaran Sukses</v-card-title>

        <v-card-text>
          Total kembalian:
          <b v-if="editState != -2">{{
             Number(this.object.totalPayment) -
             this.calculatePrice -
             Number(this.object.totalDiscount) | price }}</b>

        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="secondary" text @click="close" >Tutup</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="deleteDialog" max-width="290" persistent>
      <v-card>
        <v-card-title class="headline">Apakah Anda yakin?</v-card-title>

        <v-card-text>
          Apakah Anda yakin ingin membatalkan pesanan?
          <b v-if="editState != -2">{{ object.name }}</b>
          <b v-else-if="selected[0]">{{ selected[0]?selected[0].name:'' }}, ...</b>

        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>

          <v-btn color="error" text @click="deleteItem" :loading="isLoadingComputed">Yakin</v-btn>

          <v-btn color="secondary" text @click="close" :loading="isLoadingComputed">Batal</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog
      v-model="editDialog"
      fullscreen
      hide-overlay
      transition="dialog-bottom-transition"
    >
      <v-card :color="$vuetify.theme.dark?'rgb(18, 18, 18)':''">
        <v-toolbar color="secondary">
          <v-toolbar-title class="white--text">Keranjang</v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn icon dark @click="editDialog = false">
            <v-icon>fa-times</v-icon>
          </v-btn>
        </v-toolbar>
        <ProductTransactionDetailC v-model="object" v-on:confirm="all()"/>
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
import ProductTransactionDetailC from '../../components/ProductTransactionDetailC.vue';

export default {
  components: { ProductTransactionDetailC },
  data() {
    return {
      valid: false,
      kembalianDialog: false,
      editDialog: false,
      rules: {
        name: [
          (v) => !!v || 'Nama tidak boleh kosong!',
          (v) => (v && v.length <= 20) || 'Nama tidak boleh lebih dari 20',
        ],
        page: [
          (v) => (v && v <= this.pagingComputed.total_page),
        ],
        totalPayment: [

          (v) => !!v || 'Total pembayaran tidak boleh kosong!',
          (v) => (v && !Number.isNaN(Number(v))) || 'Angka tidak valid',
        ],
        totalDiscount: [

          (v) => !!v || 'Total diskon tidak boleh kosong!',
          (v) => (!Number.isNaN(Number(v))) || 'Angka tidak valid',
        ],
      },
      deleteIndex: -1,
      filter: '',
      deleteDialog: false,
      localSelectedPage: 0,
      tempPageNo: 0,
      pageMask: '####',
      object: { detailProductTransactionList: [] },
      showDialog: false,
      editState: -1,
      editText: '',
      expanded: [],
      singleExpand: false,
      selected: [],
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
          text: 'Total (Tidak Update)',
          align: 'start',
          value: 'total',
        },
        { text: 'Pelanggan', value: 'member_name' },
        { text: 'CS', value: 'customerService.name' },
        { text: 'Dibuat tanggal', value: 'created' },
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
    ...mapActions('masterProductTransaction', [
      'add',
      'changeLimit',
      'goto',
      'pay',
      'delete',
      'option',
      'keywordChanged',
      'all',
      'deleteMultiple',
    ]),
    ...mapGetters('masterProductTransaction', [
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
    save() {
      if (this.validate()) {
        if (this.editState >= 0) {
          this.pay({ index: this.editState, data: this.object }).then(() => {
            this.kembalianDialog = true;
          });
        } else {
          this.add(this.object).then(() => {
            this.close();
          });
        }
      }
    },
    getColor(val) {
      return val === 'created' ? 'success' : 'info';
    },
    getLabel(val) {
      return val === 'created' ? 'Baru!' : 'Berubah!';
    },
    pageSizeChanged(val) {
      this.changeLimit(val);
    },
    editItem(item) {
      this.editState = this.data.indexOf(item);
      this.object = { ...item };
      this.object.totalPayment = 0;
      this.object.totalDiscount = 0;
      this.editDialog = true;
    },
    payItem(item) {
      this.editState = this.data.indexOf(item);
      this.object = { ...item };
      this.object.totalPayment = 0;
      this.object.totalDiscount = 0;
      this.showDialog = true;
    },
    deleteItem() {
      if (this.editState === -2) {
        this.deleteMultiple(this.selected).then(() => {
          this.close();
          this.selected.splice(0, this.selected.length);
        });
      } else {
        this.delete({ index: this.deleteIndex, data: this.object }).then(() => {
          this.close();
        });
      }
    },
    showDeleteDialog(item) {
      this.deleteIndex = this.data.indexOf(item);
      this.object = { ...item };
      this.deleteDialog = true;
    },
    close() {
      this.showDialog = false;
      this.deleteDialog = false;
      this.kembalianDialog = false;
      setTimeout(() => {
        this.object = {};
        this.editState = -1;
      }, 300);
    },
    validate() {
      return this.$refs.form.validate();
    },
    optionChanged(val) {
      this.option(val);
    },
    deleteMultipleCall() {
      this.editState = -2;
      this.deleteDialog = true;
    },
    showAdd() {
      this.showDialog = true;
      setTimeout(() => {
        this.$refs.form.resetValidation();
      }, 10);
    },
    onGotoField() {
      if (this.pagingComputed.total_page >= this.tempPageNo) {
        this.goto(this.tempPageNo);
      }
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
    calculatePrice() {
      try {
        let buf = 0;
        this.object.detailProductTransactionList.forEach((e) => {
          buf += e.product.price * e.totalItem;
        });
        return buf;
      } catch (e) {
        return 0;
      }
    },
    isPaymentValid() {
      try {
        return (Number(this.object.totalPayment) - (this.calculatePrice
        - Number(this.object.totalDiscount)) >= 0);
      } catch {
        return false;
      }
    },
    pagingComputed() {
      const paging = this.paging();
      // eslint-disable-next-line vue/no-side-effects-in-computed-properties
      this.tempPageNo = paging.page;
      return paging;
    },
    formTitle() {
      return this.editState === -1 ? 'Tambah Item' : 'Pembayaran';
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
