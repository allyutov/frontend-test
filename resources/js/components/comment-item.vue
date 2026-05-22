<template>
    <li class="comment-item">
        <h3 class="comment-item__name">{{ comment.name }}</h3>
        <p class="comment-item__text">{{ comment.text }}</p>
        <p class="comment-item__date">{{ comment.date }}</p>
        <div class="comment-item__icons">
            <EditIcon 
                @click.native="$emit('editComment', comment.id)"
            />
            <DeleteIcon 
                @click.native="$emit('deleteComment', comment.id)"
            />
        </div>
    </li>
</template>
<script>
import DeleteIcon from './delete-icon.vue';
import EditIcon from './edit-icon.vue';

export default {
    components: {
        DeleteIcon,
        EditIcon,
    },
    props: {
        comment: {
            type: Object,
            required: true
        }
    }
}
</script>
<style scoped>
.comment-item {
    padding: 20px 0;
    border-bottom: 1px solid #e0e0e0;
    position: relative;
}

.comment-item__name {
    margin: 0 0 8px;
    font-size: 1.125rem;
    font-weight: 600;
    color: #1a1a1a;
}

.comment-item__text {
    margin: 0 0 8px;
    font-size: 1rem;
    line-height: 1.5;
    color: #444;
}

.comment-item__date {
    margin: 0;
    font-size: 0.875rem;
    color: #888;
}

.comment-item__icons {
    position: absolute;
    top: 10px;
    right: 5px;
    display: none;;
}

.comment-item__icons svg {
    cursor: pointer;
}

.comment-item:hover .comment-item__icons {
    display: block;
}
</style>