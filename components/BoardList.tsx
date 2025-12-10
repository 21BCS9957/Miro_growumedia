"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BoardCard from "./BoardCard";
import { createClient } from "@/lib/supabase";
import LottieLoader from "@/components/ui/LottieLoader";

interface Board {
  id: string;
  title: string;
  updatedAt: string;
  createdAt: string;
}

export default function BoardList() {
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    fetchBoards();
    checkUser();
  }, []);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    router.refresh();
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

  const createBoard = async () => {
    if (creating) return; // Prevent double-clicks
    
    setCreating(true);
    setError(null);
    
    try {
      const res = await fetch("/api/boards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Untitled Board" }),
      });

      if (!res.ok) {
        // Try to get error message from response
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
      <div className="flex items-center justify-center min-h-[400px]">
        <LottieLoader size="md" text="Loading boards..." />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">My Boards</h1>
          {user && (
            <p className="text-sm text-gray-600 mt-1">
              Signed in as {user.email}
            </p>
          )}
        </div>
        <div className="flex gap-3">
          {user ? (
            <button
              onClick={handleSignOut}
              className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
            >
              Sign Out
            </button>
          ) : (
            <a
              href="/auth/signin"
              className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
            >
              Sign In
            </a>
          )}
          <button
            onClick={createBoard}
            disabled={creating}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {creating ? "Creating..." : "+ Create New Board"}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      {boards.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-500 mb-4">
            No boards yet. Create your first board to get started!
          </p>
          <button
            onClick={createBoard}
            disabled={creating}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {creating ? "Creating..." : "Create Your First Board"}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {boards.map((board) => (
            <BoardCard key={board.id} board={board} onDelete={deleteBoard} />
          ))}
        </div>
      )}
    </div>
  );
}
