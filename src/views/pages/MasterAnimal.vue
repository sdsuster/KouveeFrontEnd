<template>
  <v-container ref="dashboard_drawer" tag="section" style="min-height:100%" v-resize="resize" fluid>
    <v-data-table
      :headers="headers"
      :items="data"
      v-model="selected"
      item-key="id"
      class="elevation-2 px-2"
      :items-per-page="100"
      show-select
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
          <v-btn @click="showAdd" color="secondary">
            <v-icon left small>fa-plus</v-icon>Tambah Data
          </v-btn>
          <v-dialog v-model="showDialog" max-width="500px" persistent>
            <v-form v-model="valid" ref="form" @submit.prevent="validate">
              <v-card>
                <v-card-title>
                  <span class="headline">{{ formTitle }}</span>
                </v-card-title>
                <v-divider></v-divider>

                <v-card-text class="pt-4">
                  <v-text-field
                    v-model="object.name"
                    outlined
                    :rules="rules.name"
                    dense
                    label="Nama Hewan"
                    class
                    :counter="20"
                    style
                  ></v-text-field>
                  <v-autocomplete
                    v-model="object.type"
                    :items="typeSearchComputed"
                    :search-input.sync="typeSearch"
                    :loading="typeSearchLoading"
                    :rules="rules.type"
                    return-object
                    validate-on-blur
                    no-data-text="Jenis hewan tidak ditemukan"
                    item-text="name"
                    label="Jenis Hewan (Cari..)"
                    dense
                    outlined
                  ></v-autocomplete>
                  <v-autocomplete
                    v-model="object.size"
                    :items="sizeSearchComputed"
                    :search-input.sync="sizeSearch"
                    :loading="sizeSearchLoading"
                    :rules="rules.size"
                    return-object
                    validate-on-blur
                    no-data-text="Ukuran hewan tidak ditemukan"
                    item-text="name"
                    label="Ukuran Hewan"
                    dense
                    outlined
                  ></v-autocomplete>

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
                        :rules="rules.birthDate"
                        dense
                        label="Tanggal Lahir"
                        append-icon="far fa-calendar-alt"
                        readonly
                        :value="object.birthDate"
                        v-on="on"
                      ></v-text-field>
                    </template>
                    <v-date-picker
                      locale="id"
                      v-model="object.birthDate"
                      :max="maxDate"
                      @input="showDateMenu = false"
                      color="secondary"
                    ></v-date-picker>
                  </v-menu>
                  <v-bottom-sheet v-model="userPickerDialog" scrollable >
                  <template v-slot:activator="{ on }">
                    <v-text-field
                      :value="selectedUserNameComputed"
                      label="Pemilik Hewan (Opsional)"
                      v-on="on"
                      append-icon="fa-caret-down"
                      dense
                      outlined
                      readonly
                    ></v-text-field>
                  </template>
                  <v-card>
                    <v-card-title>Pilih Pemilik</v-card-title>
                    <v-card-text  style="height: 70vh;">
                      <UserGridPicker
                      v-model="object.user"
                      @abort="userPickerDialog = false"
                      @select="userPickerDialog = false"
                    />
                    </v-card-text>
                  </v-card>
                </v-bottom-sheet>
                </v-card-text>
                <v-divider></v-divider>

                <v-card-actions class="px-4 py-2">
                  <div v-if="editState >= 0">
                    <v-icon small>fa-clock</v-icon>
                    <span class="ml-2 caption">
                      <span class="text--secondary">Dibuat:</span>
                      <span class="font-weight-bold">{{ object.created | date }}</span>
                      - {{ object.createdBy }}
                    </span>
                  </div>
                  <v-spacer></v-spacer>
                  <v-btn
                    color="secondary"
                    :disabled="!valid"
                    @click="save"
                    :loading="isLoadingComputed"
                    type="submit"
                  >Simpan</v-btn>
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
      <template v-slot:item.user.name="{ item }">
        <span>{{ item.user? (item.user.name || item.user.email) : '-' }}</span>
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
    <v-dialog v-model="deleteDialog" max-width="290" persistent>
      <v-card>
        <v-card-title class="headline">Apakah Anda yakin?</v-card-title>

        <v-card-text>
          Apakah Anda yakin ingin menghapus item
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
import UserGridPicker from '../../components/UserGridPicker.vue';

export default {
  components: { UserGridPicker },
  data() {
    return {
      userPickerDialog: false,
      showDateMenu: false,
      maxDate: new Date().toISOString().substring(0, 10),
      valid: false,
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
      expanded: [],
      singleExpand: false,
      selected: [],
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
          value: 'user.name',
        },
        {
          text: 'Tanggal Lahir',
          value: 'birthDate',
        },
        { text: 'Diperbaharui oleh', value: 'updatedBy' },
        { text: 'Diperbaharui tanggal', value: 'updated' },
        { text: 'Aksi', value: 'action', sortable: false },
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
      'update',
      'delete',
      'option',
      'keywordChanged',
      'all',
      'deleteMultiple',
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
      this.tableHeight = window.innerHeight - 122 - 80 - 64;
    },
    save() {
      if (this.validate()) {
        if (this.editState >= 0) {
          this.update({ index: this.editState, data: this.object }).then(() => {
            this.close();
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
      const buf = { ...item };
      buf.birthDate = (new Date(buf.birthDate)).toISOString().substring(0, 10);

      this.object = buf;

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
      if (this.sizeSearchLoading) return;

      this.sizeSearchLoading = true;
      this.fetchSize(val);
    },
  },
  beforeUpdate() {
    this.localSelectedPage = this.limitComputed;
  },
  created() {
    this.fetchType('');
    this.fetchSize('');
  },
};
</script>
