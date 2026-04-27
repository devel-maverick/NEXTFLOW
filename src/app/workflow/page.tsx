"use client";

import { ReactFlowProvider } from "@xyflow/react";
import TopBar from "@/components/workflow/TopBar";
import LeftSidebar from "@/components/workflow/LeftSidebar";
import WorkflowCanvas from "@/components/workflow/WorkflowCanvas";
import RightSidebar from "@/components/workflow/RightSidebar";

export default function WorkflowPage() {
  return (
    <ReactFlowProvider>
      <div className="flex h-screen flex-col bg-krea-bg">
        <TopBar />

        <div className="flex flex-1 overflow-hidden">
          <LeftSidebar />

          <div className="flex-1">
            <WorkflowCanvas />
          </div>

          <RightSidebar />
        </div>
      </div>
    </ReactFlowProvider>
  );
}
