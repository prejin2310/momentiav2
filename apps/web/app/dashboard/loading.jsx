import { Loader } from "@repo/ui/components";
import { dashboardContent } from "@repo/content";
export default function Loading() {
  return (
    <div className="dashboard-loading" role="status">
      <Loader />
      {dashboardContent.loading}
    </div>
  );
}
