<template>
  <v-container id="tes">


  </v-container>
</template>
<style lang="scss" scoped></style>

<script>
import { mapGetters, mapActions } from 'vuex';

export default {
  methods: {
    ...mapGetters('auth', ['user', 'isAuthorized']),
    ...mapActions('layout', ['TOGLE_THEME']),
    searchFocusEvent() {
      this.searchFocus = true;
    },
    searchBlurEvent() {
      this.searchFocus = false;
    },
  },
  computed: {
    userC() {
      return this.user();
    },
    isAuthorizedC(roleAcess) {
      return this.isAuthorized(roleAcess);
    },
    masterMenu() {
      return this.master.filter((item) => this.isAuthorizedC(item.role));
    },
  },
  data() {
    return {
      searchFocus: false,
      drawer: true,
      master_title: 'Master Data',
      master_role: ['owner'],
      master: [
        {
          title: 'Produk',
          icon: 'fas fa-boxes',
          role: ['owner'],
          link: 'master/product',
        },
        {
          title: 'Layanan',
          icon: 'fas fa-concierge-bell',
          role: ['owner'],
          link: './master/member',
        },
        {
          title: 'Member',
          icon: 'fas fa-users',
          role: ['owner'],
          link: 'master/member',
        },
        {
          title: 'Pegawai',
          icon: 'fas fa-people-carry',
          role: ['owner'],
          link: 'master/member',
        },
        {
          title: 'Hewan',
          icon: 'fas fa-paw',
          role: ['owner'],
          link: 'master/animal',
        },
        {
          title: 'Jenis Hewan',
          icon: 'fas fa-dog',
          role: ['owner'],
          link: 'master/animal-type',
        },
        {
          title: 'Ukuran Hewan',
          icon: 'fas fa-cat',
          role: ['owner'],
          link: '/master/animal-size',
        },
      ],
      procurement: {
        title: 'Pengadaan Produk',
        role: ['owner'],
        link: 'procurement',
        icon: 'fas fa-first-aid',
      },
      payment: {
        title: 'Pembayaran',
        role: ['owner', 'cashier'],
        link: 'payment',
        icon: 'fas fa-file-invoice-dollar',
      },
      transaction: {
        title: 'Transaksi',
        role: ['owner'],
        icon: 'fas fa-hand-holding-usd',
        items: [
          {
            title: 'Produk',
            role: ['owner', 'cs'],
            link: 'transaction/product',
            icon: 'fas fa-money-bill-wave-alt',
          },
          {
            title: 'Layanan',
            role: ['owner', 'cs'],
            link: 'transaction/product',
            icon: 'fas fa-money-bill-wave',
          },
        ],
      },
      mini: false,
    };
  },
};
</script>
