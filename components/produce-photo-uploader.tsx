'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { UploadCloud, Image as ImageIcon, X, Check, Sparkles } from 'lucide-react';
import { Button } from './ui/button';

interface ProducePhotoUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  maxFiles?: number;
}

const SAMPLE_PRODUCE_IMAGES = [
  {
    name: 'Basmati Rice Lot Sample',
    url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Golden Wheat Sheaf & Kernels',
    url: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Desi Pulses / Dal Batch',
    url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Bagged Grain Warehouse Stack',
    url: 'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?w=800&auto=format&fit=crop&q=80',
  },
];

export function ProducePhotoUploader({
  images,
  onChange,
  maxFiles = 4,
}: ProducePhotoUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFiles = (files: FileList) => {
    const newImages = [...images];
    Array.from(files).forEach((file) => {
      if (newImages.length < maxFiles && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (uploadEvent) => {
          if (uploadEvent.target?.result) {
            onChange([...newImages, uploadEvent.target.result as string]);
          }
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const addSampleImage = (url: string) => {
    if (images.includes(url)) return;
    if (images.length < maxFiles) {
      onChange([...images, url]);
    }
  };

  const removeImage = (index: number) => {
    const updated = images.filter((_, i) => i !== index);
    onChange(updated);
  };

  return (
    <div className="space-y-3">
      {/* Drag & Drop Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
          isDragging
            ? 'border-[#5DAE2C] bg-[#EBF7EC]'
            : 'border-slate-300 hover:border-[#0F4A29] bg-slate-50 hover:bg-[#F4F8F4]'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
          multiple
          accept="image/*"
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-[#EBF7EC] text-[#0F4A29] flex items-center justify-center">
            <UploadCloud className="w-6 h-6 text-[#0F4A29]" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">
              Drag & Drop grain photos, or <span className="text-[#0F4A29] underline">Browse files</span>
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              High resolution photos of grain sample, moisture test, and packaging bags (Max {maxFiles} images)
            </p>
          </div>
        </div>
      </div>

      {/* Quick Sample Selector for Demo Testing */}
      <div className="p-3 bg-white rounded-lg border border-slate-200">
        <div className="flex items-center gap-1.5 mb-2 text-xs font-semibold text-slate-600">
          <Sparkles className="w-3.5 h-3.5 text-[#5DAE2C]" />
          <span>Quick Select Realistic Produce Photos:</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {SAMPLE_PRODUCE_IMAGES.map((sample, idx) => {
            const isSelected = images.includes(sample.url);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => (isSelected ? null : addSampleImage(sample.url))}
                className={`relative group h-16 rounded-lg overflow-hidden border text-left transition-all ${
                  isSelected ? 'ring-2 ring-[#0F4A29] border-[#0F4A29] opacity-75' : 'hover:border-[#0F4A29]'
                }`}
              >
                <Image
                  src={sample.url}
                  alt={sample.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end p-1.5">
                  <span className="text-[10px] text-white font-medium truncate w-full">
                    {sample.name}
                  </span>
                </div>
                {isSelected && (
                  <div className="absolute top-1 right-1 bg-[#0F4A29] text-white rounded-full p-0.5">
                    <Check className="w-3 h-3" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Uploaded Images Preview Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          {images.map((img, idx) => (
            <div
              key={idx}
              className="relative group h-24 rounded-lg overflow-hidden border border-[#DCE8DC] bg-slate-100 shadow-xs"
            >
              <Image
                src={img}
                alt={`Produce photo ${idx + 1}`}
                fill
                className="object-cover"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeImage(idx);
                }}
                className="absolute top-1 right-1 bg-black/60 hover:bg-rose-600 text-white rounded-full p-1 transition-colors"
                title="Remove photo"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              {idx === 0 && (
                <span className="absolute bottom-1 left-1 bg-[#0F4A29]/90 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                  Cover Photo
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
