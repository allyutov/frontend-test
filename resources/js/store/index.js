import Vue from 'vue';
import Vuex from 'vuex';
import axios from 'axios';

Vue.use(Vuex);

export default new Vuex.Store({
    state: {
        comments: [],
        currentPage: 1,
        pageSize: 3,
        sortBy: 'id',
        sortOrder: 'desc',
        loading: false,
        error: null,
    },
    getters: {
        sortedComments(state) {
            const list = [...state.comments];

            const dir = state.sortOrder === 'asc' ? 1 : -1;

            list.sort((a, b) => {
                if (state.sortBy === 'id') {
                    return (Number(a.id) - Number(b.id)) * dir;
                }
                
                const da = new Date(a.date.split('-').reverse().join('-'));

                const db = new Date(b.date.split('-').reverse().join('-'));

                return (da - db) * dir;
            })

            return list;
        },

        totalPages(state, getters) {
            return Math.max(1, Math.ceil(getters.sortedComments.length / state.pageSize));
        },

        paginatedComments(state, getters) {
            const start = (state.currentPage - 1) * state.pageSize;

            return getters.sortedComments.slice(start, start + state.pageSize);
        },

        error: (state) => state.error,
    },
    actions: {
        async getComments({ commit, state }) {
            commit('setLoading', true);

            commit('clearError');

            try {
                const { data } = await axios.get('/api/comments');
                commit('setComments', data);
            } catch (e) {
                commit('setError', e);
            } finally {
                commit('setLoading', false);
            }
        },

        async addComment({ commit }, payload) {
            commit('clearError');

            try {
                const { data } = await axios.post('/api/comments', {
                    name: payload.name,
                    text: payload.text,
                    date: payload.date,
                });
    
                commit('addComment', data);
            } catch (e) {
                commit('setError', e);
            }
        },

        async updateComment({ commit }, payload) {
            commit('clearError');

            try {
                await axios.patch(`/api/comments/${payload.id}`, {
                    name: payload.name,
                    text: payload.text,
                    date: payload.date,
                });
    
                commit('updateComment', payload);
            } catch (e) {
                commit('setError', e);
            }
        },

        async deleteComment({ commit }, id) {
            commit('clearError');
            
            try {
                await axios.delete(`/api/comments/${id}`);

                commit('removeComment', id);
            } catch (e) {
                commit('setError', e);
            }
        }
    },
    mutations: {
        setComments(state, comments) {
            state.comments = comments;
            state.currentPage = 1;
        },

        addComment(state, comment) {
            state.comments.push(comment);
            state.currentPage = 1;
        },

        setPage(state, page) {
            state.currentPage = page;
        },

        setSort(state, { sortBy, sortOrder }) {
            state.sortBy = sortBy;

            state.sortOrder = sortOrder;

            state.currentPage = 1;
        },

        removeComment(state, id) {
            state.comments = state.comments.filter(comment => comment.id !== id);
        },

        updateComment(state, payload) {
            state.comments = state.comments.map(comment =>
                comment.id === payload.id ? payload : comment
              );
        },

        setLoading(state, value) {
            state.loading = value;
        },

        setError(state, error) {
            state.error = error;
        },

        clearError(state) {
            state.error = null;
        }
    },
});