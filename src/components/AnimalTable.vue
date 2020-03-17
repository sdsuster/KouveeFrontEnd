<template>
  <v-container
    style="min-height:100%; background-color:transparent;"
    v-resize="resize"
    fluid
  >
    <v-data-table
      :headers="headers"
      :items="data"
      v-model="selected"
      item-key="id"
      class="elevation-2 px-2"
      fixed-header
      :sort-by="sortByComputed"
      hide-default-footer
      show-select
      single-select
      must-sort
      :search="filter"
      @update:options="optionChanged"
      :height="tableHeight"
      :loading="isLoadingComputed"
    >
      <template v-slot:top>
        <v-toolbar flat>
          <v-toolbar-title>Hewan</v-toolbar-title>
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
      <template v-slot:item.birthDate="{ item }">
        <span>{{ item.birthDate | date }}</span>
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
      <template v-slot:item.user="{ item }">
        <span>{{ item.user? item.user.name: '-'}}</span>
      </template>
      <template v-slot:expanded-item="{ headers }">
        <td :colspan="headers.length">Peek-a-boo!</td>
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
          <v-card class="d-inline-flex pa-2 align-center" outlined>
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

export default {
  data() {
    return {
      userPickerDialog: false,
      showDateMenu: false,
      maxDate: new Date().toISOString().substring(0, 10),
      valid: false,
      selected: [],
      rules: {
        name: [
          (v) => !!v || 'Nama tidak boleh kosong!',
          (v) => (v && v.length <= 20) || 'Nama tidak boleh lebih dari 20',
        ],
        page: [(v) => v && v <= this.pagingComputed.total_page],
        type: [(v) => !!v || 'Tipe hewan tidak boleh kosong'],
        size: [(v) => !!v || 'Ukuran hewan tidak boleh kosong'],
        birthDate: [(v) => !!v || 'Tanggal lahir tidak boleh kosong'],
      },
      deleteIndex: -1,
      filter: '',
      typeSearch: null,
      typeSearchLoading: false,
      typeList: [],
      sizeSearch: null,
      sizeSearchLoading: false,
      sizeList: [],
      deleteDialog: false,
      localSelectedPage: 0,
      tempPageNo: 0,
      pageMask: '####',
      object: {},
      showDialog: false,
      editState: -1,
      editText: '',
      tableHeight: 300,
      headers: [
        {
          text: 'Nama',
          align: 'start',
          value: 'name',
        },
        {
          text: 'Jenis',
          value: 'type.name',
        },
        {
          text: 'Ukuran',
          value: 'size.name',
        },
        {
          text: 'Pemilik',
          value: 'user',
        },
        {
          text: 'Tanggal Lahir',
          value: 'birthDate',
        },
        { text: 'Diperbaharui oleh', value: 'updatedBy' },
        { text: 'Diperbaharui tanggal', value: 'updated' },
        // { text: 'Iron (%)', value: 'iron' },
        // { text: '', value: 'data-table-expand' },
      ],
    };
  },
  methods: {
    ...mapActions('animal', [
      'add',
      'changeLimit',
      'goto',
      'option',
      'keywordChanged',
      'all',
    ]),
    ...mapGetters('animal', [
      'list',
      'paging',
      'totalItemSelect',
      'isLoading',
      'limit',
      'totalItem',
      'sortBy',
    ]),
    resize() {
      this.tableHeight = window.innerHeight - 122 - 80 - 64 - this.offsetYC;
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
    fetchType(val) {
      axios
        .get(
          `${'api/animal-type'}/page?offset=1&limit=10&sortBy=name&orderBy=asc&keyword=${val}`,
        )
        .then((res) => {
          this.typeList = res.data.data;
        })
        .catch(() => {
          // commit('error');
        })
        .finally(() => {
          this.typeSearchLoading = false;
        });
    },
    fetchSize(val) {
      axios
        .get(
          `${'api/animal-size'}/page?offset=1&limit=10&sortBy=name&orderBy=asc&keyword=${val}`,
        )
        .then((res) => {
          this.sizeList = res.data.data;
        })
        .catch(() => {
          // commit('error');
        })
        .finally(() => {
          this.sizeSearchLoading = false;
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
    formTitle() {
      return this.editState === -1 ? 'Tambah Item' : 'Ubah Item';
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
    typeSearchComputed() {
      if (!this.typeList) return [];

      return this.typeList;
    },
    sizeSearchComputed() {
      if (!this.sizeList) return [];

      return this.sizeList;
    },
    selectedUserNameComputed() {
      if (this.object.user === undefined || this.object.user == null) {
        return '';
      }
      return this.object.user.name;
    },
    offsetYC() {
      return this.offsetY;
    },
  },
  watch: {
    $route(to) {
      this.keywordChanged(to.query.keyword);
    },
    typeSearch(val) {
      if (this.typeSearchLoading) return;

      this.typeSearchLoading = true;
      this.fetchType(val);
    },
    sizeSearch(val) {
      if (this.SizeSearchLoading) return;

      this.SizeSearchLoading = true;
      this.fetchSize(val);
    },
    selected(val) {
      this.$emit('input', val);
    },
  },
  beforeUpdate() {
    this.localSelectedPage = this.limitComputed;
  },
  created() {
    this.fetchType('');
    this.fetchSize('');
  },
  props: {
    offsetY: {
      type: Number,
      default: 0,
    },
    value: Array,
  },
};
</script>
