import Vue from 'vue';
import VueRouter from 'vue-router';
// import Home from '../views/Index.vue';
import Dashboard from '../views/Dashboard.vue';
import store from '../store';

Vue.use(VueRouter);

const routes = [
  {
    path: '/dashboard',
    name: 'Home',
    component: Dashboard,
    meta: {
      auth: true,
    },
    children: [
      {
        path: '/about',
        name: 'About',
        // route level code-splitting
        // this generates a separate chunk (about.[hash].js) for this route
        // which is lazy-loaded when the route is visited.
        component: () => import(/* webpackChunkName: "about" */ '../views/About.vue'),
      },
      {
        path: 'master/animal-size',
        name: 'AnimalSize',
        meta: {
          auth: true,
        },
        // route level code-splitting
        // this generates a separate chunk (about.[hash].js) for this route
        // which is lazy-loaded when the route is visited.
        component: () => import(/* webpackChunkName: "about" */ '../views/pages/MasterAnimalSize.vue'),
      },
      {
        path: 'master/animal-type',
        name: 'AnimalType',
        meta: {
          auth: true,
        },
        // route level code-splitting
        // this generates a separate chunk (about.[hash].js) for this route
        // which is lazy-loaded when the route is visited.
        component: () => import(/* webpackChunkName: "about" */ '../views/pages/MasterAnimalType.vue'),
      },
      {
        path: 'master/supplier',
        name: 'Supplier',
        meta: {
          auth: true,
        },
        // route level code-splitting
        // this generates a separate chunk (about.[hash].js) for this route
        // which is lazy-loaded when the route is visited.
        component: () => import(/* webpackChunkName: "about" */ '../views/pages/MasterSupplier.vue'),
      },
      {
        path: 'master/service',
        name: 'Service',
        meta: {
          auth: true,
        },
        // route level code-splitting
        // this generates a separate chunk (about.[hash].js) for this route
        // which is lazy-loaded when the route is visited.
        component: () => import(/* webpackChunkName: "about" */ '../views/pages/MasterService.vue'),
      },
      {
        path: 'master/service-price',
        name: 'ServicePrice',
        meta: {
          auth: true,
        },
        // route level code-splitting
        // this generates a separate chunk (about.[hash].js) for this route
        // which is lazy-loaded when the route is visited.
        component: () => import(/* webpackChunkName: "about" */ '../views/pages/MasterServicePrice.vue'),
      },
    ],
  },
  {
    path: '/login',
    meta: {
      auth: false,
    },
    // route level code-splitting
    // this generates a separate chunk (about.[hash].js) for this route
    // which is lazy-loaded when the route is visited.
    component: () => import(/* webpackChunkName: "about" */ '../views/Flat.vue'),
    children: [
      {
        path: '',
        name: 'Login_',
        meta: {
          auth: false,
        },
        component: () => import('../views/pages/Login.vue'),
      },
    ],
  },

];

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes,
});

router.beforeEach((to, from, next) => {
  if (to.matched.some((record) => record.meta.auth)) {
    if (store.getters['auth/isLoggedIn']) {
      next();
      return;
    }
    next({ name: 'Login' });
  } else if (to.meta.auth === false) {
    if (store.getters['auth/isLoggedIn']) {
      next('404');
    } else {
      next();
    }
  } else {
    next();
  }
});

export default router;
