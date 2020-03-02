<template>
  <v-data-table
    :headers="header"
    :items="data"
    v-model="selected"
    :item-key="tableKey"
    class="elevation-2 px-2 font-weight-medium"
    show-select
    fixed-header
    hide-default-footer
    :options="optionsUpdate"
    :height="tableHeight"
    :loading="loading"
  >
    <!-- <template v-slot:top>
      <v-toolbar flat>
        <v-toolbar-title>Ukuran Hewan</v-toolbar-title>
        <v-spacer></v-spacer>
        <v-scale-transition origin="center center">
          <v-btn v-show="isSelectedComputed" color="error" class="mr-2">
            <v-icon small left>fa-trash</v-icon>
            Hapus ({{ selected.length }})
          </v-btn>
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
    </template> -->
  </v-data-table>
</template>

<script>

export default {
  data() {
    return {
      selected: this.value,
      data_: this.data,
      header_: this.header,
      loading_: this.loading,
      tableHeight_: this.tableHeight,
    };
  },
  props: {
    value: Array,
    header: Array,
    data: Array,
    optionsUpdate: {
      type: Function,
      default(val) {
        this.$emit('options', val);
      },
    },
    tableKey: {
      type: String,
      default: 'id',
    },
    loading: Boolean,
    tableHeight: {
      type: Number,
      default: 300,
    },
  },
  computed: {
  },
  methods: {

  },
  watch: {
    loading(val) {
      // eslint-disable-next-line no-underscore-dangle
      this.loading_ = val;
    },
    tableHeight(v) {
      // eslint-disable-next-line no-underscore-dangle
      this.tableHeight_ = v;
    },
    value(v) {
      this.selected = v;
    },
    header(v) {
      // eslint-disable-next-line no-underscore-dangle
      this.header_ = v;
    },
    data(v) {
      // eslint-disable-next-line no-underscore-dangle
      this.data_ = v;
    },
    selected(v) {
      this.$emit('input', v);
    },
  },
};
</script>
