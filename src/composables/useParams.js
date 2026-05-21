import { computed } from "vue";
import { useRoute } from "vue-router";

export function useParams() {
    const route = useRoute();
    const routeName = computed(() => route.name);

    return {
        routeName,
    };
}
