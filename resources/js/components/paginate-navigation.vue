<template>
    <nav class="comments__pagination">
        <button
            :disabled="currentPage === 1"
            @click="$emit('goToPage', currentPage - 1)"
            class="pagination__btn pagination__btn--prev"
        >
            Назад
        </button>
        <button
            v-for="page in totalPages"
            :key="page"
            :class="[
            'pagination__btn',
            { 'pagination__btn--active': page === currentPage }
            ]"
            @click="$emit('goToPage', page)"
        >
        {{ page }}
        </button>
        <button
            :disabled="currentPage === totalPages"
            @click="$emit('goToPage', currentPage + 1)"
            class="pagination__btn pagination__btn--next"
        >
            Вперёд
        </button>
    </nav>
    </template>
    
<script>
import store from '../store';
import { computed } from '@vue/composition-api';

export default {
    setup() {
        const totalPages = computed(() => store.getters.totalPages);

        const currentPage = computed(() => store.state.currentPage);

        return {
            totalPages,
            currentPage,
        };
    }
}
</script>

<style scoped>
.pagination__btn {
  padding: 8px 16px;
  border: 1px solid #d8dce3;
  border-radius: 4px;
  background: white;
  cursor: pointer;
}

.pagination__btn:hover:not(:disabled) {
  background: #f5f5f5;
  border-color: #aaa;
}

.pagination__btn--active {
  background: #4a90d9;
  color: #fff;
  border: none;
}

.pagination__btn--prev,
.pagination__btn--next {
  font-weight: 600;
}

.pagination__btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>