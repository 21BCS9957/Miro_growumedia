"use client";

import { useCallback, useEffect, useState, useRef } from "react";
import { Tldraw, Editor } from "@tldraw/tldraw";
import "@tldraw/tldraw/tldraw.css";
import { useRoom, useMyPresence, useOthers } from "@/lib/liveblocks";

interface WhiteboardCanvasProps {
  boardId: string;
  initialContent: any;
  onSave: (content: any) => void;
}

export default function WhiteboardCanvas({
  boardId,
  initialContent,
  onSave,
}: WhiteboardCanvasProps) {
  const room = useRoom();
  const [myPresence, updateMyPresence] = useMyPresence();
  const others = useOthers();
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving">("saved");
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const editorRef = useRef<Editor | null>(null);

  // Debounced save function
  const debouncedSave = useCallback(
    (content: any) => {
      setSaveStatus("saving");
      
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }

      saveTimeoutRef.current = setTimeout(async () => {
        try {
          await onSave(content);
          setSaveStatus("saved");
        } catch (error) {
          console.error("Failed to save:", error);
          setSaveStatus("saved");
        }
      }, 1000); // Save after 1 second of inactivity
    },
    [onSave]
  );

  // Save immediately when component unmounts
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      // Force save on unmount if there's an editor
      if (editorRef.current) {
        try {
          const snapshot = editorRef.current.getSnapshot();
          console.log("Saving on unmount");
          onSave(snapshot);
        } catch (error) {
          console.error("Error saving on unmount:", error);
        }
      }
    };
  }, [onSave]);

  const handleMount = useCallback((editor: Editor) => {
    editorRef.current = editor;
    console.log("Editor mounted");

    // Listen for changes and save
    const handleChange = () => {
      try {
        // Get all shapes and records from the store
        const snapshot = editor.getSnapshot();
        console.log("Content changed, saving snapshot");
        debouncedSave(snapshot);
        
        // Broadcast changes to other users via Liveblocks
        room.broadcastEvent({
          type: "canvas-update",
          content: snapshot as any,
        });
      } catch (error) {
        console.error("Error in handleChange:", error);
      }
    };

    const unsubscribe = editor.store.listen(handleChange, {
      scope: "document",
      source: "user",
    });

    return () => {
      unsubscribe();
    };
  }, [debouncedSave, room]);

  const handleManualSave = () => {
    if (editorRef.current) {
      const snapshot = editorRef.current.getSnapshot();
      console.log("Manual save triggered");
      onSave(snapshot);
      setSaveStatus("saved");
    }
  };

  return (
    <div className="w-full h-full">
      <div className="absolute top-4 right-4 z-10 flex gap-2">
        <button
          onClick={handleManualSave}
          className="bg-blue-600 text-white px-3 py-1 rounded-md shadow-sm text-sm hover:bg-blue-700"
        >
          Save Now
        </button>
        <div className="bg-white px-3 py-1 rounded-md shadow-sm text-sm">
          {saveStatus === "saving" ? (
            <span className="text-gray-600">Saving...</span>
          ) : (
            <span className="text-green-600">All changes saved</span>
          )}
        </div>
      </div>

      <Tldraw
        snapshot={initialContent && Object.keys(initialContent).length > 0 ? initialContent : undefined}
        onMount={handleMount}
        licenseKey={process.env.NEXT_PUBLIC_TLDRAW_LICENSE_KEY}
      />

      {/* Show other users' cursors */}
      {others.map((other) => {
        const cursor = other.presence?.cursor as { x: number; y: number } | undefined;
        if (!cursor) return null;

        return (
          <div
            key={other.connectionId}
            className="absolute pointer-events-none z-50"
            style={{
              left: cursor.x,
              top: cursor.y,
              transform: "translate(-50%, -50%)",
            }}
          >
            <div className="w-4 h-4 bg-blue-500 rounded-full border-2 border-white" />
            <div className="mt-1 px-2 py-1 bg-blue-500 text-white text-xs rounded whitespace-nowrap">
              User {other.connectionId}
            </div>
          </div>
        );
      })}
    </div>
  );
}
