import { useMutation, useQueryClient } from '@tanstack/react-query';
import { followCard, unfollowCard, updateCardOwnership } from '@/api/endpoints';
import { useAuth } from '@/auth/AuthContext';

export function useCardRelationship(cardId: number, initialFollowed = false, initialOwned = false) {
    const { isAuthenticated } = useAuth();
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: async (action: 'own' | 'follow' | 'unfollow' | 'downgrade') => {
            switch (action) {
                case 'own':
                    return followCard(cardId, { isOwned: true });
                case 'follow':
                    return followCard(cardId, { isOwned: false });
                case 'downgrade':
                    return updateCardOwnership(cardId, false);
                case 'unfollow':
                    return unfollowCard(cardId);
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['bank-cards'] });
            queryClient.invalidateQueries({ queryKey: ['card-offers'] });
            queryClient.invalidateQueries({ queryKey: ['card-follows'] });
            queryClient.invalidateQueries({ queryKey: ['my-cards'] });
            queryClient.invalidateQueries({ queryKey: ['watchlist-cards'] });
            queryClient.invalidateQueries({ queryKey: ['brands'] });
        },
    });

    const requireAuth = () => {
        if (!isAuthenticated) {
            throw new Error('login_required');
        }
    };

    return {
        isAuthenticated,
        isPending: mutation.isPending,
        initialFollowed,
        initialOwned,
        addOwned: async () => {
            requireAuth();
            await mutation.mutateAsync('own');
        },
        addFollow: async () => {
            requireAuth();
            await mutation.mutateAsync('follow');
        },
        moveToWatchlist: async () => {
            requireAuth();
            await mutation.mutateAsync('downgrade');
        },
        remove: async () => {
            requireAuth();
            await mutation.mutateAsync('unfollow');
        },
    };
}
