<template>
  <v-container fluid style="max-height: 1000px;height:2000px; overflow-y:auto">
    <v-text-field
      v-model="filter"
      outlined
      dense
      color="secondary"
      label="Cari.."
      filled
      single-line
      hide-details
      prepend-inner-icon="small fas fa-filter"
      class="ml-6 small-icon"
      style="max-width:200px"
      clearable
      :loading="loading"
    ></v-text-field>
    <grid-picker
      :ignoredFieldForFilter="ignoredFieldForFilter"
      v-model="selected"
      :items="itemsComputed"
    >
      <template v-slot:card="{item}">
        <v-card outlined>
          <v-img :src="item.photoUrl | serverImg" min-height="100" alt="foto profil"></v-img>
          <v-card-text>
            <v-row justify="center">
              <span>
                <b>{{item.name}}</b>
              </span>
            </v-row>
            <v-row justify="center">
              <span>{{item.telephone}}</span>
            </v-row>
          </v-card-text>
        </v-card>
      </template>
      <template v-slot:hover="{item}">
        <v-card class="d-flex flex-column" min-width="250" max-width="250" style="opacity:.9">
          <v-sheet class="d-flex flex-column align-center" color="secondary" dark>
            <v-avatar class="d-block mt-4" size="82">
              <v-img :src="item.photoUrl | serverImg" />
            </v-avatar>
            <span class="mt-2">
              <b>{{item.name}}</b>
            </span>
            <span class="mb-4 text--secondary caption">@{{item.username}}</span>
            <div
              class="text-center text--primary font-weight-medium"
              style="background-color: #00000033;
                        width:100%;
                        line-height:40px"
            >{{item.telephone || '-'}}</div>
          </v-sheet>
          <v-card-text>
            <div class="text--primary">
              <b>Role</b>
            </div>

            <div>
              <v-chip
                class="ma-2 flex-grow-0 flex-shrink-1"
                color="orange lighten-1"
                text-color="white"
              >
                <v-avatar color="white orange--text" left>
                  <b>{{getInitial(item.role.name)}}</b>
                </v-avatar>
                {{item.role.name}}
              </v-chip>
            </div>
            <div class="mt-2 text--primary">
              <b>Email</b>
            </div>
            <div class="text-truncate">{{ item.email }}</div>
            <div class="mt-2 text--primary">
              <b>Tanggal Lahir</b>
            </div>
            <div class="text-truncate">{{ item.birthDate | date }}</div>
            <div class="mt-2 text--primary">
              <b>Alamat</b>
            </div>
            <v-card
              class="caption pa-1 mt-1 mb-2 text--secondary"
              outlined
              style="max-height:5rem; overflow-y:auto"
            >{{item.address || '-'}}</v-card>
          </v-card-text>
        </v-card>
      </template>
    </grid-picker>
    <v-card
      class="pa-4"
      style="position: absolute; bottom: 0; left: 0; width: 100%;"
      outlined
    >
      <!-- <span class="caption ml-2 text--secondary flex-shrink-0">
        Menampilkan
        <span class="text--primary font-weight-black">
        {{ elementOffset }} sampai
        <span>{{ elementLimit }}</span>
        dari {{ pagingComputed.total_item }}
        </span> item
      </span>-->
      <v-card-actions>
        <v-spacer></v-spacer>
      <v-btn class="mr-4" color="secondary" @click="save">PILIH</v-btn>
      <v-btn color="secondary" @click="close" outlined>BATAL</v-btn>
      </v-card-actions>
    </v-card>
  </v-container>
</template>

<script>
import axios from 'axios';
import GridPicker from './GridPicker.vue';

export default {
  data() {
    return {
      selected: null,
      ignoredFieldForFilter: ['createdBy', 'updatedBy'],
      filter: '',
      items: [],
      loading: false,
      paging: {},
    };
  },
  components: { GridPicker },
  props: ['value'],
  methods: {
    close() {
      this.$emit('abort');
    },
    save() {
      this.$emit('input', this.selected);
      this.$emit('select', this.selected);
    },
    fetchUser(val) {
      axios
        .get(
          `api/user/page?offset=1&limit=50&sortBy=name&orderBy=asc&keyword=${val}`,
        )
        .then((res) => {
          this.items = res.data.data;
          this.paging = res.data.paging;
        })
        .catch(() => {
          // commit('error');
        })
        .finally(() => {
          this.loading = false;
        });
    },
    getInitial(string) {
      const names = string.split(' ');
      let initials = names[0].substring(0, 1).toUpperCase();

      if (names.length > 1) {
        initials += names[names.length - 1].substring(0, 1).toUpperCase();
      }
      return initials;
    },
  },
  computed: {
    itemsComputed() {
      return this.items;
    },
  },
  watch: {
    filter(val) {
      if (this.loading === false) {
        this.fetchUser(val);
      }
    },
    value(val) {
      if (val !== undefined && val !== null) {
        this.fetchUser(val.name || '');
      }
    },
  },
  created() {
    this.fetchUser('');
  },
};
</script>
