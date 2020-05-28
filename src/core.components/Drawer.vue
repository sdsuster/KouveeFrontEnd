<template>
  <v-navigation-drawer
    v-model="drawerData"
    fixed
    app
    mobile-break-point="1150">
    <v-list-item v-if="userC" class="px-2" style="height:80px">
      <v-list-item-avatar>
        <v-img :src="userC.photoUrl | serverImg"></v-img>
      </v-list-item-avatar>

      <v-list-item-title>{{  userC.name || userC.email }}</v-list-item-title>
    </v-list-item>

    <v-divider></v-divider>
    <v-list shaped>
      <v-list-group
        value="true"
        v-if="masterMenu.length>0"
        prepend-icon="fas fa-database"
        append-icon="fas fa-angle-down"
        no-action
      >
        <template v-slot:activator>
          <v-list-item-title >
            {{ master_title }}
          </v-list-item-title>
        </template>
        <v-list-item v-for="item in masterMenu" :key="item.title" link :to="item.link">
          <v-list-item-icon>
            <v-icon>{{ item.icon }}</v-icon>
          </v-list-item-icon>
          <v-list-item-content>
            <v-list-item-title>{{ item.title }}</v-list-item-title>
          </v-list-item-content>
        </v-list-item>
      </v-list-group>

      <v-list-item link :to="procurement.link" v-if="procurementMenu">
        <v-list-item-icon>
          <v-icon>{{ procurement.icon }}</v-icon>
        </v-list-item-icon>
        <v-list-item-content>
          <v-list-item-title>{{ procurement.title }}</v-list-item-title>
        </v-list-item-content>
      </v-list-item>
      <v-list-group
        v-if="transactionMenu.length>0"
        :prepend-icon="transaction.icon"
        append-icon="fas fa-angle-down"
        no-action
      >
        <template v-slot:activator>
          <v-list-item-title>{{ transaction.title }}</v-list-item-title>
        </template>
        <v-list-item v-for="item in transactionMenu" :key="item.title" link :to="item.link">
          <v-list-item-icon>
            <v-icon>{{ item.icon }}</v-icon>
          </v-list-item-icon>
          <v-list-item-content>
            <v-list-item-title>{{ item.title }}</v-list-item-title>
          </v-list-item-content>
        </v-list-item>
      </v-list-group>
      <v-list-item link :to="payment.link" v-if="isAuthorizedC(payment.role)">
        <v-list-item-icon>
          <v-icon>{{ payment.icon }}</v-icon>
        </v-list-item-icon>
        <v-list-item-content>
          <v-list-item-title>{{ payment.title }}</v-list-item-title>
        </v-list-item-content>
      </v-list-item>
      <v-list-item link :to="paymentService.link" v-if="isAuthorizedC(payment.role)">
        <v-list-item-icon>
          <v-icon>{{ paymentService.icon }}</v-icon>
        </v-list-item-icon>
        <v-list-item-content>
          <v-list-item-title>{{ paymentService.title }}</v-list-item-title>
        </v-list-item-content>
      </v-list-item>
      <v-divider></v-divider>
      <v-subheader>Pengguna</v-subheader>
      <v-list-item v-for="obj in userMenu.items" :key="obj.link" link :to="obj.link">
        <v-list-item-icon>
          <v-icon>{{ obj.icon }}</v-icon>
        </v-list-item-icon>
        <v-list-item-content>
          <v-list-item-title>{{ obj.title }}</v-list-item-title>
        </v-list-item-content>
      </v-list-item>
    </v-list>

    <template v-slot:append>
      <v-divider></v-divider>
      <div class="pa-2">
        <v-dialog
            v-model="logoutDialog"
            width="300">
          <template v-slot:activator="{on}">
            <v-btn v-on="on" width="80%" class="grey--text" text>
              <v-icon left>fas fa-sign-out-alt fa-flip-horizontal</v-icon>Log out
            </v-btn>
          </template>
          <v-card>
            <v-card-title>Keluar</v-card-title>
            <v-card-text>Apakah Anda yakin ingin keluar?</v-card-text>
            <v-divider></v-divider>
            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn outlined color="error" @click="logoutAction">YAKIN</v-btn>
              <v-btn outlined color="secondary" @click="logoutDialog = false">TIDAK</v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
        <v-btn class="ml-2" v-on:click="TOGLE_THEME" icon>
          <v-icon>fas fa-sun</v-icon>
        </v-btn>
      </div>
    </template>
  </v-navigation-drawer>
</template>

<script>
import { mapGetters, mapActions } from 'vuex';

export default {
  methods: {
    ...mapGetters('auth', ['user', 'isAuthorized']),
    ...mapActions('layout', ['TOGLE_THEME']),
    ...mapActions('auth', ['logout']),
    searchFocusEvent() {
      this.searchFocus = true;
    },
    searchBlurEvent() {
      this.searchFocus = false;
    },
    logoutAction() {
      this.logout().then(() => {
        this.$router.push({
          name: 'Login_',
        });
      });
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
    procurementMenu() {
      return this.isAuthorizedC(this.procurement.role);
    },
    transactionMenu() {
      return this.transaction.items.filter((item) => this.isAuthorizedC(item.role));
    },
    userPic() {
      return this.userC ? (this.$fi) : '';
    },
  },
  data() {
    return {
      drawerData: true,
      master_title: 'Master Data',
      master_role: ['owner', 'cs'],
      logoutDialog: false,
      master: [
        {
          title: 'Laporan',
          icon: 'fas fa-file-pdf',
          role: ['owner'],
          link: '/dashboard/master/report',
        },
        {
          title: 'Supplier',
          icon: 'fas fa-parachute-box',
          role: ['owner'],
          link: '/dashboard/master/supplier',
        },
        {
          title: 'Produk',
          icon: 'fas fa-boxes',
          role: ['owner'],
          link: '/dashboard/master/product',
        },
        {
          title: 'Produk Hampir Habis',
          icon: 'fas fa-boxes',
          role: ['owner'],
          link: '/dashboard/master/product-minimum',
        },
        {
          title: 'Layanan',
          icon: 'fas fa-concierge-bell',
          role: ['owner'],
          link: '/dashboard/master/service',
        },
        {
          title: 'Harga Layanan',
          icon: 'fas fa-concierge-bell',
          role: ['owner'],
          link: '/dashboard/master/service-price',
        },
        {
          title: 'Member',
          icon: 'fas fa-users',
          role: ['owner'],
          link: '/dashboard/master/member',
        },
        {
          title: 'Pegawai',
          icon: 'fas fa-people-carry',
          role: ['owner'],
          link: '/dashboard/master/staff',
        },
        {
          title: 'Hewan',
          icon: 'fas fa-paw',
          role: ['owner', 'cs'],
          link: '/dashboard/master/animal',
        },
        {
          title: 'Jenis Hewan',
          icon: 'fas fa-dog',
          role: ['owner'],
          link: '/dashboard/master/animal-type',
        },
        {
          title: 'Ukuran Hewan',
          icon: 'fas fa-cat',
          role: ['owner'],
          link: '/dashboard/master/animal-size',
        },
      ],
      procurement: {
        title: 'Pengadaan Produk',
        role: ['owner'],
        link: '/dashboard/master/procurement',
        icon: 'fas fa-first-aid',
      },
      payment: {
        title: 'Pembayaran Produk',
        role: ['owner', 'cashier'],
        link: '/dashboard/payment/product',
        icon: 'fas fa-file-invoice-dollar',
      },
      paymentService: {
        title: 'Pembayaran Layanan',
        role: ['owner', 'cashier'],
        link: '/dashboard/payment/service',
        icon: 'fas fa-file-invoice-dollar',
      },
      transaction: {
        title: 'Transaksi',
        role: ['owner', 'cs'],
        icon: 'fas fa-hand-holding-usd',
        items: [
          {
            title: 'Produk',
            role: ['owner', 'cs'],
            link: '/dashboard/transaction/product',
            icon: 'fas fa-money-bill-wave-alt',
          },
          {
            title: 'List Produk',
            role: ['owner', 'cs'],
            link: '/dashboard/master/transaction/product',
            icon: 'fas fa-eye',
          },
          {
            title: 'Layanan',
            role: ['owner', 'cs'],
            link: '/dashboard/transaction/service',
            icon: 'fas fa-money-bill-wave',
          },
          {
            title: 'List Layanan',
            role: ['owner', 'cs'],
            link: '/dashboard/master/transaction/service',
            icon: 'fas fa-eye',
          },
        ],
      },
      userMenu: {
        items: [
          {
            title: 'Ubah Profil',
            role: ['customer'],
            link: '/dashboard/profile/update',
            icon: 'fas fa-user',
          },
          {
            title: 'Riwayat Transaksi',
            role: ['customer'],
            link: '/dashboard/transaction/history',
            icon: 'fas fa-history',
          },
          {
            title: 'Transaksi Layanan',
            role: ['customer'],
            link: '/dashboard/transaction/service/my',
            icon: 'fas fa-money-bill-wave',
          },
          {
            title: 'Ganti Password',
            role: ['customer'],
            link: '/dashboard/profile/change-password',
            icon: 'fas fa-lock',
          },
          {
            title: 'Daftar Hewan',
            role: ['customer'],
            link: '/dashboard/user/animal',
            icon: 'fas fa-paw',
          },

        ],
      },
      mini: false,
    };
  },
  props: ['value'],
  watch: {
    drawerData(val) {
      this.$emit('input', val);
      return val;
    },
    value(val) {
      this.drawerData = val;
    },
  },
};
</script>
