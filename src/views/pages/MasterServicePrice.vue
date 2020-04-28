<template>
  <v-container ref="dashboard_drawer" tag="section" style="min-height:100%" v-resize="resize" fluid>
    <v-data-table
      :headers="headers"
      :items="data"
      v-model="selected"
      item-key="id"
      class="elevation-2 px-2 "
      show-select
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
          <v-toolbar-title>Master Layanan Harga</v-toolbar-title>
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
          <v-dialog v-model="editDialog" max-width="500px" persistent>
            <v-form v-model="valid" ref="form" @submit.prevent="validate">
              <v-card>
                <v-card-title>
                  Ubah Harga Layanan
                </v-card-title>
                <v-card-subtitle>
                  <b>Grooming Anjing Extra Large</b>
                </v-card-subtitle>
                <v-divider></v-divider>
                <v-card-text>

                  <v-text-field
                  v-model.lazy="priceEdit"
                    ref="priceEdit"
                    outlined
                    dense
                    label="Harga"
                    class="mt-2"
                    prefix="Rp."
                    suffix="00,-"
                    :counter="18"
                    v-money="priceMask"
                    style
                  ></v-text-field>
                </v-card-text>
                <v-divider></v-divider>
                <v-card-actions class="px-4 py-2">
                  <div>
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

          <v-dialog v-model="showDialog" max-width="500px" persistent>
            <v-form v-model="valid" ref="form" @submit.prevent="validate">
              <v-card>
                <v-card-title>
                  <span class="headline">{{ formTitle }}</span>
                </v-card-title>
                <v-divider></v-divider>

                <v-card-text class="pt-4">
                  <v-stepper v-model="step" vertical>
                    <v-stepper-step
                      color="secondary"
                      edit-icon="fa-pencil"
                      :complete="step>1"
                      step="1"
                    >
                      Pilih Jenis Layanan
                      <small>Jenis layanan yang akan yang akan ditambahkan harganya</small>
                    </v-stepper-step>

                    <v-stepper-content color="secondary" step="1">
                      <v-select
                        v-model="object.service"
                        label="Jenis Layanan"
                        class="mt-2"
                        outlined
                        hide-details
                        item-text="name"
                        return-object
                        @change="onServiceSelected"
                        :items="serviceListComputed"
                      ></v-select>
                      <v-row>
                        <v-spacer></v-spacer>
                        <v-slide-x-transition>
                          <v-btn v-if="step1Completed" text @click="step+=1">
                            <v-icon left>fa-arrow-right</v-icon>Lanjut
                          </v-btn>
                        </v-slide-x-transition>
                      </v-row>
                    </v-stepper-content>

                    <v-stepper-step color="secondary"
                    :complete="step>2" step="2">Pilih jenis hewan</v-stepper-step>

                    <v-stepper-content step="2">
                      <v-autocomplete
                        label="Jenis Hewan"
                        class="mt-2"
                        outlined
                        item-text="name"
                        return-object
                        v-model="object.type"
                        no-data-text="Tidak ada jenis hewan tersedia"
                        :items="animalTypeComputed"
                        hide-details
                        @change="onTypeSelected"
                      ></v-autocomplete>
                      <v-row class="mx-1">
                        <v-btn text @click="step-=1">
                          <v-icon left>fa-arrow-left</v-icon>Kembali
                        </v-btn>
                        <v-spacer></v-spacer>
                        <v-slide-x-transition>
                          <v-btn v-if="step2Completed" text @click="step+=1">
                            <v-icon left>fa-arrow-right</v-icon>Lanjut
                          </v-btn>
                        </v-slide-x-transition>
                      </v-row>
                    </v-stepper-content>
                    <v-stepper-step color="secondary"
                    :complete="step>3" step="3">Pilih ukuran hewan</v-stepper-step>
                    <v-stepper-content step="3">
                      <v-autocomplete
                        label="Ukuran Hewan"
                        class="my-2"
                        outlined
                        hide-details
                        v-model="object.size"
                        :items="animalSizeComputed"
                        item-text="name"
                        return-object
                      ></v-autocomplete>
                      <v-row class="mx-1">
                        <v-btn text @click="step-=1">
                          <v-icon left>fa-arrow-left</v-icon>Kembali
                        </v-btn>
                        <v-spacer></v-spacer>
                        <v-slide-x-transition>
                          <v-btn v-if="step3Completed" text @click="step+=1">
                            <v-icon left>fa-arrow-right</v-icon>Lanjut
                          </v-btn>
                        </v-slide-x-transition>
                      </v-row>
                    </v-stepper-content>
                    <v-stepper-step color="secondary" :complete="step >= 4" step="4">
                      Masukan Harga
                    </v-stepper-step>
                    <v-stepper-content step="4">
                      <v-text-field
                        v-model.lazy="object.price"
                        outlined
                        :rules="rules.name"
                        dense
                        ref="priceAdd"
                        label="Harga"
                        class="mt-2"
                        prefix="Rp."
                        suffix="00,-"
                        :counter="18"
                        v-money="priceMask"
                        style
                      ></v-text-field>
                      <v-btn text @click="step-=1">
                        <v-icon left>fa-arrow-left</v-icon>Kembali
                      </v-btn>
                          <v-btn text @click="step+=1">
                            <v-icon left>fa-arrow-right</v-icon>Lanjut
                          </v-btn>
                    </v-stepper-content>
                    <v-stepper-step color="secondary" :complete="step >= 5" step="5">
                      Selesai
                      <small>Anda telah selesai, silahkan tekan tombol simpan</small>
                    </v-stepper-step>
                    <v-stepper-content step="5">
                      <v-btn text @click="step-=1">
                        <v-icon left>fa-arrow-left</v-icon>Kembali
                      </v-btn>
                    </v-stepper-content>
                  </v-stepper>
                </v-card-text>
                <v-divider></v-divider>

                <v-card-actions class="px-4 py-2">

                  <v-spacer></v-spacer>
                  <v-btn
                    color="secondary"
                    :disabled="step<4"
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
      <template v-slot:item.service.name="{ item }">
        <v-layout align-baseline row justify-space-between class="px-3">
          <span>{{item.service.name}}</span>
          <v-chip
            v-if="item.acted"
            :color="getColor(item.acted)"
            small
            class="ma-2"
            label
          >
            <v-icon small left>fa-tag</v-icon>
            {{ getLabel(item.acted) }}
          </v-chip>
        </v-layout>
      </template>
      <template v-slot:item.price="{item}">
        {{item.price | price}}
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
          Apakah Anda yakin ingin menghapus harga
          <b v-if="editState != -2">{{ object.name }}</b>
          <b v-else-if="selected[0]">{{ selected[0].service.name }}, ...</b>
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
import { VMoney } from 'v-money';

export default {
  data() {
    return {
      step: 1,
      valid: false,
      rules: {
        name: [
          (v) => !!v || 'Harga tidak boleh kosong!',
          (v) => (v && v.length <= 18) || 'Harga tidak boleh lebih dari 18',
        ],
        page: [(v) => v && v <= this.pagingComputed.total_page],
      },
      init: true,
      deleteIndex: -1,
      filter: '',
      deleteDialog: false,
      localSelectedPage: 0,
      tempPageNo: 0,
      pageMask: '####',
      priceMask: {
        precision: 0,
      },
      labelPriceMask: 'Rp. ###,###',
      object: {},
      priceEdit: 0,
      showDialog: false,
      editDialog: false,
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
        { text: 'Diperbaharui oleh', value: 'updatedBy' },
        { text: 'Diperbaharui tanggal', value: 'updated' },
        { text: 'Aksi', value: 'action', sortable: false },
        // { text: 'Iron (%)', value: 'iron' },
        // { text: '', value: 'data-table-expand' },
      ],
    };
  },
  methods: {
    ...mapActions('servicePrice', [
      'add',
      'changeLimit',
      'goto',
      'update',
      'delete',
      'option',
      'keywordChanged',
      'all',
      'deleteMultiple',
      'getAnimalTypes',
      'getAnimalSizes',
    ]),
    ...mapGetters('servicePrice', [
      'list',
      'paging',
      'totalItemSelect',
      'isLoading',
      'limit',
      'totalItem',
      'sortBy',
      'animalTypes',
      'animalSizes',
    ]),
    ...mapActions({ allService: 'service/all' }),
    ...mapGetters({ listService: 'service/list' }),
    resize() {
      this.tableHeight = window.innerHeight - 122 - 80 - 64;
    },
    save() {
      if (this.validate()) {
        if (this.editState >= 0) {
          this.object.price = this.priceEdit;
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

      this.editDialog = true;
      this.$nextTick().then(() => {
        this.$refs.priceEdit.$el.getElementsByTagName('input')[0].value = item.price;

        this.priceEdit = item.price;
      });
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
      this.editDialog = false;
      this.step = 1;
      setTimeout(() => {
        this.object = {};
        this.editState = -1;
      }, 100);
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
      this.allService();
      this.showDialog = true;
      this.$nextTick().then(() => {
        this.$refs.form.resetValidation();
        this.$refs.priceAdd.$el.getElementsByTagName('input')[0].value = 0;
        this.object.price = 0;
      });
    },
    onGotoField() {
      if (this.pagingComputed.total_page >= this.tempPageNo) {
        this.goto(this.tempPageNo);
      }
    },
    onServiceSelected(val) {
      // console.log(val);
      this.getAnimalTypes(val);
    },
    onTypeSelected() {
      this.getAnimalSizes(this.object);
    },
  },
  computed: {
    data() {
      return this.list();
    },
    serviceListComputed() {
      return this.listService();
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
    step2Completed() {
      const x = this.object.type;
      if (typeof x !== 'undefined' && x !== null) {
        // eslint-disable-next-line vue/no-side-effects-in-computed-properties
        return true;
      }
      return false;
    },
    step3Completed() {
      const x = this.object.size;
      if (typeof x !== 'undefined' && x !== null) {
        // eslint-disable-next-line vue/no-side-effects-in-computed-properties
        return true;
      }
      return false;
    },
    step1Completed() {
      const x = this.object.service;
      if (typeof x !== 'undefined' && x !== null) {
        // eslint-disable-next-line vue/no-side-effects-in-computed-properties
        return true;
      }
      return false;
    },
    animalTypeComputed() {
      return this.animalTypes();
    },
    animalSizeComputed() {
      return this.animalSizes();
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
  directives: { money: VMoney },
};
</script>
