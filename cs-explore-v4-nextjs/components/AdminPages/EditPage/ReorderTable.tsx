//cs-explore-v4-nextjs/components/AdminPages/EditPage/ReorderTable.tsx
'use client';

import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

type ReorderMode = 'missions' | 'categories';

type Mission = {
  id: number;
  mission: string;
  product: string;
  missionOrderInCategory: number;
};

type Category = {
  id: number;
  product: string;
  categoryOrder: number;
};

type Props = {
  mode: ReorderMode;
  app: string;
  initialItems: Mission[] | Category[];
  onChange?: (updated: Mission[] | Category[]) => void;
};

export default function ReorderTable({ mode, app, initialItems, onChange }: Props) {
  const [items, setItems] = useState<(Mission | Category)[]>([]);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const router = useRouter();
  const sanitizedApp = mode === 'missions' ? 'kantata-missions' : 'kantata-missions-categories';

  useEffect(() => {
    const sorted = [...initialItems].sort((a, b) => {
      const key = mode === 'missions' ? 'missionOrderInCategory' : 'categoryOrder';
      return (a as any)[key] - (b as any)[key];
    });
    setItems(sorted);
  }, [initialItems, mode]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5, // 👈 adjust as needed; 5px prevents drag from activating on click
      },
    })
  );

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex(i => i.id === active.id);
    const newIndex = items.findIndex(i => i.id === over.id);
    const reordered = arrayMove(items, oldIndex, newIndex).map((item, index) => ({
      ...item,
      [mode === 'missions' ? 'missionOrderInCategory' : 'categoryOrder']: index + 1,
    }));
    setItems(reordered);
    onChange?.(reordered as Mission[] | Category[]);
  };

  const handleEdit = (id: number) => {
    router.push(`/admin-pages/${sanitizedApp}/edit/${id}`);
  };

  const handleDelete = async (id: number) => {
    setDeletingId(String(id));
    const res = await fetch(`/api/admin-pages/${sanitizedApp}/archive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });

    if (res.ok) {
      setItems(items.filter(i => i.id !== id));
    } else {
      const { error } = await res.json();
      alert(error || 'Failed to archive');
    }

    setDeletingId(null);
  };

  const handleSubmit = async () => {
    try {
      const formPayload = new FormData();
      formPayload.append('items', JSON.stringify(items));

      const res = await fetch(`/api/admin-pages/${app}/save-report`, {
        method: 'POST',
        body: formPayload,
      });

      const json = await res.json();

      if (!res.ok) {
        console.error('[Submit Order Error]', json.error);
        alert(`Failed to save order: ${json.error}`);
      } else {
        router.push(`/admin-pages/${app}`);
      }
    } catch (err) {
      console.error('[handleSubmit error]', err);
      alert('Unexpected error occurred');
    }
  };


  return (
    <div className="border rounded-md overflow-x-auto">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={items.map(i => i.id)} strategy={verticalListSortingStrategy}>
          {/* Tooltip */}
          <div id="editTooltip" className="flex justify-end p-4">
            <div className="relative group inline-block">
              <span
                className="inline-flex items-center gap-2 text-blue-600 text-sm font-medium cursor-pointer"
                id="tooltip-button"
              >
                <i className="fas fa-info" /> Edit Order
              </span>
              <div
                className="absolute top-full mb-2 right-0 w-max max-w-xs px-3 py-2 text-xs text-white bg-gray-700 rounded opacity-0 group-hover:opacity-100 transition-opacity z-10"
                id="tooltip-text"
              >
                Drag and drop to edit items order
              </div>
            </div>
          </div>
          <table className="min-w-full table-auto">
            <thead>
              <tr className="bg-gray-100 text-left text-sm font-medium text-gray-700">
                <th className="px-4 py-2">Order</th>
                <th className="px-4 py-2">Product</th>
                {mode === 'missions' && <th className="px-4 py-2">Mission</th>}
                <th className="px-4 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-800">
              {items.map((item) => (
                <SortableRow
                  key={item.id}
                  item={item}
                  mode={mode}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  deletingId={deletingId}
                />
              ))}
            </tbody>
          </table>
        </SortableContext>
      </DndContext>

      {/* Submit button only when in categories mode */}
      {mode === 'categories' && (
        <div className="p-4 border-t flex justify-end">
          <button
            onClick={handleSubmit}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Submit Order
          </button>
        </div>
      )}

    </div>
  );

}

function SortableRow({
  item,
  mode,
  onEdit,
  onDelete,
  deletingId,
}: {
  item: any;
  mode: ReorderMode;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  deletingId: string | null;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: item.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const order = mode === 'missions' ? item.missionOrderInCategory : item.categoryOrder;

  return (
    <tr
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="hover:bg-gray-50 cursor-move"
    >
      <td className="px-4 py-2">{order}</td>
      <td className="px-4 py-2">{item.product}</td>
      {mode === 'missions' && <td className="px-4 py-2">{item.mission}</td>}
      <td className="px-4 py-2 text-right space-x-2">
        {deletingId === String(item.id) ? (
          <span className="text-gray-400 text-xs animate-pulse">Deleting…</span>
        ) : (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(item.id);
              }}
              aria-label="Edit"
              className="inline-block"
            >
              <csm-button left-icon="edit" variant="tertiary" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(item.id);
              }}
              aria-label="Delete"
              className="inline-block"
            >
              <csm-button left-icon="delete" variant="tertiary" />
            </button>
          </>
        )}
      </td>
    </tr>
  );
}
