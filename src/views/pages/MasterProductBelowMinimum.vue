<template>
  <v-container ref="dashboard_drawer" tag="section" style="min-height:100%" v-resize="resize" fluid>
    <v-data-table
      :headers="headers"
      :items="data"
      :items-per-page="100"
      item-key="id"
      class="elevation-2 px-2"
      fixed-header
      :sort-by="sortByComputed"
      hide-default-footer
      must-sort
      :search="filter"
      @update:options="optionChanged"
      :height="tableHeight"
      :loading="isLoadingComputed"
    >
      <template v-slot:top>
        <v-toolbar flat>
          <v-toolbar-title>Produk Hampir Habis</v-toolbar-title>
          <v-btn icon :loading="isLoadingComputed" @click="allMinimum()" class="ml-4">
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
      <template v-slot:item.photoUrl="{item}">
        <v-avatar tile size="62" class="my-2">
          <v-img :src="item.photoUrl | serverImg" alt="Gambar Produk" />
        </v-avatar>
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
      <template v-slot:item.price="{ item }">
        <span>{{item.price | price}}</span>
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
        <v-icon small class="mr-2" @click="editItem(item)">fa-pencil-alt</v-icon>
        <v-icon small @click="showDeleteDialog(item)">fa-trash-alt</v-icon>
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
                  @input="gotoMinimum"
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
import axios from 'axios';
import { VMoney } from 'v-money';

const supplierEndpoint = 'api/supplier';

export default {
  data() {
    return {
      valid: false,
      supplierSearch: null,
      supplierSearchLoading: false,
      selectedImage: null,
      rules: {
        name: [
          (v) => !!v || 'Nama tidak boleh kosong!',
          (v) => (v && v.length <= 30) || 'Nama tidak boleh lebih dari 30 karakter',
        ],
        page: [(v) => v && v <= this.pagingComputed.total_page],
        supplier: [(v) => v != null || 'Supplier tidak boleh kosong!'],
        minimum: [(v) => (v && v.length <= 18) || 'Minimum terlalu besar'],
        price: [(v) => (v && v.length <= 18) || 'Harga terlalu besar'],
        unit: [
          (v) => !!v || 'Unit tidak boleh kosong!',
          (v) => (v && v.length <= 10) || 'Unit tidak boleh lebih dari 10 karakter',
        ],
        image: [(v) => (!!v || this.editState >= 0) || 'Gambar tidak boleh kosong!'],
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
          text: 'Gambar',
          align: 'start',
          value: 'photoUrl',
        },
        {
          text: 'Nama',
          align: 'start',
          value: 'name',
        },
        {
          text: 'Supplier',
          value: 'supplier.name',
        },
        {
          text: 'Harga',
          value: 'price',
        },
        {
          text: 'Stok',
          value: 'stock',
        },
        {
          text: 'Minimal',
          value: 'minimum',
        },
        {
          text: 'Terjual',
          value: 'totalSold',
        },
        { text: 'Diperbaharui tanggal', value: 'updated' },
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
    ...mapActions('product', [
      'add',
      'changeLimitMinimum',
      'gotoMinimum',
      'update',
      'delete',
      'optionMinimum',
      'keywordChangedMinimum',
      'allMinimum',
      'deleteMultiple',
    ]),
    ...mapGetters('product', [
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
          if (this.selectedImage != null) {
            this.object.photoUrl = this.selectedImage;
          }
          this.update({ index: this.editState, data: this.object }).then(() => {
            this.close();
          });
        } else {
          if (this.selectedImage != null) {
            this.object.photoUrl = this.selectedImage;
          }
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
      this.changeLimitMinimum(val);
    },
    editItem(item) {
      this.supplierList = [item.supplier];
      this.editState = this.data.indexOf(item);
      this.object = { ...item };
      this.object.price = item.price;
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
      this.supplierSearch = null;
      this.selectedImage = null;
      setTimeout(() => {
        this.object = {};
        this.editState = -1;
      }, 300);
    },
    validate() {
      return this.$refs.form.validate();
    },
    optionChanged(val) {
      this.optionMinimum(val);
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
        this.gotoMinimum(this.tempPageNo);
      }
    },
    fetchSupplier(val) {
      axios
        .get(
          `${supplierEndpoint}/page?offset=1&limit=10&sortBy=name&orderBy=asc&keyword=${val}`,
        )
        .then((res) => {
          this.supplierList = res.data.data;
        })
        .catch(() => {
          // commit('error');
        })
        .finally(() => {
          this.supplierSearchLoading = false;
        });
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
    isSelectedComputed() {
      return this.selected.length !== 0;
    },
    sortByComputed() {
      return this.sortBy();
    },
    photoUrlComputed() {
      if (this.selectedImage) {
        return URL.createObjectURL(this.selectedImage);
      }
      if (typeof this.object.photoUrl === 'string') {
        return this.$options.filters.serverImg(this.object.photoUrl);
      }
      // eslint-disable-next-line global-require
      return require('../../assets/img-placeholder.png');
    },
  },
  watch: {
    $route(to) {
      this.keywordChangedMinimum(to.query.keyword);
    },
  },
  beforeUpdate() {
    this.localSelectedPage = this.limitComputed;
  },
  created() {
  },
  directives: { money: VMoney },
};
</script>
