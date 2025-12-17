import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  DndContext, 
  closestCenter, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors,
  DragOverlay,
  DragStartEvent,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy
} from '@dnd-kit/sortable';
import { Printer } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

import { ControlPanel } from './components/ControlPanel';
import { Label } from './components/Label';
import { SortableLabel } from './components/SortableLabel';
import { DEFAULT_LABEL_DATA, DEFAULT_SETTINGS, PAPER_SIZES } from './constants';
import { LabelData, LabelSettings } from './types';

const App: React.FC = () => {
  const [data, setData] = useState<LabelData>(DEFAULT_LABEL_DATA);
  const [settings, setSettings] = useState<LabelSettings>(DEFAULT_SETTINGS);
  
  // DND State
  const [items, setItems] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const idCounter = useRef(0);
  
  // Safe margin for printers (usually 5-10mm)
  const MARGIN_MM = 10;

  // Calculate grid
  const gridConfig = useMemo(() => {
    const paper = PAPER_SIZES[settings.paperType];
    const labelWidthMm = settings.widthInch * 25.4;
    const labelHeightMm = settings.heightInch * 25.4;
    const gapMm = settings.gapMm;

    // Available width/height
    const availableWidth = paper.widthMm - (MARGIN_MM * 2);
    const availableHeight = paper.heightMm - (MARGIN_MM * 2);

    // How many columns fit?
    // width * cols + gap * (cols - 1) <= availableWidth
    const cols = Math.floor((availableWidth + gapMm) / (labelWidthMm + gapMm));
    
    // How many rows fit?
    const rows = Math.floor((availableHeight + gapMm) / (labelHeightMm + gapMm));

    const total = cols * rows;

    return { cols, rows, total, gapMm, paperWidth: paper.widthMm, paperHeight: paper.heightMm };
  }, [settings]);

  // Sync items state with grid capacity
  useEffect(() => {
    setItems((currentItems) => {
      // If no change in total, keep state
      if (currentItems.length === gridConfig.total) {
        return currentItems;
      }

      // If we need fewer items, slice the end
      if (currentItems.length > gridConfig.total) {
        return currentItems.slice(0, gridConfig.total);
      }

      // If we need more items, append new unique IDs
      const newItems = [...currentItems];
      const itemsToAdd = gridConfig.total - currentItems.length;
      
      for (let i = 0; i < itemsToAdd; i++) {
        newItems.push(`label-${idCounter.current++}`);
      }
      
      return newItems;
    });
  }, [gridConfig.total]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setItems((items) => {
        const oldIndex = items.indexOf(active.id as string);
        const newIndex = items.indexOf(over.id as string);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
    
    setActiveId(null);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    const element = document.getElementById('print-container');
    if (!element) return;

    try {
      // Hide watermark temporarily for capture
      const watermarks = document.querySelectorAll('.print-watermark');
      watermarks.forEach(el => (el as HTMLElement).style.display = 'none');

      // Capture the element
      const canvas = await html2canvas(element, {
        scale: 2, // Higher quality
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      // Restore watermark
      watermarks.forEach(el => (el as HTMLElement).style.display = '');

      const imgData = canvas.toDataURL('image/png');
      const paper = PAPER_SIZES[settings.paperType];
      
      // Initialize PDF
      const pdf = new jsPDF({
        orientation: paper.widthMm > paper.heightMm ? 'l' : 'p',
        unit: 'mm',
        format: [paper.widthMm, paper.heightMm]
      });

      // Add image to PDF (0,0, width, height)
      pdf.addImage(imgData, 'PNG', 0, 0, paper.widthMm, paper.heightMm);
      
      // Save
      const filename = `${data.productName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_${settings.paperType}.pdf`;
      pdf.save(filename);
      
    } catch (error) {
      console.error("PDF generation failed:", error);
      alert("Could not generate PDF. Please try the Print button.");
    }
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset all data and settings to defaults?")) {
      setData(DEFAULT_LABEL_DATA);
      setSettings(DEFAULT_SETTINGS);
    }
  };

  // Dynamic Styles for Print (Native Browser Print)
  const printStyles = `
    @media print {
      @page {
        size: ${settings.paperType === 'a4' ? 'A4' : `${gridConfig.paperWidth}mm ${gridConfig.paperHeight}mm`};
        margin: 0;
      }
      #print-container {
        width: ${gridConfig.paperWidth}mm !important;
        height: ${gridConfig.paperHeight}mm !important;
      }
    }
  `;

  return (
    <div className="flex flex-col md:flex-row min-h-screen">
      <style>{printStyles}</style>
      
      {/* Sidebar Control Panel */}
      <ControlPanel
        data={data}
        settings={settings}
        onDataChange={setData}
        onSettingsChange={setSettings}
        onPrint={handlePrint}
        onDownloadPDF={handleDownloadPDF}
        onReset={handleReset}
      />

      {/* Main Preview Area */}
      {/* Removed 'no-print' class. Added print: classes to strip styles during print. */}
      <div className="flex-grow bg-gray-200 p-8 overflow-auto flex justify-center items-start relative print:bg-white print:p-0 print:overflow-visible">
        
        {/* Floating Print Button */}
        <button
          onClick={handlePrint}
          className="fixed bottom-6 right-6 md:bottom-10 md:right-10 bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-2xl z-50 no-print transition-transform hover:scale-105 active:scale-95 flex items-center justify-center group"
          aria-label="Print Labels"
          title="Print Labels"
        >
          <Printer size={28} className="group-hover:animate-pulse" />
        </button>

        {/* The Paper */}
        <div 
          id="print-container"
          className="bg-white shadow-2xl relative transition-all duration-300 box-border mx-auto"
          style={{
            width: `${gridConfig.paperWidth}mm`,
            minHeight: `${gridConfig.paperHeight}mm`,
            padding: `${MARGIN_MM}mm`,
          }}
        >
          {/* Visual Watermark for screen only */}
          <div className="print-watermark absolute top-2 right-2 text-xs text-gray-500 font-mono no-print pointer-events-none text-right opacity-75">
            <div>{PAPER_SIZES[settings.paperType].name} PREVIEW</div>
            <div>{gridConfig.total} labels | Gap: {gridConfig.gapMm}mm</div>
          </div>

          <DndContext 
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            {/* Grid Container */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${gridConfig.cols}, max-content)`,
                gap: `${gridConfig.gapMm}mm`,
                justifyContent: 'center', // Center grid on page
                alignContent: 'start',
              }}
            >
              <SortableContext 
                items={items}
                strategy={rectSortingStrategy}
              >
                {items.map((id) => (
                  <SortableLabel key={id} id={id} data={data} settings={settings} />
                ))}
              </SortableContext>
            </div>

            <DragOverlay>
              {activeId ? (
                <div style={{ cursor: 'grabbing' }}>
                  <Label data={data} settings={settings} />
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        </div>
      </div>
    </div>
  );
};

export default App;