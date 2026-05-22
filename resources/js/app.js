import Vue from 'vue';
import axios from 'axios';
import VueAxios from 'vue-axios';
import store from './store';
//Main pages
import App from './views/app.vue';
import VueCompositionAPI from '@vue/composition-api';

import '../css/app.css';

require('./bootstrap');

Vue.use(VueCompositionAPI);
Vue.use(VueAxios, axios);

new Vue({
    el: '#app',
    store,
    components: { App },
    render: h => h(App)
});