<template>
<router-view></router-view>
</template>

<script>
import { mapActions } from 'vuex';

export default {
  methods: {
    ...mapActions('auth', ['refresh']),
  },
  created() {
    this.refresh();
    this.$messaging.onMessage((payload) => console.log('Message received. ', payload));
  },
};
</script>

<style lang="css">
  .notificationCenter{
    z-index: 10000!important;
  }
</style>
