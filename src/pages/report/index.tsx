import AppLayout from "@/src/layout/CommonLayout";
import { useCaptions } from "@/src/hooks/useCaptions";

export default function Report() {
  const { captions } = useCaptions();
  return (
    <AppLayout title={captions.navigation.report}>
      <></>
    </AppLayout>
  );
}
