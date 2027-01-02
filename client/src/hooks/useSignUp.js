import { useMutation, useQueryClient } from '@tanstack/react-query';

const useSignUp = () => {
  const queryClient = useQueryClient();

  const { isPending, error, mutate } = useMutation({
    mutationFn: signup,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['authUser'],
      });
    },
  });

  return { error, isPending, signupMutation: mutate };
};

export default useSignUp;
