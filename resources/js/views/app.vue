<template>
    <section class="comments">
        <div
            v-if="!loading"
            class="comments__layout">
            <div class="comments__content">
                <ul v-if="comments.length > 0" class="comments__list">
                    <CommentItem
                        v-for="comment in paginatedComments"
                        :key="comment.id"
                        :comment="comment"
                        class="comments__item"
                        @deleteComment="deleteComment"
                        @editComment="editComment"
                    />
                </ul>
                <p
                    v-if="!comments.length"
                    class="comments__empty"
                >Комментариев нет</p>
                <PaginateNavigation
                    v-if="totalPages > 1"
                    @goToPage="goToPage"
                />
                <form
                    class="comments__form comment-form"
                    @submit.prevent="addComment"
                >
                    <div class="form-field">
                        <label for="name" class="form-field__label">Имя</label>
                        <input
                            id="name"
                            type="text"
                            class="form-field__control"
                            v-model="name"
                            placeholder="Ваше имя"
                            autocomplete="off"
                        >
                    </div>
                    <div class="form-field">
                        <label for="comment-text" class="form-field__label">Комментарий</label>
                        <textarea
                            id="comment-text"
                            class="form-field__control"
                            v-model="commentText"
                            placeholder="Текст комментария..."
                        rows="4"
                        ></textarea>
                    </div>
                    <div class="form-field">
                        <label for="picker" class="form-field__label">Дата</label>
                        <Datepicker
                            v-model="commentDate"
                            :lang="lang"
                            :editable="false"
                            id="picker"
                            format="DD-MM-YYYY"
                            value-type="format"
                            class="form-field__datepicker"
                        ></Datepicker>
                    </div>
                    <p v-if="error" class="error-message">
                        {{ error.message || 'Что-то пошло не так' }}
                    </p>
                    <div>
                        <button
                            type="submit"
                            class="comment-form__submit btn btn--primary"
                            :disabled="!isFormValid"
                        >
                            {{ commentIsEdit ? 'Обновить' : 'Отправить' }}
                        </button>
                        <button v-if="commentIsEdit"
                            type="button"
                            class="btn btn--secondary"
                            @click="cancelEditComment">
                            Отмена
                        </button>
                    </div>
                </form>
            </div>
            <fieldset
                v-if="comments.length > 1"
                class="comments__sort sort-controls"
            >
                <select id="sort-by" v-model="sortBy" @change="changeSort" class="sort-controls__select">
                    <option value="id">По id</option>
                    <option value="date">По дате</option>
                </select>
                <select id="sort-order" v-model="sortOrder" @change="changeSort" class="sort-controls__select">
                    <option value="asc">По возрастанию</option>
                    <option value="desc">По убыванию</option>
                </select>
            </fieldset>
        </div>
    </section>
</template>

<script>
import Datepicker from 'vue2-datepicker';
import 'vue2-datepicker/index.css';
import 'vue2-datepicker/locale/ru';
import { ref, computed, onMounted } from '@vue/composition-api';
import store from '../store';
import CommentItem from '../components/comment-item.vue';
import PaginateNavigation from '../components/paginate-navigation.vue';

export default {
    components: {
        CommentItem,
        PaginateNavigation,
        Datepicker,
    },
    setup() {
        const comments = computed(() => store.state.comments || []);

        const totalPages = computed(() => store.getters.totalPages);

        const paginatedComments = computed(() => store.getters.paginatedComments);

        const error = computed(() => store.state.error);

        const loading = computed(() => store.state.loading);

        const name = ref('');

        const commentText = ref('');

        const commentDate = ref('');

        const commentIsEdit = ref(false);

        const currentComment = ref(null);

        const sortBy = ref(store.state.sortBy);

        const sortOrder = ref(store.state.sortOrder);

        const lang = {
            formatLocale: {
                firstDayOfWeek: 1,
            },
            monthBeforeYear: false,
        };

        const isFormValid = computed(() => {
            return (
                name.value.trim().length > 0 &&
                commentText.value.trim().length > 0 &&
                commentDate.value
            );
        });

        const resetForm = () => {
            name.value = '';

            commentText.value = '';

            commentDate.value = '';

            commentIsEdit.value = false;

            currentComment.value = null;
        };

        const loadComments = () => {
            store.dispatch('getComments');
        };

        const addComment = async () => {
            const payload = {
                name: name.value,
                text: commentText.value,
                date: commentDate.value,
            };

            if (commentIsEdit.value) {
                await store.dispatch('updateComment', {
                    ...payload,
                    id: currentComment.value.id,
                });
            } else {
                await store.dispatch('addComment', payload);
            }

            resetForm();
        };

        const deleteComment = async (id) => {
            await store.dispatch('deleteComment', id);

            if (
                commentIsEdit.value &&
                currentComment.value?.id === id
            ) {
                resetForm();
            }
        };

        const editComment = (id) => {
            const comment = comments.value.find(
                (comment) => comment.id === id
            );

            if (!comment) {
                return;
            }

            currentComment.value = comment;

            name.value = comment.name;

            commentText.value = comment.text;

            commentDate.value = comment.date;

            commentIsEdit.value = true;
        };

        const cancelEditComment = () => {
            resetForm();
        }

        const goToPage = (page) => {
            store.commit('setPage', page);
        };

        const changeSort = () => {
            store.commit('setSort', {
                sortBy: sortBy.value,
                sortOrder: sortOrder.value,
            });
        };

        onMounted(() => {
            loadComments();
        });

        return {
            comments,
            paginatedComments,
            totalPages,

            name,
            commentText,
            commentDate,
            commentIsEdit,

            isFormValid,

            sortBy,
            sortOrder,

            lang,
            error,
            loading,

            addComment,
            deleteComment,
            editComment,
            cancelEditComment,
            goToPage,
            changeSort,
        };
    }
}
</script>

<style scoped>
.comments {
  max-width: 1000px;
  margin: 0 auto;
  background: #fff;
}

.comments__layout {
  display: flex;
  gap: 32px;
  flex-direction: column-reverse;
  padding: 20px;
}

@media screen and (min-width: 768px) {
    .comments__layout {
        align-items: flex-start;
        flex-direction: row;
    }
}

.comments__content {
  flex: 1;
  min-width: 0;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  padding: 0 20px;
}

.comments__empty {
    height: 352px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.comments__sort {
  width: 280px;
  flex-shrink: 0;
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.comments__list {
    height: 352px;
}

.comment-form {
    padding: 16px 0 20px;
}

.form-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding-bottom: 15px;
}

.form-field__label {
    font-size: 14px;
    line-height: 18px;
    font-weight: 600;
    color: #333;
}

.form-field__control {
    width: 100%;
    padding: 10px 12px;
    border: 1px solid #d8dce3;
    border-radius: 8px;
    font-size: 16px;
    line-height: 20px;
    color: #1a1a1a;
    background: #fafbfc;
    box-sizing: border-box;
    transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
}

.form-field__control::placeholder {
    color: #9aa3af;
}

.form-field__control:hover {
     border-color: #b8c0cc;
}

.form-field__control:focus {
    outline: none;
    border-color: #4a90d9;
    background: #fff;
    box-shadow: 0 0 0 3px rgba(74, 144, 217, 0.15);
}

textarea.form-field__control {
    min-height: 100px;
    resize: vertical;
}

.form-field__datepicker {
    width: 100%;
}

.form-field__datepicker .mx-input {
    width: 100%;
    height: 42px;
    padding: 10px 12px;
    border: 1px solid #d8dce3;
    border-radius: 8px;
    font-size: 16px;
    line-height: 20px;
    color: #1a1a1a;
    background: #fafbfc;
    box-shadow: none;
    transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
}

.form-field__datepicker .mx-input:hover {
    border-color: #b8c0cc;
}

.form-field__datepicker .mx-input:focus {
    border-color: #4a90d9;
    background: #fff;
    box-shadow: 0 0 0 3px rgba(74, 144, 217, 0.15);
}

.comment-form__submit {
    align-self: flex-start;
    margin-top: 8px;
    padding: 10px 24px;
    border: none;
    border-radius: 8px;
    font-size: 16px;
    line-height: 20px;
    font-weight: 600;
    color: #fff;
    background: #4a90d9;
    cursor: pointer;
    transition: background 0.2s, transform 0.1s;
}

.comment-form__submit:hover {
    background: #3a7bc8;
}

.comment-form__submit:active {
    transform: scale(0.98);
}

.comment-form__submit:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
    pointer-events: none;
}

.btn--primary {
    background: #4a90d9;
    color: white;
}

.btn--primary:hover {
    background: #3a7bc8;
}

.sort-controls {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.sort-controls__select {
    padding: 12px 16px;
    border: 1px solid #d8dce3;
    border-radius: 6px;
    background: white;
    font-size: 15px;
    line-height: 20px;
    cursor: pointer;
}

.sort-controls__select:focus {
    outline: none;
    border-color: #4a90d9;
    box-shadow: 0 0 0 2px rgba(74, 144, 217, 0.2);
}

.btn {
    font-size: 16px;
    line-height: 20px;
    font-weight: 600;
    padding: 10px 24px;
    border-radius: 8px;
    cursor: pointer;
    transition: background 0.2s, border-color 0.2s, transform 0.1s;
}

.btn--secondary {
    background: transparent;
    color: #4a90d9;
    border: 1px solid #4a90d9;
}

.btn--secondary:hover {
    background: rgba(74, 144, 217, 0.08);
    border-color: #3a7bc8;
    color: #3a7bc8;
}

.btn--secondary:active {
    transform: scale(0.98);
}

.btn--secondary:focus {
    outline: none;
    box-shadow: 0 0 0 3px rgba(74, 144, 217, 0.2);
}

.error-message {
    margin: 12px 0;
    padding: 10px 12px;
    border-radius: 8px;
    background: #ffe5e5;
    color: #c62828;
    font-size: 14px;
    line-height: 18px;
    border: 1px solid #ffb3b3;
}
</style>
