import { useMutation, useQueryClient } from '@tanstack/react-query';
import { addFavorite, removeFavorite } from '@/api/endpoints';
import { useAuth } from '@/auth/AuthContext';

export function useBrandFavoriteToggle(brandId: string) {
    const { isAuthenticated } = useAuth();
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: async (shouldFavorite: boolean) => {
            if (shouldFavorite) {
                return addFavorite(brandId);
            }

            return removeFavorite(brandId);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['brands'] });
            queryClient.invalidateQueries({ queryKey: ['favorites'] });
            queryClient.invalidateQueries({ queryKey: ['sales'] });
            queryClient.invalidateQueries({ queryKey: ['sale'] });
        },
    });

    const toggle = async (currentlyFavorited: boolean) => {
        if (!isAuthenticated) {
            throw new Error('login_required');
        }

        await mutation.mutateAsync(!currentlyFavorited);
    };

    return {
        toggle,
        isPending: mutation.isPending,
        isAuthenticated,
    };
}
