<template>
  <v-container fluid>
    <v-row>
      <v-col
        v-for="(item, i) in itemsDataC"
        :key="i"
        :cols="colsC"
        :lg="lgC"
        :md="mdC"
        :sm="smC"
        :xl="xlC"
      >
        <v-menu
          :close-on-content-click="false"
          open-on-hover
          top
          offset-y
          allow-overflow
          transition="slide-y-transition"
        >
          <template v-slot:activator="{on}">
            <v-card v-on="on" @click="selectedIndex = i">
              <slot v-bind:item="item" name="card"></slot>
              <v-overlay absolute v-show="selectedId == item.id">
                <v-icon color="secondary" x-large>far fa-check-circle</v-icon>
              </v-overlay>
            </v-card>
          </template>
          <slot v-bind:item="item" name="hover"></slot>
        </v-menu>
      </v-col>
      <v-col v-if="isEmpty" cols="12" class="text-center">{{ text }}</v-col>
    </v-row>
  </v-container>
</template>

<script>
export default {
  data() {
    return {
      itemsData: this.items,
      selected: null,
      selectedIndex: -1,
      selectedId: -1,
    };
  },
  props: {
    value: {
      type: Object,
      default: () => {},
    },
    items: {
      type: Array,
      default: () => [],
    },
    text: {
      type: String,
      default: 'Tidak ada data yang ditemukan',
    },
    cols: {
      type: Number,
      default: 6,
    },
    lg: {
      type: Number,
      default: 2,
    },
    md: {
      type: Number,
      default: 3,
    },
    sm: {
      type: Number,
      default: 4,
    },
    xl: {
      type: Number,
      default: 1,
    },
    filterFunction: {
      type: Function,
      default(o, s) {
        if (s === '') return true;
        // eslint-disable-next-line no-restricted-syntax
        for (const key in o) {
          // eslint-disable-next-line eqeqeq
          // eslint-disable-next-line no-constant-condition
          if (this.ignoredFieldForFilterC[key] !== true) {
            const a = (String.prototype.toLowerCase.apply(o[key] || ''));
            if (typeof (a) === 'string') {
              if (a.includes(s.toLowerCase())) {
                return true;
              }
            }
          }
        }
        return false;
      },
    },
    filter: {
      type: String,
      default: '',
    },
    ignoredFieldForFilter: {
      type: Array,
      default: () => [],
    },

  },
  computed: {
    isEmpty() {
      return this.itemsData == null || this.itemsData.length === 0;
    },
    colsC() { return this.cols; },
    lgC() { return this.lg; },
    smC() { return this.sm; },
    mdC() { return this.md; },
    xlC() { return this.xl; },
    filterC() {
      return this.filter;
    },
    itemsDataC() {
      const self = this;
      if (self.filterC === '') return this.itemsData;
      return this.itemsData.filter((v) => self.filterFunction(v, self.filterC));
    },
    ignoredFieldForFilterC() {
      const o = {};
      this.ignoredFieldForFilter.forEach((element) => {
        o[element] = true;
      });
      return o;
    },
  },
  watch: {
    items(val) {
      this.itemsData = val;
    },
    selectedIndex(i) {
      if (i >= 0) {
        this.selectedId = this.itemsData[i].id;
        this.$emit('input', this.itemsData[i]);
      }
    },
  },
};
</script>
