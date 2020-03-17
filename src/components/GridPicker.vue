<template>
  <v-container fluid :style="maxHeightC+heightC+'overflow-y:auto'">
    <v-row class="align-stretch">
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
          :open-on-hover="hover"
          top
          offset-y
          allow-overflow
          transition="slide-y-transition"
        >
          <template v-slot:activator="{on}">
            <v-card flat color="transparent" class="pa-0" v-on="on" @click="selected = item">
              <slot v-bind:item="item" name="card"></slot>
              <v-overlay absolute v-show="selected.id == item.id">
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
      selected: {},
      selectedIndex: -1,
      selectedId: -1,
    };
  },
  props: {
    value: {
      type: Object,
      default: () => {},
    },
    hover: {
      type: Boolean,
      default: () => true,
    },
    items: {
      type: Array,
      default: () => [],
    },
    text: {
      type: String,
      default: 'Tidak ada data yang ditemukan',
    },
    maxHeight: {
      type: String,
    },
    height: {
      type: String,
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
            if (typeof o[key] === 'object' && o[key] != null) {
              return this.filterFunction(o[key], s);
            }
            const a = String.prototype.toLowerCase.apply(o[key] || '');
            if (typeof a === 'string') {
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
      return this.itemsDataC == null || this.itemsDataC.length === 0;
    },
    colsC() {
      return this.cols;
    },
    lgC() {
      return this.lg;
    },
    smC() {
      return this.sm;
    },
    mdC() {
      return this.md;
    },
    xlC() {
      return this.xl;
    },
    filterC() {
      return this.filter || '';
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
    maxHeightC() {
      if (this.maxHeight !== null) {
        return `max-height:${this.maxHeight};`;
      }
      return '';
    },
    heightC() {
      if (this.height !== null) {
        return `height:${this.height};`;
      }
      return '';
    },
  },
  watch: {
    items(val) {
      this.itemsData = val;
    },
    selected(v) {
      this.$emit('input', v);
    },
  },
};
</script>
