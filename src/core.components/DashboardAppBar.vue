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
    <v-btn icon class="mr-4">
      <v-icon >far fa-bell</v-icon>
    </v-btn>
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
export default {
  data() {
    return {
      searchFocus: false,
      drawerData: true,
      keyword: '',
    };
  },
  methods: {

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
  },
};
</script>
