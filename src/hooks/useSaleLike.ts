import { useMutation, useQueryClient } from '@tanstack/react-query';
import { likeSale, unlikeSale } from '@/api/endpoints';
import { useAuth } from '@/auth/AuthContext';

export function useSaleLikeToggle(saleId: number) {
    const { isAuthenticated } = useAuth();
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: async (shouldLike: boolean) => {
            if (shouldLike) {
                return likeSale(saleId);
            }

            return unlikeSale(saleId);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sales'] });
            queryClient.invalidateQueries({ queryKey: ['sale'] });
        },
    });

    const toggle = async (currentlyLiked: boolean) => {
        if (!isAuthenticated) {
            throw new Error('login_required');
        }

        await mutation.mutateAsync(!currentlyLiked);
    };

    return {
        toggle,
        isPending: mutation.isPending,
        isAuthenticated,
    };
}
