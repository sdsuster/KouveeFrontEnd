<template>
  <v-container v-resize="resize" fluid style="overflow-y:auto">
    <div class="py-2"><span class="text--primary">
      <v-icon class="mr-2" large>fa-paw</v-icon>
      <b class="title font-weight-bold">{{animalC.name}}</b> -
      <span class="subtitle-2 font-weight-medium text--secondary">{{customerC.name}}</span>
    </span></div>
    <v-divider></v-divider>
    <v-data-iterator :items="listC" hide-default-footer >
      <template v-slot:default="props">
        <v-row>
          <v-col v-for="item in props.items" :key="item.name" cols="12" sm="6" md="4" lg="3">
            <v-card>
              <v-card-title class="subheading font-weight-bold">
                {{ item.servicePrice.service.name }}
                <span class="ml-2 caption mt-1">
                  {{item.servicePrice.type.name}}
                  {{item.servicePrice.size.name}}
                </span>
              </v-card-title>

              <v-divider></v-divider>

              <v-list dense>
                <v-list-item>
                  <v-list-item-content>Harga:</v-list-item-content>
                  <v-list-item-content class="align-end">{{ item.servicePrice.price | price }}

                  </v-list-item-content>
                </v-list-item>
                <v-list-item>
                  <v-list-item-content>Jumlah:</v-list-item-content>
                  <v-list-item-content class="align-end">{{ item.totalItem }}</v-list-item-content>
                </v-list-item>
                <v-divider></v-divider>
                <v-list-item>
                  <v-list-item-content>Sub Total:</v-list-item-content>
                  <v-list-item-content
                    class="align-end error--text"
                  >{{ item.totalItem * item.servicePrice.price | price }}</v-list-item-content>
                </v-list-item>
              </v-list>
              <v-divider></v-divider>
              <v-card-actions>
                <v-col class="pa-0">
                  <v-btn color="error" outlined width="100%">
                    <v-icon small left>fa-trash</v-icon> Hapus</v-btn>
                </v-col>

                <v-divider class="mx-2" vertical></v-divider>
                <v-col class="pa-0">
                  <v-btn color="secondary" outlined width="100%">
                    <v-icon small left>fa-pen</v-icon>Edit</v-btn>
                </v-col>
              </v-card-actions>
            </v-card>
          </v-col>
        </v-row>
      </template>

      <template v-slot:no-data>
        <div class="text-center">Tidak ada data tersedia</div>
      </template>
    </v-data-iterator>
  </v-container>
</template>
<script>
import { mapActions, mapGetters } from 'vuex';

export default {
  data() {
    return {
      procurementAccDialog: false,
      selected: null,
      detailProcurementSelected: null,
      ignoredFieldForFilter: [
        'createdBy',
        'updatedBy',
        'procurement',
        'supplier',
      ],
      filter: '',
      deleteDialog: false,
      items: [],
      rules: {
        nItem: [
          (v) => !!v || 'Jumlah pengadaan tidak boleh kosong!',
          (v) => (v && v.length <= 18)
            || 'Jumlah pengadaan tidak boleh lebih dari 18 karakter',
          (v) => (v && parseInt(v, 10) > 0) || 'Jumlah pengadaan harus lebih dari 0',
        ],
      },
      searchLoading: false,
      gridHeight: '300px',
      object: {},
      addEditDialog: false,
      editState: -1,
      deleteState: -1,
      mask: {
        precision: 0,
      },
      valid: false,
    };
  },
  props: {
    value: {},
    id: Number,
  },
  methods: {
    ...mapActions('serviceCart', [
      'deleteCart',
      'deleteAllCart',
      'updateCart',
      'confirm',
    ]),
    ...mapGetters('serviceCart', ['cart', 'isLoading', 'totalPrice', 'animal', 'customer']),
    close() {
      this.$emit('abort');
    },
    singleDelete() {
      this.deleteState = -1;
      this.deleteDialog = true;
    },
    allDelete() {
      this.deleteState = 1;
      this.deleteDialog = true;
    },
    editDialog() {
      this.object = { ...this.detailProcurementSelected };
      this.editState = 1;
      this.showDialog();
    },
    showDialog() {
      this.addEditDialog = true;
      this.$nextTick(() => {
        this.$refs.form.resetValidation();
      });
    },
    resize() {
      this.gridHeight = `${window.innerHeight - 122 - 130 - 64}px`;
    },
    validate() {
      return this.$refs.form.validate();
    },
    deleteItem() {
      if (this.deleteState < 0) {
        this.deleteCart(this.detailProcurementSelected).then(() => {
          this.deleteDialog = false;
        });
      } else {
        this.deleteAllCart().then(() => {
          this.deleteDialog = false;
        });
      }
    },

    // eslint-disable-next-line no-underscore-dangle
    save_() {
      this.updateCart(this.object).then(() => {
        // eslint-disable-next-line no-underscore-dangle
        this.close_();
      });
    },
    // eslint-disable-next-line no-underscore-dangle
    close_() {
      this.addEditDialog = false;
      this.editState = -1;
      this.object = {};
    },
    confirmCart() {
      this.confirm().then(() => {
        this.procurementAccDialog = false;
        this.$emit('confirm');
      });
    },
  },
  computed: {
    animalC() {
      return this.animal();
    },
    listC() {
      return this.cart();
    },
    isProductSelectedC() {
      return this.selected !== null;
    },
    isDetailProcurementSelectedC() {
      return this.detailProcurementSelected !== null;
    },
    totalPriceC() {
      return this.totalPrice();
    },
    isLoadingComputed() {
      return this.isLoading();
    },
    deleteDialogText() {
      return this.deleteState < 0
        ? 'Apakah Anda yakin ingin menghapus pengadaan produk'
        : 'Apakah Anda yakin ingin menghapus semua pengadaan?';
    },
    customerC() {
      return this.customer();
    },
  },
};
</script>
