"use client";

import { Button } from "@/components/ui/button";
import { Sparkles, Plus } from "lucide-react";

interface DashboardHeaderProps {
  user: any;
  onSignOut: () => void;
  onCreateBoard: () => void;
  creating: boolean;
}

export default function DashboardHeader({
  user,
  onSignOut,
  onCreateBoard,
  creating,
}: DashboardHeaderProps) {
  return (
    <div className="bg-white border-b border-gray-200 px-8 py-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Your Boards</h1>
          <p className="text-sm text-gray-600 mt-1">
            Organize all your creative boards in one place
          </p>
        </div>
        <div className="flex items-center gap-3">
          {user && (
            <div className="flex items-center gap-3 mr-4">
              <span className="text-sm text-gray-600">{user.email}</span>
              <Button variant="ghost" size="sm" onClick={onSignOut}>
                Sign Out
              </Button>
            </div>
          )}
          <Button variant="outline" className="gap-2">
            <Sparkles className="w-4 h-4" />
            Explore templates
          </Button>
          <Button
            onClick={onCreateBoard}
            disabled={creating}
            className="gap-2 bg-indigo-600 hover:bg-indigo-700"
          >
            <Plus className="w-4 h-4" />
            {creating ? "Creating..." : "New board"}
          </Button>
        </div>
      </div>
    </div>
  );
}
