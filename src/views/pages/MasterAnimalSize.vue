<template>
  <v-container ref="dashboard_drawer" tag="section" style="min-height:100%" v-resize="resize" fluid>
    <!-- <v-data-table
      :headers="headers"
      :items="data"
      v-model="selected"
      item-key="name"
      class="elevation-2 px-2 font-weight-medium"
      show-select
      fixed-header
      hide-default-footer
      must-sort
      :height="tableHeight"
      :loading="isLoadingComputed"
      style="height: calc(100% - 10px);"
    >
      <template v-slot:top>
        <v-toolbar flat>
          <v-toolbar-title>Ukuran Hewan</v-toolbar-title>
          <v-spacer></v-spacer>
          <v-scale-transition origin="center center">
            <v-btn
              v-show="isSelectedComputed"
              color="error"
              class="mr-2"
            ><v-icon small left>fa-trash</v-icon> Hapus ({{ selected.length }})</v-btn>
          </v-scale-transition>
          <v-dialog v-model="showDialog" max-width="500px" persistent>
            <template v-slot:activator="{ on }">
              <v-btn v-on="on" color="secondary">
                <v-icon left>fa-plus</v-icon>Tambah Data
              </v-btn>
            </template>
            <v-card>
              <v-card-title>
                <span class="headline">{{ formTitle }}</span>
              </v-card-title>

              <v-card-text class="pt-4">
                <v-form v-model="valid" ref="form">
                  <v-text-field
                    v-model="object.name"
                    outlined
                    :rules="rules.name"
                    dense
                    label="Ukuran Hewan"
                    class
                    :counter="20"
                    style
                  ></v-text-field>
                </v-form>
              </v-card-text>
              <v-divider></v-divider>

              <v-card-actions class="px-4 py-2">
                <v-spacer></v-spacer>
                <v-btn
                  color="secondary"
                  :disabled="!valid"
                  @click="save"
                  :loading="isLoadingComputed"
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
          </v-dialog>
        </v-toolbar>
      </template>
      <template v-slot:item.name="{ item }">
        <v-layout align-baseline row justify-space-between>
          <span>{{item.name}}</span>
          <v-chip v-if="item.acted" :color="getColor(item.acted)" small class="ma-2" label>
            <v-icon small left>fa-tag</v-icon>
            {{ getLabel(item.acted) }}
          </v-chip>
        </v-layout>
      </template>
      <template v-slot:item.created="{ item }">
        <div class="pa-2">
          <div>
            <v-icon small>far fa-clock</v-icon>
            <span class="mx-2 font-weight-medium">{{ item.created | time}}</span>
            <b class="font-weight-black">WIB</b>
          </div>
          <div class="font-weight-medium grey--text caption">{{ item.created | date}}</div>
        </div>
      </template>
      <template v-slot:item.updated="{ item }">
        <div class="pa-2">
          <div>
            <v-icon small>far fa-clock</v-icon>
            <span class="mx-2 font-weight-medium">{{ item.updated | time}}</span>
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
      <template v-slot:no-data>
        <v-btn color="primary">Reset</v-btn>
      </template>
    </v-data-table>-->
    <DashboardTable
      v-model="selected"
      :loading="isLoadingComputed"
      :header="headers"
      :tableHeight="tableHeight"
      :data="data"
    />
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
                full-width
                class="small-textfield flex-shrink-0"
                outlined
                dark
                solo-inverted
                dense
                single-line
                v-mask="pageMask"
                hide-details
              ></v-text-field>
              <span class="caption ml-2 text--secondary flex-shrink-0">
                dari
                <span class="body-2 font-weight-black text--primary mr-2 flex-shrink-0">20</span>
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
          <b>{{ object.name }}</b>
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
}
</style>


<script>
import { mapActions, mapGetters } from 'vuex';
import DashboardTable from '../../components/DashboardTable.vue';

export default {
  components: {
    DashboardTable,
  },
  data() {
    return {
      valid: false,
      rules: {
        name: [
          (v) => !!v || 'Nama tidak boleh kosong!',
          (v) => (v && v.length <= 20) || 'Nama tidak boleh lebih dari 20',
        ],
      },
      deleteIndex: -1,
      deleteDialog: false,
      localSelectedPage: 25,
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
          sortable: false,
          value: 'name',
        },
        { text: 'Diperbaharui oleh', value: 'updatedBy' },
        { text: 'Diperbaharui tanggal', value: 'updated' },
        { text: 'Dibuat oleh', value: 'createdBy' },
        { text: 'Dibuat tanggal', value: 'created' },
        { text: 'Aksi', value: 'action', sortable: false },
        // { text: 'Iron (%)', value: 'iron' },
        // { text: '', value: 'data-table-expand' },
      ],
    };
  },
  methods: {
    ...mapActions('animalSize', [
      'all',
      'add',
      'changeLimit',
      'goto',
      'update',
      'delete',
    ]),
    ...mapGetters('animalSize', [
      'list',
      'paging',
      'totalItemSelect',
      'isLoading',
      'limit',
      'totalItem',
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
      this.object = { ...item };
      this.showDialog = true;
    },
    deleteItem() {
      this.delete({ index: this.deleteIndex, data: this.object }).then(() => {
        this.close();
      });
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
        this.$refs.form.resetValidation();
      }, 300);
    },
    validate() {
      return this.$refs.form.validate();
    },
  },
  computed: {
    data() {
      return this.list();
    },
    pagingComputed() {
      return this.paging();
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
  },
  created() {
    this.all();
  },
};
</script>
