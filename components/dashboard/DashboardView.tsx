"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import Sidebar from "./Sidebar";
import DashboardHeader from "./DashboardHeader";
import TemplatesRow from "./TemplatesRow";
import BoardControls from "./BoardControls";
import BoardsGrid from "./BoardsGrid";
import BoardsList from "./BoardsList";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import LottieLoader from "@/components/ui/LottieLoader";

interface Board {
  id: string;
  title: string;
  updatedAt: string;
  createdAt: string;
}

export default function DashboardView() {
  const [boards, setBoards] = useState<Board[]>([]);
  const [filteredBoards, setFilteredBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [activeItem, setActiveItem] = useState("home");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [filterBy, setFilterBy] = useState("all");
  const [sortBy, setSortBy] = useState("lastOpened");
  const [showNewBoardDialog, setShowNewBoardDialog] = useState(false);
  const [newBoardTitle, setNewBoardTitle] = useState("");
  
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    fetchBoards();
    checkUser();
  }, []);

  useEffect(() => {
    // Apply filtering and sorting
    let filtered = [...boards];

    // Filter
    if (filterBy === "my") {
      filtered = boards; // All boards are "my boards" in this context
    } else if (filterBy === "shared") {
      filtered = []; // No shared boards yet
    }

    // Sort
    if (sortBy === "lastOpened") {
      filtered.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    } else if (sortBy === "recentlyCreated") {
      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sortBy === "alphabetical") {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    }

    setFilteredBoards(filtered);
  }, [boards, filterBy, sortBy]);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    router.push("/auth/signin");
  };

  const fetchBoards = async () => {
    try {
      const res = await fetch("/api/boards");
      
      if (!res.ok) {
        throw new Error(`Failed to fetch boards: ${res.status}`);
      }
      
      const data = await res.json();
      setBoards(data.boards || []);
      setError(null);
    } catch (error) {
      console.error("Failed to fetch boards:", error);
      setError("Failed to load boards. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  };

  const createBoard = async (title?: string) => {
    if (creating) return;
    
    setCreating(true);
    setError(null);
    
    try {
      const res = await fetch("/api/boards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title || "Untitled Board" }),
      });

      if (!res.ok) {
        let errorMessage = "Failed to create board";
        try {
          const errorData = await res.json();
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          // If JSON parsing fails, use default message
        }
        throw new Error(errorMessage);
      }

      const data = await res.json();
      
      if (!data.board || !data.board.id) {
        throw new Error("Invalid response from server");
      }
      
      router.push(`/board/${data.board.id}`);
    } catch (error) {
      console.error("Failed to create board:", error);
      setError(error instanceof Error ? error.message : "Failed to create board");
      setCreating(false);
    }
  };

  const handleCreateBoard = () => {
    setShowNewBoardDialog(true);
  };

  const handleCreateBoardSubmit = () => {
    createBoard(newBoardTitle || "Untitled Board");
    setShowNewBoardDialog(false);
    setNewBoardTitle("");
  };

  const handleSelectTemplate = (templateId: string) => {
    const templateNames: Record<string, string> = {
      blank: "Blank Canvas",
      content: "Content Planning",
      mindmap: "Mind Map",
      kanban: "Kanban Workflow",
      review: "Client Review Board",
      brainstorm: "Brainstorming Session",
      roadmap: "Product Roadmap",
    };
    createBoard(templateNames[templateId] || "Untitled Board");
  };

  const deleteBoard = async (id: string) => {
    try {
      const res = await fetch(`/api/boards/${id}`, { method: "DELETE" });
      
      if (!res.ok) {
        throw new Error("Failed to delete board");
      }
      
      setBoards(boards.filter((b) => b.id !== id));
      setError(null);
    } catch (error) {
      console.error("Failed to delete board:", error);
      setError("Failed to delete board. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <LottieLoader size="lg" text="Loading your boards..." />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar activeItem={activeItem} onItemClick={setActiveItem} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <DashboardHeader
          user={user}
          onSignOut={handleSignOut}
          onCreateBoard={handleCreateBoard}
          creating={creating}
        />

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Templates Row */}
          <TemplatesRow onSelectTemplate={handleSelectTemplate} />

          {/* Board Controls */}
          <BoardControls
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            filterBy={filterBy}
            onFilterChange={setFilterBy}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />

          {/* Error Message */}
          {error && (
            <div className="mx-8 mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}

          {/* Boards Area */}
          <div className="p-8">
            {filteredBoards.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">📋</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  No boards yet
                </h3>
                <p className="text-gray-600 mb-6">
                  Create your first board to get started!
                </p>
                <Button
                  onClick={handleCreateBoard}
                  disabled={creating}
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  {creating ? "Creating..." : "Create Your First Board"}
                </Button>
              </div>
            ) : viewMode === "grid" ? (
              <BoardsGrid boards={filteredBoards} onDelete={deleteBoard} />
            ) : (
              <BoardsList boards={filteredBoards} onDelete={deleteBoard} />
            )}
          </div>
        </div>
      </div>

      {/* New Board Dialog */}
      <Dialog open={showNewBoardDialog} onOpenChange={setShowNewBoardDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create new board</DialogTitle>
            <DialogDescription>
              Give your board a name to get started
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="board-name" className="mb-2 block">
              Board name
            </Label>
            <Input
              id="board-name"
              placeholder="Untitled Board"
              value={newBoardTitle}
              onChange={(e) => setNewBoardTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleCreateBoardSubmit();
                }
              }}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowNewBoardDialog(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateBoardSubmit}
              disabled={creating}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              {creating ? "Creating..." : "Create board"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
