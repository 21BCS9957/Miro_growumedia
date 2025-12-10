"use client";

import { templates } from "@/lib/mockData";

interface TemplatesRowProps {
  onSelectTemplate: (templateId: string) => void;
}

export default function TemplatesRow({ onSelectTemplate }: TemplatesRowProps) {
  return (
    <div className="px-8 py-6 bg-gray-50">
      <h2 className="text-sm font-semibold text-gray-700 mb-4">Quick start</h2>
      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
        {templates.map((template) => (
          <button
            key={template.id}
            onClick={() => onSelectTemplate(template.id)}
            className="flex-shrink-0 w-40 bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md hover:border-indigo-300 transition-all group"
          >
            <div className="text-3xl mb-2">{template.icon}</div>
            <h3 className="text-sm font-semibold text-gray-900 mb-1">
              {template.name}
            </h3>
            <p className="text-xs text-gray-500">{template.description}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
