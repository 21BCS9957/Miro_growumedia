"use client";

import { useRouter } from "next/navigation";
import { Star, MoreVertical, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Board {
  id: string;
  title: string;
  updatedAt: string;
  createdAt: string;
}

interface BoardsGridProps {
  boards: Board[];
  onDelete: (id: string) => void;
}

export default function BoardsGrid({ boards, onDelete }: BoardsGridProps) {
  const router = useRouter();

  const formatDate = (date: string) => {
    const now = new Date();
    const boardDate = new Date(date);
    const diffMs = now.getTime() - boardDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return boardDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this board?")) {
      onDelete(id);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {boards.map((board) => (
        <div
          key={board.id}
          onClick={() => router.push(`/board/${board.id}`)}
          className="group bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg hover:border-indigo-300 transition-all cursor-pointer"
        >
          {/* Thumbnail */}
          <div className="h-40 bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center">
            <div className="text-6xl opacity-20">📋</div>
          </div>

          {/* Content */}
          <div className="p-4">
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-semibold text-gray-900 truncate flex-1">
                {board.title}
              </h3>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Star className="w-4 h-4" />
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={(e) => handleDelete(e as any, board.id)}
                      className="text-red-600"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span className="px-2 py-1 bg-gray-100 rounded">General</span>
              <span>•</span>
              <span>{formatDate(board.updatedAt)}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
