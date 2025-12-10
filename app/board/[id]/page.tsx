"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import WhiteboardCanvas from "@/components/WhiteboardCanvas";
import { RoomProvider } from "@/lib/liveblocks";
import LottieLoader from "@/components/ui/LottieLoader";

interface Board {
  id: string;
  title: string;
  content: any;
  owner: {
    id: string;
    name: string | null;
  };
}

export default function BoardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [board, setBoard] = useState<Board | null>(null);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [isEditingTitle, setIsEditingTitle] = useState(false);

  useEffect(() => {
    fetchBoard();
  }, [id]);

  const fetchBoard = async () => {
    try {
      const res = await fetch(`/api/boards/${id}`);
      if (!res.ok) {
        router.push("/");
        return;
      }
      const data = await res.json();
      setBoard(data.board);
      setTitle(data.board.title);
    } catch (error) {
      console.error("Failed to fetch board:", error);
      router.push("/");
    } finally {
      setLoading(false);
    }
  };

  const saveContent = async (content: any) => {
    try {
      console.log("Saving content:", content);
      const res = await fetch(`/api/boards/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      if (!res.ok) {
        console.error("Failed to save content, status:", res.status);
      } else {
        console.log("Content saved successfully");
      }
    } catch (error) {
      console.error("Failed to save content:", error);
    }
  };

  const saveTitle = async () => {
    if (!title.trim()) {
      setTitle(board?.title || "Untitled Board");
      setIsEditingTitle(false);
      return;
    }

    try {
      await fetch(`/api/boards/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      setIsEditingTitle(false);
    } catch (error) {
      console.error("Failed to save title:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LottieLoader size="lg" text="Loading board..." />
      </div>
    );
  }

  if (!board) {
    return null;
  }

  return (
    <RoomProvider
      id={`board-${id}`}
      initialPresence={{ cursor: null }}
    >
      <div className="flex flex-col h-screen">
        {/* Top bar */}
        <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/")}
              className="text-gray-600 hover:text-gray-900"
              title="Back to boards"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
            </button>

            {isEditingTitle ? (
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={saveTitle}
                onKeyDown={(e) => {
                  if (e.key === "Enter") saveTitle();
                  if (e.key === "Escape") {
                    setTitle(board.title);
                    setIsEditingTitle(false);
                  }
                }}
                className="text-xl font-semibold border-b-2 border-blue-500 outline-none px-2"
                autoFocus
              />
            ) : (
              <h1
                onClick={() => setIsEditingTitle(true)}
                className="text-xl font-semibold cursor-pointer hover:text-blue-600"
                title="Click to edit"
              >
                {title}
              </h1>
            )}
          </div>

          <div className="text-sm text-gray-500">
            Owner: {board.owner.name || "Guest"}
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 relative">
          <WhiteboardCanvas
            boardId={id}
            initialContent={board.content}
            onSave={saveContent}
          />
        </div>
      </div>
    </RoomProvider>
  );
}
