import { useMutation, useQueryClient } from '@tanstack/react-query';
import { saveSale, unsaveSale } from '@/api/endpoints';
import { useAuth } from '@/auth/AuthContext';

export function useSaleSaveToggle(saleId: number) {
    const { isAuthenticated } = useAuth();
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: async (shouldSave: boolean) => {
            if (shouldSave) {
                return saveSale(saleId);
            }

            return unsaveSale(saleId);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sales'] });
            queryClient.invalidateQueries({ queryKey: ['sale'] });
            queryClient.invalidateQueries({ queryKey: ['saved-sales'] });
            queryClient.invalidateQueries({ queryKey: ['nearby-sales'] });
        },
    });

    const toggle = async (currentlySaved: boolean) => {
        if (!isAuthenticated) {
            throw new Error('login_required');
        }

        await mutation.mutateAsync(!currentlySaved);
    };

    return {
        toggle,
        isPending: mutation.isPending,
        isAuthenticated,
    };
}
