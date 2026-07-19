import React, { useState, useRef, useEffect } from 'react';

export default function ThreeSixtyViewer({ media = [] }) {
  const [imageIndex, setImageIndex] = useState(0);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const lastIndex = useRef(0);
  const containerRef = useRef(null);

  // Filter only 360 image types and sort by order
  const images = media
    .filter((m) => m.type === 'image_360')
    .sort((a, b) => a.sequence_order - b.sequence_order);

  // Fallback if no 360 images exist
  const hasMultipleImages = images.length > 1;
  const activeMediaList = hasMultipleImages ? images : media;
  const activeMedia = activeMediaList[imageIndex] || { file_url: 'https://placehold.co/600' };

  const totalImages = activeMediaList.length;

  const rotate = (direction) => {
    if (totalImages <= 1) return;
    setImageIndex((prevIndex) => {
      if (direction === 'left') {
        return prevIndex === 0 ? totalImages - 1 : prevIndex - 1;
      } else {
        return prevIndex === totalImages - 1 ? 0 : prevIndex + 1;
      }
    });
  };

  // Drag logic
  const handleMouseDown = (e) => {
    if (totalImages <= 1) return;
    isDragging.current = true;
    startX.current = e.clientX;
    lastIndex.current = imageIndex;
  };

  const handleMouseMove = (e) => {
    if (!isDragging.current || totalImages <= 1) return;
    const deltaX = e.clientX - startX.current;
    
    // Sensitivity: 30px per frame change
    const framesToShift = Math.floor(deltaX / 30);
    let newIndex = (lastIndex.current - framesToShift) % totalImages;
    if (newIndex < 0) {
      newIndex = totalImages + newIndex;
    }
    
    setImageIndex(newIndex);
  };

  const handleMouseUpOrLeave = () => {
    isDragging.current = false;
  };

  // Touch handlers for mobile devices
  const handleTouchStart = (e) => {
    if (totalImages <= 1) return;
    isDragging.current = true;
    startX.current = e.touches[0].clientX;
    lastIndex.current = imageIndex;
  };

  const handleTouchMove = (e) => {
    if (!isDragging.current || totalImages <= 1) return;
    const deltaX = e.touches[0].clientX - startX.current;
    const framesToShift = Math.floor(deltaX / 30);
    let newIndex = (lastIndex.current - framesToShift) % totalImages;
    if (newIndex < 0) {
      newIndex = totalImages + newIndex;
    }
    setImageIndex(newIndex);
  };

  return (
    <div className="flex flex-col gap-lg w-full">
      <div 
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleMouseUpOrLeave}
        className="relative aspect-square glass-panel rounded-xl overflow-hidden group cursor-grab active:cursor-grabbing select-none"
      >
        {/* Active Product Image */}
        <div className="absolute inset-0 flex items-center justify-center p-xl">
          <img 
            className="w-full h-full object-contain drop-shadow-2xl transition-transform duration-200 pointer-events-none" 
            src={activeMedia.file_url} 
            alt="Product view" 
          />
        </div>

        {/* 360 UI Overlays */}
        <div className="absolute top-md left-md">
          <span className="bg-secondary/10 text-secondary px-md py-xs rounded-full border border-secondary/20 font-label-sm uppercase tracking-widest flex items-center gap-xs">
            <span className="material-symbols-outlined text-[16px]">{hasMultipleImages ? '360' : 'photo_library'}</span> 
            {hasMultipleImages ? '360 Viewer' : 'Product Photo'}
          </span>
        </div>

        {hasMultipleImages && (
          <>
            {/* Guide overlay */}
            <div className="absolute top-md right-md bg-white/20 text-[#0F172A] px-sm py-xs rounded text-[11px] font-label-sm tracking-wide pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
              DRAG TO ROTATE
            </div>

            {/* Carousel navigation controls */}
            <div className="absolute bottom-md left-1/2 -translate-x-1/2 flex gap-sm z-10">
              <button 
                onClick={(e) => { e.stopPropagation(); rotate('left'); }}
                className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-secondary hover:bg-white active:scale-95 transition-all"
              >
                <span className="material-symbols-outlined">chevron_left</span>
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); rotate('right'); }}
                className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-secondary hover:bg-white active:scale-95 transition-all"
              >
                <span className="material-symbols-outlined">chevron_right</span>
              </button>
            </div>
            
            {/* Frame Indicator */}
            <div className="absolute bottom-md right-md font-label-sm text-xs bg-white/20 px-sm py-xs rounded-lg">
              {imageIndex + 1} / {totalImages}
            </div>
          </>
        )}
      </div>

      {/* Thumbnails of the 360 sequence */}
      {hasMultipleImages && (
        <div className="flex gap-md overflow-x-auto no-scrollbar py-sm justify-center">
          {activeMediaList.map((img, idx) => (
            <button
              key={img.id || idx}
              onClick={() => setImageIndex(idx)}
              className={`min-w-[80px] h-20 glass-panel rounded-lg p-sm border-2 transition-all ${
                imageIndex === idx ? 'border-secondary' : 'border-transparent hover:border-white/40'
              }`}
            >
              <img className="w-full h-full object-contain pointer-events-none" src={img.file_url} alt={`Frame ${idx}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
