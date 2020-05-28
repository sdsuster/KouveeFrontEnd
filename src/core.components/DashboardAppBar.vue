<template>
  <v-app-bar
    id="app-bar"
    fixed
    :color="$vuetify.theme.dark ? 'orange lighten-1' : 'primary'"
    dark
    height="80"
    app
  >
    <v-btn v-on:click="drawerData = !drawerData" icon>
      <v-icon>fas fa-ellipsis-v</v-icon>
    </v-btn>
      <v-text-field
        filled
        rounded
        class="search_box"
        dense
        solo-inverted
        v-on:focus="searchFocusEvent"
        v-on:blur="searchBlurEvent"
        placeholder="Cari.."
        clearable
        v-model="keyword"
        @keyup.enter.native="onSearch"
      >
        <template v-slot:prepend-inner>
          <v-icon
            :color="searchFocus ? 'primary' : 'light'"
            style="font-size:16px"
            class
          >fas fa-search</v-icon>
        </template>
      </v-text-field>

    <v-spacer></v-spacer>
    <v-menu
      transition="slide-y-transition"
      bottom
      left
      offset-y
      offset-x
      v-model="notifopen"
      max-width="450"
      max-height="500"
    >
      <template v-slot:activator="{ on }">
        <v-btn v-on="on" icon class="mr-4">
          <v-icon >far fa-bell</v-icon>
        </v-btn>
      </template>

      <v-card :loading="loading">
        <v-list  three-line>
          <template v-for="(item, id) in items">
          <v-list-item
            :key="id"
          >
          <v-list-item-avatar>
              <img :src="item.product.photoUrl | serverImg" alt="Avatar">
            </v-list-item-avatar>

            <v-list-item-content>
              <v-list-item-title>Stock {{ item.product.name }} Hampir Habis</v-list-item-title>

              <v-list-item-subtitle>Produk ({{ item.product.name }}) saat ini hanya tersisa
                {{ item.product.stock }} {{ item.product.unit }}

              </v-list-item-subtitle>
              <v-divider></v-divider>
            </v-list-item-content>
          </v-list-item>

          <v-divider
            v-if="id + 1 < items.length"
            :key="id"
          ></v-divider>
        </template>

        </v-list>
      </v-card>
    </v-menu>
  </v-app-bar>
</template>

<style lang="css" scoped>
    .search_box{
        max-height: 40px;
        width: 270px;
        max-width: 270px !important;
        transition: .5s;
    }
    .search_box.v-input--is-focused{
        width: 320px !important;
        max-width: 320px !important;
        transition: .5s;
    }
</style>
<script>
import { mapGetters, mapActions } from 'vuex';

export default {
  data() {
    return {
      searchFocus: false,
      drawerData: true,
      keyword: '',
      notifopen: false,
    };
  },
  computed: {
    items() {
      return this.list();
    },
    loading() {
      return this.isLoading();
    },
  },
  methods: {
    ...mapGetters('notification', ['list', 'isLoading']),
    ...mapActions('notification', ['all']),
    searchFocusEvent() {
      this.searchFocus = true;
    },
    searchBlurEvent() {
      this.searchFocus = false;
    },
    onSearch() {
      this.$router.push(`?keyword=${this.keyword}`);
    },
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
    notifopen(value) {
      if (value === true) {
        this.all();
      }
    },
  },
};
</script>
