"use client";
import { Button } from "@repo/ui/components";
import { dashboardContent as copy } from "@repo/content";
import { DashboardError } from "../../components/dashboard/DashboardParts.jsx";
export default function ErrorPage({ reset }) {
  return (
    <DashboardError>
      <Button appearance="paper" onClick={reset} variant="outline">
        {copy.retry}
      </Button>
    </DashboardError>
  );
}
