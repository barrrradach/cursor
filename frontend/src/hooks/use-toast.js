export const useToast = () => {
  const toast = ({ title, description, variant }) => {
    console.log(`Toast: ${title} - ${description} (Variant: ${variant})`);
  };
  return { toast };
};