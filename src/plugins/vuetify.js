import Vue from 'vue';
import Vuetify, { colors } from 'vuetify/lib';

import id from 'vuetify/es5/locale/id';

const dark = JSON.parse(localStorage.getItem('dark_theme'));

Vue.use(Vuetify);
export default new Vuetify({
  lang: {
    locales: { id },
    current: 'id',
  },
  icons: {
    iconfont: 'fa',
  },
  theme: {
    themes: {
      light: {
        primary: colors.orange.darken1,
        secondary: colors.deepPurple.darken2,
        accent: '#c51162',
        background: '#fff', // Not automatically applied
      },
      dark: {
        primary: colors.orange.lighten3,
        secondary: colors.deepPurple.lighten2,
        accent: '#c51162',
        success: colors.green,
        background: '#121212', // Not automatically applied
      },
    },
    dark: dark || false,
  },
});
