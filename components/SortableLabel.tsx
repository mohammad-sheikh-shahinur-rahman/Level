import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Label } from './Label';
import { LabelData, LabelSettings } from '../types';

interface SortableLabelProps {
  id: string;
  data: LabelData;
  settings: LabelSettings;
}

export const SortableLabel: React.FC<SortableLabelProps> = ({ id, data, settings }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
    cursor: 'grab',
    touchAction: 'none', // Prevents scrolling while dragging on touch devices
    position: 'relative',
    zIndex: isDragging ? 50 : 'auto',
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="print:!transform-none">
      <Label data={data} settings={settings} />
    </div>
  );
};