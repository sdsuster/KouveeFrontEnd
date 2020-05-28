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
    this.$messaging.onMessage((payload) => {
      console.log(payload);
      const { data } = payload;
      const notificationTitle = data.title;
      const notificationOptions = {
        body: data.body,
        // eslint-disable-next-line prefer-template
        icon: 'http://localhost:8080/kouvee' + data.image,
      };
      navigator.serviceWorker.getRegistration('/firebase-cloud-messaging-push-scope').then((r) => {
        // eslint-disable-next-line max-len
        r.showNotification(notificationTitle, notificationOptions);
      });
      // eslint-disable-next-line max-len
      // navigator.serviceWorker.ready.then((r) => r.showNotification(notificationTitle, notificationOptions));
    });
  },
};
</script>

<style lang="css">
  .notificationCenter{
    z-index: 10000!important;
  }
</style>
